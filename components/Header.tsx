import React from 'react';
import { Sun, Moon, Zap, Command, Clock, Layout } from 'lucide-react';

interface HeaderProps {
  isWorkbench: boolean;
  onReset?: () => void;
  activeView: 'workbench' | 'history' | 'settings';
  onNavChange: (view: 'workbench' | 'history' | 'settings') => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  generationTime: number;
  isFullWidth: boolean;
  toggleLayout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  isWorkbench, 
  onReset, 
  activeView, 
  onNavChange, 
  theme, 
  toggleTheme,
  generationTime,
  isFullWidth,
  toggleLayout
}) => {
  return (
    <header className={`sticky top-0 z-50 w-full border-b transition-colors duration-300 ${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-800 text-gray-200' : 'bg-white/80 backdrop-blur-md border-gray-100 text-gray-800'}`}>
      <div className={`${isWorkbench ? 'px-4' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'}`}>
        <div className="flex justify-between items-center h-16">
          
          {/* Logo / Title Area */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={onReset}>
            {isWorkbench ? (
              // Workbench Header Left
              <>
                <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center text-black font-bold shadow-lg shadow-green-500/20 group-hover:scale-105 transition-transform">
                  <Command size={18} />
                </div>
                <span className={`font-bold text-lg tracking-wide ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>AI 提示詞轉換工作台</span>
              </>
            ) : (
              // Landing Header Left
              <>
                <div className="w-8 h-8 rounded-lg border-2 border-primary flex items-center justify-center text-primary font-bold group-hover:bg-primary/10 transition-colors">
                  <Zap size={20} fill="currentColor" />
                </div>
                <span className={`font-bold text-xl tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>PromptFlux</span>
              </>
            )}
          </div>

          {/* Workbench Center Nav */}
          {isWorkbench && (
            <div className={`hidden md:flex items-center gap-1 p-1 rounded-lg border ${theme === 'dark' ? 'bg-black/20 border-white/5' : 'bg-gray-100 border-gray-200'}`}>
               <button 
                 onClick={() => onNavChange('workbench')}
                 className={`px-4 py-1.5 text-sm font-medium rounded-md shadow-sm border transition-all ${
                    activeView === 'workbench' 
                    ? (theme === 'dark' ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-900 border-gray-200') 
                    : (theme === 'dark' ? 'border-transparent text-gray-400 hover:text-gray-200' : 'border-transparent text-gray-500 hover:text-gray-800')
                 }`}
               >
                 工作台
               </button>
               <button 
                 onClick={() => onNavChange('history')}
                 className={`px-4 py-1.5 text-sm font-medium rounded-md shadow-sm border transition-all ${
                    activeView === 'history' 
                    ? (theme === 'dark' ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-900 border-gray-200') 
                    : (theme === 'dark' ? 'border-transparent text-gray-400 hover:text-gray-200' : 'border-transparent text-gray-500 hover:text-gray-800')
                 }`}
               >
                 歷史紀錄
               </button>
               <button 
                 onClick={() => onNavChange('settings')}
                 className={`px-4 py-1.5 text-sm font-medium rounded-md shadow-sm border transition-all ${
                    activeView === 'settings' 
                    ? (theme === 'dark' ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-900 border-gray-200') 
                    : (theme === 'dark' ? 'border-transparent text-gray-400 hover:text-gray-200' : 'border-transparent text-gray-500 hover:text-gray-800')
                 }`}
               >
                 設定
               </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-4">
            {isWorkbench && (
              <div className={`flex items-center gap-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                <button 
                  onClick={toggleLayout}
                  className={`hover:opacity-80 transition-opacity p-1 rounded ${isFullWidth ? 'text-primary' : ''}`} 
                  title="切換佈局"
                >
                  <Layout size={18} />
                </button>
                <div className="relative group/clock cursor-help">
                  <Clock size={18} className="hover:opacity-80 transition-opacity" />
                  <div className={`absolute right-0 top-full mt-2 w-32 p-2 rounded border hidden group-hover/clock:block z-50 whitespace-nowrap text-center text-xs ${theme === 'dark' ? 'bg-black text-white border-gray-800' : 'bg-white text-gray-900 border-gray-200 shadow-lg'}`}>
                    耗時: {generationTime} ms
                  </div>
                </div>
              </div>
            )}
            
            <div className={`flex items-center rounded-full p-1 ${theme === 'dark' ? 'bg-black/40 border border-white/10' : 'bg-gray-100 border border-gray-200'}`}>
              <button 
                onClick={() => theme === 'dark' && toggleTheme()}
                className={`p-1.5 rounded-full shadow-sm transition-all ${theme === 'light' ? 'bg-white text-gray-700' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <Sun size={14} />
              </button>
              <button 
                onClick={() => theme === 'light' && toggleTheme()}
                className={`p-1.5 rounded-full shadow-sm transition-all ${theme === 'dark' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <Moon size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};