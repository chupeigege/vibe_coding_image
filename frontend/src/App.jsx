import React, { useState, useRef } from 'react';
import DragDropArea from './components/DragDropArea';
import QualityControl from './components/QualityControl';
import ImagePreview from './components/ImagePreview';
import Toast from './components/Toast';

function App() {
  // 状态管理
  const [files, setFiles] = useState([]);
  const [compressedFiles, setCompressedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [quality, setQuality] = useState(80);
  const [preset, setPreset] = useState('high');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // 显示提示信息
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  // 处理文件上传
  const handleFilesUpload = (uploadedFiles) => {
    setFiles(uploadedFiles);
    setCompressedFiles([]);
    showToast(`成功上传 ${uploadedFiles.length} 张图片`);
  };

  // 处理质量设置变更
  const handleQualityChange = (newQuality) => {
    setQuality(newQuality);
  };

  // 处理预设设置变更
  const handlePresetChange = (newPreset) => {
    setPreset(newPreset);
    // 根据预设设置质量
    const presetMap = {
      high: 85,
      medium: 60,
      low: 30
    };
    setQuality(presetMap[newPreset]);
  };

  // 处理压缩
  const handleCompress = async () => {
    if (files.length === 0) {
      showToast('请先上传图片', 'error');
      return;
    }

    setLoading(true);

    try {
      // 准备上传数据
      const formData = new FormData();
      files.forEach(file => {
        formData.append('images', file);
      });

      // 上传文件
      const uploadResponse = await fetch('http://localhost:3001/api/upload/multiple', {
        method: 'POST',
        body: formData
      });

      if (!uploadResponse.ok) {
        throw new Error('上传失败');
      }

      const uploadData = await uploadResponse.json();

      // 压缩文件
      const compressResponse = await fetch('http://localhost:3001/api/compress/multiple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          files: uploadData.files,
          quality: quality,
          preset: preset
        })
      });

      if (!compressResponse.ok) {
        throw new Error('压缩失败');
      }

      const compressData = await compressResponse.json();
      setCompressedFiles(compressData.results);
      showToast(`成功压缩 ${compressData.successCount} 张图片`);
    } catch (error) {
      console.error('压缩失败:', error);
      showToast('压缩失败，请重试', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 处理下载全部
  const handleDownloadAll = async () => {
    if (compressedFiles.length === 0) {
      showToast('没有可下载的文件', 'error');
      return;
    }

    try {
      const filenames = compressedFiles
        .filter(file => file.success)
        .map(file => file.compressedFilename);

      const response = await fetch('http://localhost:3001/api/download/all', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ filenames })
      });

      if (!response.ok) {
        throw new Error('下载失败');
      }

      // 处理文件下载
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `compressed-images-${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showToast('成功下载全部压缩文件');
    } catch (error) {
      console.error('下载失败:', error);
      showToast('下载失败，请重试', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-primary text-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl md:text-3xl font-bold text-center">图片压缩工具</h1>
          <p className="text-center text-light mt-1">轻松压缩图片，节省存储空间</p>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="container mx-auto px-4 py-8">
        {/* 上传区域 */}
        <section className="mb-8">
          <DragDropArea onFilesUpload={handleFilesUpload} />
        </section>

        {/* 压缩设置 */}
        {files.length > 0 && (
          <section className="mb-8">
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">压缩设置</h2>
              <QualityControl 
                quality={quality} 
                preset={preset} 
                onQualityChange={handleQualityChange} 
                onPresetChange={handlePresetChange} 
              />
              <div className="mt-6">
                <button 
                  className="btn btn-primary w-full md:w-auto md:px-8 py-3 text-lg"
                  onClick={handleCompress}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      压缩中...
                    </>
                  ) : (
                    '开始压缩'
                  )}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 图片预览和对比 */}
        {compressedFiles.length > 0 && (
          <section className="mb-8">
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">压缩结果</h2>
                <button 
                  className="btn btn-secondary"
                  onClick={handleDownloadAll}
                >
                  下载全部
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {compressedFiles.map((file, index) => (
                  <ImagePreview 
                    key={index} 
                    originalFile={files[index]} 
                    compressedFile={file} 
                  />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 页脚 */}
      <footer className="bg-gray-800 text-white py-6">
        <div className="container mx-auto px-4 text-center">
          <p>© 2024 图片压缩工具 | 一个功能完整的图片压缩网站</p>
        </div>
      </footer>

      {/* 提示信息 */}
      <Toast 
        show={toast.show} 
        message={toast.message} 
        type={toast.type} 
      />
    </div>
  );
}

export default App;