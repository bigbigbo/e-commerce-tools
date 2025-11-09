import { Typography, Card, Row, Col, Divider } from 'antd';
import {
  ToolOutlined,
  ThunderboltOutlined,
  SafetyOutlined,
  RocketOutlined,
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

const Home = () => {
  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '60px' }}>
        <Title level={1}>电商工具箱</Title>
        <Paragraph style={{ fontSize: '18px', color: '#666' }}>
          一站式电商运营工具集合,提升您的工作效率
        </Paragraph>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
            <ToolOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
            <Title level={4}>功能丰富</Title>
            <Paragraph>涵盖图片处理、数据分析等多种电商场景工具</Paragraph>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
            <ThunderboltOutlined style={{ fontSize: '48px', color: '#52c41a', marginBottom: '16px' }} />
            <Title level={4}>高效便捷</Title>
            <Paragraph>批量处理,自动化操作,大幅提升工作效率</Paragraph>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
            <SafetyOutlined style={{ fontSize: '48px', color: '#faad14', marginBottom: '16px' }} />
            <Title level={4}>安全可靠</Title>
            <Paragraph>本地运行,数据安全,无需担心隐私泄露</Paragraph>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
            <RocketOutlined style={{ fontSize: '48px', color: '#eb2f96', marginBottom: '16px' }} />
            <Title level={4}>持续更新</Title>
            <Paragraph>不断添加新功能,满足更多业务需求</Paragraph>
          </Card>
        </Col>
      </Row>

      <Divider />

      <div style={{ marginTop: '40px' }}>
        <Title level={3}>核心功能</Title>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Card>
              <Title level={4}>📷 Excel 图片批量下载</Title>
              <Paragraph>
                从 Excel 表格中批量提取图片链接并下载保存,支持自定义列配置、输出目录设置,
                实时显示下载进度和详细日志。非常适合电商平台批量下载商品图片。
              </Paragraph>
              <Text type="secondary">路径: 工具 → Excel 图片下载器</Text>
            </Card>
          </Col>
        </Row>
      </div>

      <Divider />

      <div style={{ marginTop: '40px', textAlign: 'center' }}>
        <Title level={4}>快速开始</Title>
        <Paragraph>
          从左侧菜单选择您需要的工具,每个工具都提供了详细的操作说明。
        </Paragraph>
        <Paragraph type="secondary">
          如有问题或建议,欢迎反馈!
        </Paragraph>
      </div>
    </div>
  );
};

export default Home;
