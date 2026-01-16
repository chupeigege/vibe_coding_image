import React, { useState, useRef } from 'react';

const DragDropArea = ({ onFilesUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // 处理拖放事件
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  // 处理文件选择
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
  };

  // 处理文件
  const handleFiles = (files) => {
    // 验证文件
    const validFiles = files.filter(file => {
      // 检查文件类型
      const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert('不支持的文件类型，仅支持JPG、PNG、WebP格式');
        return false;
      }
      
      // 检查文件大小（10MB）
      if (file.size > 10 * 1024 * 1024) {
        alert('文件大小超过10MB限制');
        return false;
      }
      
      return true;
    });

    // 限制文件数量（10个）
    if (validFiles.length > 10) {
      alert('最多只能上传10个文件');
      return;
    }

    if (validFiles.length > 0) {
      onFilesUpload(validFiles);
    }
  };

  // 触发文件选择
  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-4">上传图片</h2>
      <div
        className={`upload-area ${isDragging ? 'drag-active' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileSelect}
        />
        <div className="flex flex-col items-center justify-center">
          <svg className="w-16 h-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <h3 className="text-lg font-medium text-gray-700 mb-2">拖放图片到这里</h3>
          <p className="text-gray-500 text-center mb-4">
            或
            <span className="text-primary font-medium ml-1 cursor-pointer hover:underline">点击选择文件</span>
          </p>
          <p className="text-sm text-gray-400 text-center">
            支持JPG、PNG、WebP格式，单个文件大小不超过10MB，最多上传10个文件
          </p>
        </div>
      </div>
    </div>
  );
};

export default DragDropArea;