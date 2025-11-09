import { useState, useEffect, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { open } from '@tauri-apps/plugin-dialog';
import {
  Card,
  Button,
  Select,
  InputNumber,
  Progress,
  List,
  Space,
  App,
  Row,
  Col,
  Typography,
  Statistic,
  Table,
  Popconfirm,
  Checkbox,
} from 'antd';
import {
  PlayCircleOutlined,
  StopOutlined,
  FolderOpenOutlined,
  DeleteOutlined,
  PlusOutlined,
  FolderOutlined,
} from '@ant-design/icons';
import type { ProgressUpdate, LogMessage, DownloadStatus } from './types';

const { Title, Text } = Typography;

interface ExcelFile {
  id: string;
  path: string;
  name: string;
}

const ImageDownloader = () => {
  const { message } = App.useApp();
  const [files, setFiles] = useState<ExcelFile[]>([]);
  const [config, setConfig] = useState({
    nameColumn: 'B',
    urlColumn: 'F',
    outputDir: '',
    delay: 500,
    groupByFile: true,
  });

  const [progress, setProgress] = useState<ProgressUpdate>({
    total: 0,
    current: 0,
    success: 0,
    failed: 0,
  });

  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [status, setStatus] = useState<DownloadStatus>('idle');
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unlistenProgress = listen<ProgressUpdate>('download-progress', (event: any) => {
      setProgress(event.payload);
    });

    const unlistenLog = listen<LogMessage>('download-log', (event: any) => {
      setLogs((prev) => [...prev, event.payload]);
    });

    const unlistenComplete = listen<ProgressUpdate>('download-complete', (event: any) => {
      setProgress(event.payload);
      setStatus('completed');
      message.success('下载完成!');
    });

    return () => {
      unlistenProgress.then((fn: any) => fn());
      unlistenLog.then((fn: any) => fn());
      unlistenComplete.then((fn: any) => fn());
    };
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleAddFiles = async () => {
    const selected = await open({
      multiple: true,
      filters: [
        {
          name: 'Excel Files',
          extensions: ['xlsx', 'xls', 'xlsm'],
        },
      ],
    });

    if (selected) {
      const paths = Array.isArray(selected) ? selected : [selected];
      const newFiles: ExcelFile[] = paths.map((path) => ({
        id: Math.random().toString(36).substr(2, 9),
        path,
        name: path.split('\\').pop() || path,
      }));
      setFiles([...files, ...newFiles]);
      message.success(`已添加 ${newFiles.length} 个文件`);
    }
  };

  const handleRemoveFile = (id: string) => {
    setFiles(files.filter((f) => f.id !== id));
    message.info('已移除文件');
  };

  const handleSelectOutputDir = async () => {
    const selected = await open({
      directory: true,
    });

    if (selected && typeof selected === 'string') {
      setConfig({ ...config, outputDir: selected });
      message.success('已选择输出目录');
    }
  };

  const handleOpenOutputDir = async () => {
    if (!config.outputDir) {
      message.warning('请先选择输出目录');
      return;
    }
    try {
      await invoke('open_folder', { path: config.outputDir });
      message.success('已打开输出目录');
    } catch (error) {
      console.error('打开目录失败:', error);
      message.error('无法打开目录: ' + String(error));
    }
  };

  const handleStartDownload = async () => {
    if (files.length === 0) {
      message.error('请先添加 Excel 文件');
      return;
    }

    if (!config.outputDir) {
      message.error('请选择输出目录');
      return;
    }

    setStatus('downloading');
    setLogs([]);
    setProgress({ total: 0, current: 0, success: 0, failed: 0 });

    try {
      for (const file of files) {
        await invoke('start_download', {
          config: {
            excel_path: file.path,
            name_column: config.nameColumn,
            url_column: config.urlColumn,
            output_dir: config.outputDir,
            delay: config.delay,
            group_by_file: config.groupByFile,
          },
        });
      }
    } catch (error) {
      message.error('下载失败: ' + error);
      setStatus('idle');
    }
  };

  const handleStopDownload = () => {
    setStatus('idle');
    message.info('已停止下载');
  };

  const progressPercent = progress.total > 0 ? (progress.current / progress.total) * 100 : 0;

  const columnOptions = Array.from({ length: 26 }, (_, i) => ({
    label: String.fromCharCode(65 + i),
    value: String.fromCharCode(65 + i),
  }));

  const fileColumns = [
    {
      title: '文件名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: ExcelFile) => (
        <Popconfirm
          title="确定移除此文件?"
          onConfirm={() => handleRemoveFile(record.id)}
          okText="确定"
          cancelText="取消"
        >
          <Button type="link" danger icon={<DeleteOutlined />} size="small">
            移除
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <Row style={{ height: 'calc(100vh - 64px)' }}>
      <Col
        xs={24}
        md={10}
        style={{
          padding: '24px',
          borderRight: '1px solid #f0f0f0',
          overflowY: 'auto',
          height: '100%',
        }}
      >
        <Title level={4}>待处理文件</Title>
        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={handleAddFiles}
          style={{ width: '100%', marginBottom: '16px' }}
          disabled={status === 'downloading'}
        >
          添加 Excel 文件
        </Button>
        <Table
          columns={fileColumns}
          dataSource={files}
          rowKey="id"
          pagination={false}
          size="small"
          locale={{ emptyText: '暂无文件,请添加 Excel 文件' }}
        />
      </Col>

      <Col
        xs={24}
        md={14}
        style={{
          padding: '24px',
          overflowY: 'auto',
          height: '100%',
        }}
      >
        <Title level={4}>配置与控制</Title>

        <Card title="下载配置" size="small" style={{ marginBottom: '16px' }}>
          <Row gutter={16}>
            <Col span={8}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text>文件名列:</Text>
                <Select
                  value={config.nameColumn}
                  onChange={(value) => setConfig({ ...config, nameColumn: value })}
                  options={columnOptions}
                  style={{ width: '100%' }}
                  disabled={status === 'downloading'}
                />
              </Space>
            </Col>
            <Col span={8}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text>图片 URL 列:</Text>
                <Select
                  value={config.urlColumn}
                  onChange={(value) => setConfig({ ...config, urlColumn: value })}
                  options={columnOptions}
                  style={{ width: '100%' }}
                  disabled={status === 'downloading'}
                />
              </Space>
            </Col>
            <Col span={8}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text>下载延迟 (ms):</Text>
                <InputNumber
                  value={config.delay}
                  onChange={(value) => setConfig({ ...config, delay: value || 500 })}
                  min={0}
                  max={5000}
                  style={{ width: '100%' }}
                  disabled={status === 'downloading'}
                />
              </Space>
            </Col>
          </Row>
          <Row style={{ marginTop: '16px' }}>
            <Col span={24}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text>
                  输出目录: <Text type="danger">*</Text>
                </Text>
                <Space.Compact style={{ width: '100%', maxWidth: '600px' }}>
                  <Button
                    icon={<FolderOpenOutlined />}
                    onClick={handleSelectOutputDir}
                    disabled={status === 'downloading'}
                    type={!config.outputDir ? 'primary' : 'default'}
                  >
                    选择目录
                  </Button>
                  {config.outputDir ? (
                    <>
                      <div
                        style={{
                          flex: 1,
                          padding: '4px 11px',
                          border: '1px solid #d9d9d9',
                          borderLeft: 'none',
                          background: '#f5f5f5',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          minWidth: 0,
                        }}
                        title={config.outputDir}
                      >
                        {config.outputDir}
                      </div>
                      <Button
                        icon={<FolderOutlined />}
                        onClick={handleOpenOutputDir}
                        title="打开目录"
                      />
                    </>
                  ) : (
                    <div
                      style={{
                        flex: 1,
                        padding: '4px 11px',
                        border: '1px solid #d9d9d9',
                        borderLeft: 'none',
                        borderRadius: '0 6px 6px 0',
                        background: '#fafafa',
                        color: 'rgba(0, 0, 0, 0.45)',
                      }}
                    >
                      请选择输出目录
                    </div>
                  )}
                </Space.Compact>
              </Space>
            </Col>
          </Row>
          <Row style={{ marginTop: '16px' }}>
            <Col span={24}>
              <Checkbox
                checked={config.groupByFile}
                onChange={(e) => setConfig({ ...config, groupByFile: e.target.checked })}
                disabled={status === 'downloading'}
              >
                按 Excel 文件名分组 (在输出目录下创建以文件名命名的子目录)
              </Checkbox>
            </Col>
          </Row>
        </Card>

        <Card title="下载控制" size="small" style={{ marginBottom: '16px' }}>
          <Space>
            <Button
              type="primary"
              icon={<PlayCircleOutlined />}
              onClick={handleStartDownload}
              disabled={status === 'downloading'}
              size="large"
            >
              开始下载
            </Button>
            <Button
              danger
              icon={<StopOutlined />}
              onClick={handleStopDownload}
              disabled={status !== 'downloading'}
              size="large"
            >
              停止下载
            </Button>
          </Space>
        </Card>

        <Card title="进度" size="small" style={{ marginBottom: '16px' }}>
          <Progress
            percent={Math.round(progressPercent)}
            status={
              status === 'downloading' ? 'active' : status === 'completed' ? 'success' : 'normal'
            }
          />
          <Row gutter={16} style={{ marginTop: '16px' }}>
            <Col span={6}>
              <Statistic title="总计" value={progress.total} />
            </Col>
            <Col span={6}>
              <Statistic title="当前" value={progress.current} />
            </Col>
            <Col span={6}>
              <Statistic title="成功" value={progress.success} valueStyle={{ color: '#3f8600' }} />
            </Col>
            <Col span={6}>
              <Statistic title="失败" value={progress.failed} valueStyle={{ color: '#cf1322' }} />
            </Col>
          </Row>
        </Card>

        <Card title="日志" size="small">
          <List
            style={{ maxHeight: '300px', overflow: 'auto' }}
            dataSource={logs}
            renderItem={(log) => (
              <List.Item>
                <Text
                  type={
                    log.level === 'error' ? 'danger' : log.level === 'success' ? 'success' : undefined
                  }
                >
                  {log.message}
                </Text>
              </List.Item>
            )}
          />
          <div ref={logsEndRef} />
        </Card>
      </Col>
    </Row>
  );
};

export default ImageDownloader;
