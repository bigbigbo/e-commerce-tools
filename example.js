const XLSX = require('xlsx');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

/**
 * 从 URL 下载图片并保存到指定路径
 * @param {string} url - 图片 URL
 * @param {string} filepath - 保存路径
 */
async function downloadImage(url, filepath) {
  try {
    const response = await axios({
      url,
      method: 'GET',
      responseType: 'stream',
      timeout: 30000 // 30秒超时
    });

    const writer = fs.createWriteStream(filepath);
    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on('finish', () => {
        console.log(`✓ 成功下载: ${filepath}`);
        resolve();
      });
      writer.on('error', (err) => {
        console.error(`✗ 保存失败: ${filepath}`, err.message);
        reject(err);
      });
    });
  } catch (error) {
    console.error(`✗ 下载失败: ${url}`, error.message);
    throw error;
  }
}

/**
 * 确保目录存在，如果不存在则创建
 * @param {string} dirPath - 目录路径
 */
function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`📁 创建目录: ${dirPath}`);
  }
}

/**
 * 从图片 URL 中提取文件扩展名
 * @param {string} url - 图片 URL
 * @returns {string} 文件扩展名
 */
function getImageExtension(url) {
  try {
    // 从 URL 中提取扩展名
    const urlPath = new URL(url).pathname;
    const ext = path.extname(urlPath).toLowerCase();
    // 如果有有效的图片扩展名，返回它
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'].includes(ext)) {
      return ext;
    }
  } catch (e) {
    // URL 解析失败
  }
  // 默认返回 .jpg
  return '.jpg';
}

/**
 * 处理单个 Excel 文件
 * @param {string} excelPath - Excel 文件路径
 */
async function processExcelFile(excelPath) {
  const fileName = path.basename(excelPath, path.extname(excelPath));
  console.log(`\n开始处理文件: ${fileName}`);

  // 读取 Excel 文件
  const workbook = XLSX.readFile(excelPath);
  const sheetName = workbook.SheetNames[0]; // 使用第一个工作表
  const worksheet = workbook.Sheets[sheetName];

  console.log(`📊 工作表名称: ${sheetName}`);

  // 创建输出目录
  const outputDir = path.join(__dirname, 'output', fileName);
  ensureDirectoryExists(outputDir);

  // 获取工作表的范围
  const range = XLSX.utils.decode_range(worksheet['!ref']);
  console.log(`📋 数据范围: ${XLSX.utils.encode_range(range)}`);

  let downloadCount = 0;
  let successCount = 0;
  let failCount = 0;

  // 从第二行开始遍历（跳过表头）
  for (let row = 1; row <= range.e.r; row++) {
    // 获取 B 列的值（作为文件名）
    const bCell = worksheet[XLSX.utils.encode_cell({ r: row, c: 1 })]; // B 列（索引为 1）
    // 获取 F 列的值（图片链接）
    const fCell = worksheet[XLSX.utils.encode_cell({ r: row, c: 5 })]; // F 列（索引为 5）

    // 跳过空行
    if (!bCell || !fCell) {
      continue;
    }

    const imageName = bCell.v; // B 列的值
    const imageUrl = fCell.v; // F 列的值

    // 验证 URL 格式
    if (!imageUrl || typeof imageUrl !== 'string') {
      console.log(`⚠ 跳过第 ${row + 1} 行: 无效的图片链接`);
      continue;
    }

    // 获取图片扩展名
    const ext = getImageExtension(imageUrl);
    const imagePath = path.join(outputDir, `${imageName}${ext}`);

    console.log(`\n正在下载第 ${row + 1} 行:`);
    console.log(`  名称: ${imageName}`);
    console.log(`  链接: ${imageUrl}`);

    downloadCount++;

    try {
      await downloadImage(imageUrl, imagePath);
      successCount++;
    } catch (error) {
      failCount++;
      // 继续处理下一个
    }

    // 添加延迟，避免请求过于频繁
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log(`\n统计信息:`);
  console.log(`  总计: ${downloadCount} 张`);
  console.log(`  成功: ${successCount} 张`);
  console.log(`  失败: ${failCount} 张`);
}

/**
 * 主函数
 */
async function main() {
  try {
    const datasourceDir = path.join(__dirname, 'datasource');
    
    // 检查 datasource 目录是否存在
    if (!fs.existsSync(datasourceDir)) {
      console.error('❌ datasource 目录不存在');
      return;
    }

    // 获取所有 Excel 文件
    const files = fs.readdirSync(datasourceDir)
      .filter(file => /\.(xlsx?|xlsm)$/i.test(file))
      .map(file => path.join(datasourceDir, file));

    if (files.length === 0) {
      console.error('❌ datasource 目录中没有找到 Excel 文件');
      return;
    }

    console.log(`找到 ${files.length} 个 Excel 文件`);

    // 处理每个 Excel 文件
    for (const file of files) {
      await processExcelFile(file);
    }

    console.log('\n✅ 所有文件处理完成！');
  } catch (error) {
    console.error('❌ 发生错误:', error);
  }
}

// 运行主函数
main();

