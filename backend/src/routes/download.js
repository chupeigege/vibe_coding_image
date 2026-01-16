const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

// 下载单个文件
router.get('/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    const tempDir = process.env.TEMP_DIR || './temp';
    const filePath = path.join(tempDir, filename);

    // 验证文件是否存在
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '文件不存在' });
    }

    // 设置下载头
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    // 发送文件
    res.download(filePath, (err) => {
      if (err) {
        console.error('下载文件失败:', err);
        res.status(500).json({ error: `下载文件失败: ${err.message}` });
      }
    });
  } catch (error) {
    console.error('下载文件失败:', error);
    res.status(500).json({ error: `下载文件失败: ${error.message}` });
  }
});

// 批量下载文件（ZIP打包）
router.post('/all', (req, res) => {
  try {
    const { filenames } = req.body;
    const tempDir = process.env.TEMP_DIR || './temp';

    if (!filenames || !Array.isArray(filenames) || filenames.length === 0) {
      return res.status(400).json({ error: '缺少文件名列表' });
    }

    // 创建ZIP文件
    const zip = new AdmZip();
    let hasValidFiles = false;

    // 添加文件到ZIP
    for (const filename of filenames) {
      const filePath = path.join(tempDir, filename);
      if (fs.existsSync(filePath)) {
        zip.addLocalFile(filePath, '', filename);
        hasValidFiles = true;
      }
    }

    if (!hasValidFiles) {
      return res.status(404).json({ error: '没有有效的文件' });
    }

    // 生成ZIP文件路径
    const zipFilename = `compressed-images-${Date.now()}.zip`;
    const zipPath = path.join(tempDir, zipFilename);

    // 写入ZIP文件
    zip.writeZip(zipPath);

    // 设置下载头
    res.setHeader('Content-Disposition', `attachment; filename="${zipFilename}"`);
    res.setHeader('Content-Type', 'application/zip');
    
    // 发送文件
    res.download(zipPath, (err) => {
      if (err) {
        console.error('下载ZIP文件失败:', err);
        res.status(500).json({ error: `下载ZIP文件失败: ${err.message}` });
      } else {
        // 下载完成后删除临时ZIP文件
        setTimeout(() => {
          if (fs.existsSync(zipPath)) {
            fs.unlinkSync(zipPath);
            console.log(`删除临时ZIP文件: ${zipPath}`);
          }
        }, 1000);
      }
    });
  } catch (error) {
    console.error('批量下载文件失败:', error);
    res.status(500).json({ error: `批量下载文件失败: ${error.message}` });
  }
});

module.exports = router;