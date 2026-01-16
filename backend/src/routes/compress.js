const express = require('express');
const router = express.Router();
const ImageProcessor = require('../utils/imageProcessor');
const fs = require('fs');

// 压缩单个图片
router.post('/single', async (req, res) => {
  try {
    const { filePath, quality, preset } = req.body;

    if (!filePath) {
      return res.status(400).json({ error: '缺少文件路径' });
    }

    // 验证文件是否存在
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '文件不存在' });
    }

    // 确定压缩质量
    let compressionQuality = quality;
    if (preset) {
      compressionQuality = ImageProcessor.getQualityByPreset(preset);
    }
    if (!compressionQuality || compressionQuality < 1 || compressionQuality > 100) {
      compressionQuality = 80;
    }

    // 生成输出路径
    const outputPath = ImageProcessor.getOutputPath(filePath);

    // 执行压缩
    const result = await ImageProcessor.compressImage(filePath, outputPath, compressionQuality);

    res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('压缩图片失败:', error);
    res.status(500).json({ error: `压缩图片失败: ${error.message}` });
  }
});

// 批量压缩图片
router.post('/multiple', async (req, res) => {
  try {
    const { files, quality, preset } = req.body;

    if (!files || !Array.isArray(files)) {
      return res.status(400).json({ error: '缺少文件数组' });
    }

    // 验证文件是否存在
    const validFiles = files.filter(file => {
      if (!file.path) return false;
      return fs.existsSync(file.path);
    });

    if (validFiles.length === 0) {
      return res.status(404).json({ error: '没有有效的文件' });
    }

    // 确定压缩质量
    let compressionQuality = quality;
    if (preset) {
      compressionQuality = ImageProcessor.getQualityByPreset(preset);
    }
    if (!compressionQuality || compressionQuality < 1 || compressionQuality > 100) {
      compressionQuality = 80;
    }

    // 执行批量压缩
    const results = await ImageProcessor.compressImages(validFiles, compressionQuality);

    res.status(200).json({
      success: true,
      results,
      count: results.length,
      successCount: results.filter(r => r.success).length,
      failureCount: results.filter(r => !r.success).length
    });
  } catch (error) {
    console.error('批量压缩图片失败:', error);
    res.status(500).json({ error: `批量压缩图片失败: ${error.message}` });
  }
});

module.exports = router;