import React, { useState, useEffect } from 'react';
import { PromptJSON } from '../types';
import { JsonResult } from './JsonResult';
import { Image as ImageIcon, Download, RefreshCw } from 'lucide-react';

interface WorkbenchProps {
  file: File;
  result: PromptJSON | null;
  onReset: () => void;
  isAnalyzing: boolean;
  onUpdateResult: (result: PromptJSON) => void;
  onRegenerate: () => void;
  isFullWidth: boolean;
  theme: 'light' | 'dark';
}

export const Workbench: React.FC<WorkbenchProps> = ({ 
  file, 
  result, 
  onReset, 
  isAnalyzing, 
  onUpdateResult,
  onRegenerate,
  isFullWidth,
  theme
}) => {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imgDimensions, setImgDimensions] = useState<{w: number, h: number}>({ w: 0, h: 0 });

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);

    const img = new Image();
    img.onload = () => {
       setImgDimensions({ w: img.width, h: img.height });
    };
    img.src = url;

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-grow flex flex-col md:flex-row p-4 gap-4 h-[calc(100vh-64px)] overflow-hidden">
      
      {/* Left Column: Image Viewer */}
      <div className={`flex flex-col gap-4 transition-all duration-300 ${isFullWidth ? 'hidden' : 'w-full md:w-5/12'}`}>
        {/* Panel Header */}
        <div className="flex items-center justify-between px-1">
          <div className={`flex items-center gap-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            <ImageIcon size={16} />
            <span className="text-sm font-medium">來源圖像</span>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleDownload}
              className={`p-1.5 transition-colors rounded ${theme === 'dark' ? 'text-gray-500 hover:text-white hover:bg-white/10' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`}
              title="下載原始圖片"
            >
              <Download size={16} />
            </button>
          </div>
        </div>

        {/* Image Container */}
        <div 
           className={`flex-grow border rounded-lg relative overflow-hidden flex items-center justify-center group shadow-xl transition-colors ${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-800' : 'bg-white border-gray-200'}`}
        >
           <img 
              src={imageUrl} 
              alt="Source" 
              className="max-w-full max-h-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.02]" 
           />
           {/* Overlay Info */}
           <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
              <div className="bg-black/60 backdrop-blur px-3 py-1.5 rounded text-xs text-white">
                 {imgDimensions.w} x {imgDimensions.h}px
              </div>
           </div>
        </div>

        {/* Panel Footer */}
        <div className={`border rounded-lg p-3 flex items-center justify-between transition-colors ${theme === 'dark' ? 'bg-[#1e1e1e] border-gray-800' : 'bg-white border-gray-200'}`}>
           <div className="flex flex-col">
              <span className="text-xs text-gray-500">檔案資訊</span>
              <span className={`text-sm font-mono font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{imgDimensions.w > 0 ? `${imgDimensions.w}x${imgDimensions.h}` : 'Loading...'} · {sizeInMB}MB</span>
           </div>
           <button 
             onClick={onReset}
             className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded border transition-colors ${theme === 'dark' ? 'bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white border-gray-700' : 'bg-gray-100 hover:bg-gray-200 text-gray-800 border-gray-200'}`}
           >
             <RefreshCw size={12} />
             更換圖片
           </button>
        </div>
      </div>

      {/* Right Column: Editor */}
      <div className={`h-full flex flex-col gap-4 transition-all duration-300 ${isFullWidth ? 'w-full' : 'w-full md:w-7/12'}`}>
         {result ? (
            <JsonResult 
               data={result} 
               onRegenerate={onRegenerate}
               onUpdate={onUpdateResult} 
               isFullWidth={isFullWidth}
               theme={theme}
            />
         ) : (
            <div className={`flex-grow border rounded-lg flex flex-col items-center justify-center text-gray-500 transition-colors ${theme === 'dark' ? 'bg-[#1e1e1e] border-gray-800' : 'bg-white border-gray-200'}`}>
               {isAnalyzing ? (
                 <>
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                    <span className="text-sm font-mono animate-pulse">正在生成 JSON 架構...</span>
                 </>
               ) : (
                 <span>等待分析結果...</span>
               )}
            </div>
         )}
      </div>
    </div>
  );
};