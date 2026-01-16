import React from 'react';

const QualityControl = ({ quality, preset, onQualityChange, onPresetChange }) => {
  // 处理质量滑块变更
  const handleQualitySliderChange = (e) => {
    const newQuality = parseInt(e.target.value);
    onQualityChange(newQuality);
    // 当调整滑块时，取消预设选择
    onPresetChange(null);
  };

  // 处理预设选择
  const handlePresetSelect = (newPreset) => {
    onPresetChange(newPreset);
    // 根据预设设置质量
    const presetMap = {
      high: 85,
      medium: 60,
      low: 30
    };
    onQualityChange(presetMap[newPreset]);
  };

  return (
    <div className="space-y-6">
      {/* 预设选项 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">压缩质量预设</label>
        <div className="flex flex-wrap gap-2">
          <button
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${preset === 'high' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            onClick={() => handlePresetSelect('high')}
          >
            高 (80-90%)
          </button>
          <button
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${preset === 'medium' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            onClick={() => handlePresetSelect('medium')}
          >
            中 (50-70%)
          </button>
          <button
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${preset === 'low' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            onClick={() => handlePresetSelect('low')}
          >
            低 (20-40%)
          </button>
        </div>
      </div>

      {/* 自定义质量 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">自定义质量: {quality}%</label>
        <div className="space-y-2">
          <input
            type="range"
            min="1"
            max="100"
            value={quality}
            onChange={handleQualitySliderChange}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>1%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* 质量说明 */}
      <div className="p-4 bg-light/30 rounded-lg">
        <p className="text-sm text-gray-600">
          <strong>质量说明：</strong>
          <ul className="mt-2 space-y-1 list-disc list-inside">
            <li>高质量：保持图片清晰，文件大小适中</li>
            <li>中质量：平衡图片质量和文件大小</li>
            <li>低质量：文件大小最小，可能会有轻微失真</li>
          </ul>
        </p>
      </div>
    </div>
  );
};

export default QualityControl;