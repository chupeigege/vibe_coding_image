const sharp = require('sharp');
const path = require('path');

class ImageProcessor {
  /**
   * 压缩图片
   * @param {string} inputPath - 输入图片路径
   * @param {string} outputPath - 输出图片路径
   * @param {number} quality - 压缩质量 (1-100)
   * @returns {Promise<object>} - 压缩结果
   */
  static async compressImage(inputPath, outputPath, quality = 80) {
    try {
      // 开始时间
      const startTime = Date.now();

      // 获取原始图片信息
      const metadata = await sharp(inputPath).metadata();
      const originalSize = metadata.size || (await this.getFileSize(inputPath));

      // 执行压缩
      await sharp(inputPath)
        .jpeg({ quality })
        .png({ quality, compressionLevel: 9 })
        .webp({ quality })
        .toFile(outputPath);

      // 获取压缩后图片信息
      const compressedSize = await this.getFileSize(outputPath);
      const endTime = Date.now();

      // 计算压缩率
      const compressionRatio = ((1 - compressedSize / originalSize) * 100).toFixed(2);
      const processingTime = (endTime - startTime).toFixed(2);

      return {
        success: true,
        originalSize,
        compressedSize,
        compressionRatio: parseFloat(compressionRatio),
        processingTime: parseFloat(processingTime),
        quality,
        outputPath
      };
    } catch (error) {
      console.error('压缩图片失败:', error);
      throw new Error(`压缩图片失败: ${error.message}`);
    }
  }

  /**
   * 批量压缩图片
   * @param {Array} files - 文件数组
   * @param {number} quality - 压缩质量 (1-100)
   * @returns {Promise<Array>} - 压缩结果数组
   */
  static async compressImages(files, quality = 80) {
    const results = [];

    for (const file of files) {
      try {
        const outputPath = this.getOutputPath(file.path);
        const result = await this.compressImage(file.path, outputPath, quality);
        results.push({
          ...result,
          originalFilename: file.originalname,
          compressedFilename: path.basename(outputPath)
        });
      } catch (error) {
        results.push({
          success: false,
          error: error.message,
          originalFilename: file.originalname
        });
      }
    }

    return results;
  }

  /**
   * 获取文件大小
   * @param {string} filePath - 文件路径
   * @returns {Promise<number>} - 文件大小 (字节)
   */
  static async getFileSize(filePath) {
    const fs = require('fs').promises;
    const stats = await fs.stat(filePath);
    return stats.size;
  }

  /**
   * 获取输出文件路径
   * @param {string} inputPath - 输入文件路径
   * @returns {string} - 输出文件路径
   */
  static getOutputPath(inputPath) {
    const dir = path.dirname(inputPath);
    const ext = path.extname(inputPath);
    const name = path.basename(inputPath, ext);
    return path.join(dir, `${name}-compressed${ext}`);
  }

  /**
   * 根据预设获取压缩质量
   * @param {string} preset - 预设级别 ('high', 'medium', 'low')
   * @returns {number} - 压缩质量
   */
  static getQualityByPreset(preset) {
    const presets = {
      high: 85,
      medium: 60,
      low: 30
    };
    return presets[preset] || 80;
  }
}

module.exports = ImageProcessor;