## ADDED Requirements

### Requirement: Excel 文件选择
系统 SHALL 允许用户选择本地 Excel 文件作为数据源。

#### Scenario: 通过点击选择文件
- **WHEN** 用户点击文件选择按钮
- **THEN** 打开文件选择对话框,仅显示 .xlsx、.xls、.xlsm 格式的文件

#### Scenario: 通过拖拽选择文件
- **WHEN** 用户将 Excel 文件拖拽到上传区域
- **THEN** 系统识别文件格式,如果是有效的 Excel 文件则接受,否则提示错误

#### Scenario: 选择无效文件
- **WHEN** 用户选择了非 Excel 文件
- **THEN** 系统显示错误提示"不支持的文件格式,请选择 .xlsx、.xls 或 .xlsm 文件"

### Requirement: 列配置
系统 SHALL 允许用户配置 Excel 中用于提取数据的列。

#### Scenario: 配置文件名所在列
- **WHEN** 用户在配置面板选择文件名列
- **THEN** 系统更新配置,使用该列的值作为下载图片的文件名

#### Scenario: 配置图片 URL 所在列
- **WHEN** 用户在配置面板选择图片 URL 列
- **THEN** 系统更新配置,从该列提取图片链接

#### Scenario: 默认列配置
- **WHEN** 用户首次打开应用
- **THEN** 文件名列默认为 B,图片 URL 列默认为 F

### Requirement: 输出目录配置
系统 SHALL 允许用户指定图片下载的输出目录。

#### Scenario: 选择输出目录
- **WHEN** 用户点击选择目录按钮
- **THEN** 打开目录选择对话框,用户选择后更新配置

#### Scenario: 默认输出目录
- **WHEN** 用户未指定输出目录
- **THEN** 系统使用默认路径 `./output/[Excel文件名]`

#### Scenario: 目录不存在
- **WHEN** 用户指定的输出目录不存在
- **THEN** 系统自动创建该目录

### Requirement: 下载延迟配置
系统 SHALL 允许用户配置下载图片之间的延迟时间,以避免请求过于频繁。

#### Scenario: 设置下载延迟
- **WHEN** 用户在配置面板输入延迟时间 (毫秒)
- **THEN** 系统在下载每张图片后等待指定时间再继续

#### Scenario: 默认延迟时间
- **WHEN** 用户未配置延迟时间
- **THEN** 系统使用默认值 500 毫秒

#### Scenario: 无效延迟值
- **WHEN** 用户输入非法值 (如负数、非数字)
- **THEN** 系统拒绝输入或重置为默认值

### Requirement: Excel 数据解析
系统 SHALL 能够解析 Excel 文件并提取指定列的数据。

#### Scenario: 成功解析 Excel 文件
- **WHEN** 用户选择有效的 Excel 文件并开始下载
- **THEN** 系统读取第一个工作表,从第二行开始提取文件名列和 URL 列的数据

#### Scenario: Excel 文件格式错误
- **WHEN** Excel 文件损坏或格式不兼容
- **THEN** 系统显示错误提示"无法解析 Excel 文件,请检查文件格式"

#### Scenario: 指定列不存在
- **WHEN** 用户配置的列在 Excel 中不存在
- **THEN** 系统显示错误提示"指定的列不存在,请检查配置"

#### Scenario: 跳过空行
- **WHEN** Excel 中某行的文件名或 URL 列为空
- **THEN** 系统跳过该行,继续处理下一行

### Requirement: 图片下载
系统 SHALL 能够从指定 URL 下载图片并保存到本地。

#### Scenario: 成功下载图片
- **WHEN** URL 有效且网络正常
- **THEN** 系统下载图片并保存为 `[文件名][扩展名]`,在日志中显示"✓ 成功下载: [文件路径]"

#### Scenario: URL 无效
- **WHEN** URL 格式错误或资源不存在
- **THEN** 系统记录失败日志"✗ 下载失败: [URL] - 原因: [错误信息]",继续处理下一张图片

#### Scenario: 下载超时
- **WHEN** 下载时间超过 30 秒
- **THEN** 系统终止该请求,记录超时日志,继续处理下一张图片

#### Scenario: 自动识别图片扩展名
- **WHEN** URL 中包含 .jpg、.jpeg、.png、.gif、.webp、.bmp 扩展名
- **THEN** 系统使用该扩展名保存文件

#### Scenario: 无法识别扩展名
- **WHEN** URL 中不包含明确的图片扩展名
- **THEN** 系统默认使用 .jpg 扩展名

### Requirement: 下载控制
系统 SHALL 提供开始、暂停、停止下载的控制功能。

#### Scenario: 开始下载
- **WHEN** 用户点击"开始下载"按钮
- **THEN** 系统验证配置,开始解析 Excel 并下载图片

#### Scenario: 暂停下载
- **WHEN** 用户在下载过程中点击"暂停"按钮
- **THEN** 系统暂停当前下载任务,保留已下载的图片和进度

#### Scenario: 恢复下载
- **WHEN** 用户在暂停状态下点击"继续"按钮
- **THEN** 系统从暂停位置继续下载

#### Scenario: 停止下载
- **WHEN** 用户点击"停止"按钮
- **THEN** 系统终止所有下载任务,重置进度,保留已下载的图片

#### Scenario: 配置不完整
- **WHEN** 用户未选择 Excel 文件就点击开始
- **THEN** 系统显示错误提示"请先选择 Excel 文件"

### Requirement: 进度显示
系统 SHALL 实时显示下载进度和统计信息。

#### Scenario: 更新进度条
- **WHEN** 每下载完成一张图片
- **THEN** 系统更新进度条,显示当前进度百分比

#### Scenario: 显示统计信息
- **WHEN** 下载过程中
- **THEN** 系统实时显示总数、当前进度、成功数、失败数

#### Scenario: 下载完成
- **WHEN** 所有图片处理完成
- **THEN** 系统显示最终统计"✅ 所有文件处理完成!总计 X 张,成功 Y 张,失败 Z 张"

### Requirement: 日志显示
系统 SHALL 提供详细的下载日志,帮助用户了解处理过程。

#### Scenario: 记录开始信息
- **WHEN** 开始处理 Excel 文件
- **THEN** 日志显示"开始处理文件: [文件名]"、"📊 工作表名称: [名称]"、"📋 数据范围: [范围]"

#### Scenario: 记录每次下载
- **WHEN** 开始下载某张图片
- **THEN** 日志显示"正在下载第 X 行: 名称: [文件名], 链接: [URL]"

#### Scenario: 记录成功和失败
- **WHEN** 下载成功或失败
- **THEN** 日志分别显示"✓ 成功下载: [路径]"或"✗ 下载失败: [URL] - [原因]"

#### Scenario: 日志自动滚动
- **WHEN** 日志条数超过可视区域
- **THEN** 系统自动滚动到最新日志

#### Scenario: 日志清空
- **WHEN** 用户点击"停止"或重新开始下载
- **THEN** 系统清空历史日志
