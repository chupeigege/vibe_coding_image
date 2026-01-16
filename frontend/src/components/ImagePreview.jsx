import React, { useState } from 'react';

const ImagePreview = ({ originalFile, compressedFile }) => {
  const [showOriginalModal, setShowOriginalModal] = useState(false);
  const [showCompressedModal, setShowCompressedModal] = useState(false);

  // 格式化文件大小
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 处理下载
  const handleDownload = async () => {
    if (!compressedFile.success) return;

    try {
      const response = await fetch(`http://localhost:3001/api/download/${compressedFile.compressedFilename}`);
      
      if (!response.ok) {
        throw new Error('下载失败');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = compressedFile.compressedFilename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('下载失败:', error);
      alert('下载失败，请重试');
    }
  };

  // 生成原始图片预览URL
  const getOriginalImageUrl = () => {
    return URL.createObjectURL(originalFile);
  };

  // 生成压缩图片预览URL
  const getCompressedImageUrl = () => {
    // 注意：这里需要后端提供压缩后的图片URL，或者在前端生成
    // 由于我们的后端实现中，压缩后的图片存储在服务器上，这里我们使用下载链接作为预览
    // 在实际项目中，可能需要后端提供一个获取压缩后图片的API端点
    return `http://localhost:3001/api/download/${compressedFile.compressedFilename}`;
  };

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
      {/* 压缩失败 */}
      {!compressedFile.success && (
        <div className="p-4 bg-red-50 text-red-600">
          <p>压缩失败: {compressedFile.error}</p>
        </div>
      )}

      {/* 压缩成功 */}
      {compressedFile.success && (
        <>
          {/* 图片预览 */}
          <div className="grid grid-cols-2 gap-2 p-4 bg-gray-50">
            {/* 原始图片 */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-600 text-center">原始图片</h3>
              <div 
                className="relative cursor-pointer bg-gray-100 rounded-md overflow-hidden" 
                style={{ minHeight: '200px' }}
                onClick={() => setShowOriginalModal(true)}
              >
                <img 
                  src={getOriginalImageUrl()} 
                  alt="Original" 
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-30 transition-all duration-300">
                  <span className="text-white opacity-0 hover:opacity-100 transition-all duration-300">点击放大</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 text-center">
                {formatFileSize(originalFile.size)}
              </p>
            </div>

            {/* 压缩后图片 */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-600 text-center">压缩后图片</h3>
              <div 
                className="relative cursor-pointer bg-gray-100 rounded-md overflow-hidden" 
                style={{ minHeight: '200px' }}
                onClick={() => setShowCompressedModal(true)}
              >
                <img 
                  src={getCompressedImageUrl()} 
                  alt="Compressed" 
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-30 transition-all duration-300">
                  <span className="text-white opacity-0 hover:opacity-100 transition-all duration-300">点击放大</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 text-center">
                {formatFileSize(compressedFile.compressedSize)}
              </p>
            </div>
          </div>

          {/* 对比数据 */}
          <div className="p-4 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-2">压缩数据</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-500">压缩率:</span>
                <span className="font-medium ml-1 text-primary">{compressedFile.compressionRatio}%</span>
              </div>
              <div>
                <span className="text-gray-500">处理耗时:</span>
                <span className="font-medium ml-1">{compressedFile.processingTime}ms</span>
              </div>
              <div>
                <span className="text-gray-500">压缩质量:</span>
                <span className="font-medium ml-1">{compressedFile.quality}%</span>
              </div>
              <div>
                <span className="text-gray-500">文件名:</span>
                <span className="font-medium ml-1 truncate block max-w-[150px]">
                  {compressedFile.originalFilename}
                </span>
              </div>
            </div>
          </div>

          {/* 下载按钮 */}
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <button 
              className="btn btn-primary w-full"
              onClick={handleDownload}
            >
              下载压缩文件
            </button>
          </div>

          {/* 原始图片放大模态框 */}
          {showOriginalModal && (
            <div 
              className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
              onClick={() => setShowOriginalModal(false)}
            >
              <div className="relative max-w-4xl max-h-[90vh]"
                   onClick={(e) => e.stopPropagation()}>
                <img 
                  src={getOriginalImageUrl()} 
                  alt="Original Full Size" 
                  className="max-w-full max-h-[90vh] object-contain"
                />
                <button 
                  className="absolute top-4 right-4 bg-white rounded-full w-8 h-8 flex items-center justify-center text-gray-800 hover:bg-gray-100"
                  onClick={() => setShowOriginalModal(false)}
                >
                  ×
                </button>
                <div className="absolute bottom-4 left-0 right-0 text-center text-white bg-black bg-opacity-50 py-2">
                  原始图片 ({formatFileSize(originalFile.size)})
                </div>
              </div>
            </div>
          )}

          {/* 压缩后图片放大模态框 */}
          {showCompressedModal && (
            <div 
              className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
              onClick={() => setShowCompressedModal(false)}
            >
              <div className="relative max-w-4xl max-h-[90vh]"
                   onClick={(e) => e.stopPropagation()}>
                <img 
                  src={getCompressedImageUrl()} 
                  alt="Compressed Full Size" 
                  className="max-w-full max-h-[90vh] object-contain"
                />
                <button 
                  className="absolute top-4 right-4 bg-white rounded-full w-8 h-8 flex items-center justify-center text-gray-800 hover:bg-gray-100"
                  onClick={() => setShowCompressedModal(false)}
                >
                  ×
                </button>
                <div className="absolute bottom-4 left-0 right-0 text-center text-white bg-black bg-opacity-50 py-2">
                  压缩后图片 ({formatFileSize(compressedFile.compressedSize)})
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ImagePreview;