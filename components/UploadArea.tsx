import React, { useCallback, useState } from 'react';
import { CloudUpload } from 'lucide-react';

interface UploadAreaProps {
  onFileSelect: (file: File) => void;
  isAnalyzing: boolean;
}

export const UploadArea: React.FC<UploadAreaProps> = ({ onFileSelect, isAnalyzing }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  }, [onFileSelect]);

  return (
    <div className="w-full relative group">
       {/* Card Container */}
      <div 
        className={`relative w-full aspect-[16/9] md:aspect-[2/1] bg-white rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all duration-300 cursor-pointer shadow-lg shadow-gray-100/50
          ${isDragging ? 'border-primary bg-teal-50/30' : 'border-primary/20 hover:border-primary/50'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-upload')?.click()}
      >
        <input 
          id="file-upload" 
          type="file" 
          className="hidden" 
          accept="image/png, image/jpeg, image/webp"
          onChange={handleFileInput}
          disabled={isAnalyzing}
        />

        {isAnalyzing ? (
           <div className="flex flex-col items-center animate-pulse">
              <div className="w-16 h-16 rounded-full border-4 border-gray-100 border-t-primary animate-spin mb-6"></div>
              <h3 className="text-xl font-bold text-gray-800">正在分析圖像...</h3>
              <p className="text-gray-400 mt-2">正在提取風格參數與構圖資訊</p>
           </div>
        ) : (
          <>
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-gray-400 group-hover:scale-110 transition-transform duration-300">
              <CloudUpload size={40} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">拖放或點擊上傳圖片</h3>
            <p className="text-gray-400 text-sm mb-8 font-medium">支援 .PNG, .JPG, .WEBP | 最大檔案大小 10MB</p>
            <button className="bg-[#1a1a1a] text-white px-8 py-3 rounded-lg text-sm font-bold hover:bg-black transition-all hover:shadow-lg transform hover:-translate-y-0.5">
              瀏覽檔案
            </button>
          </>
        )}
      </div>
    </div>
  );
};