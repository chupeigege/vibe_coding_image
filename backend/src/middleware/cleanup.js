const fs = require('fs');
const path = require('path');

// 清理临时文件的函数
const cleanupTempFiles = (dirPath, maxAge = 1 * 60 * 60 * 1000) => { // 默认1小时
  if (!fs.existsSync(dirPath)) {
    return;
  }

  const files = fs.readdirSync(dirPath);
  const now = Date.now();

  files.forEach(file => {
    const filePath = path.join(dirPath, file);
    const stat = fs.statSync(filePath);
    const fileAge = now - stat.mtimeMs;

    // 如果文件超过最大年龄，删除它
    if (fileAge > maxAge) {
      try {
        fs.unlinkSync(filePath);
        console.log(`Deleted temporary file: ${file}`);
      } catch (error) {
        console.error(`Error deleting temporary file ${file}:`, error);
      }
    }
  });
};

// 定期清理中间件
const setupCleanup = (app, interval = 30 * 60 * 1000) => { // 默认30分钟
  const tempDir = process.env.TEMP_DIR || './temp';

  // 启动时清理一次
  cleanupTempFiles(tempDir);

  // 设置定期清理
  setInterval(() => {
    cleanupTempFiles(tempDir);
  }, interval);

  console.log('Temporary file cleanup service started');
};

module.exports = {
  cleanupTempFiles,
  setupCleanup
};