import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { UploadArea } from './components/UploadArea';
import { Workbench } from './components/Workbench';
import { analyzeImageToPrompt } from './services/geminiService';
import { PromptJSON, AnalysisState, HistoryItem } from './types';
import { Terminal, X, Clock, Trash2, ArrowRight } from 'lucide-react';

export default function App() {
  const [analysisState, setAnalysisState] = useState<AnalysisState>(AnalysisState.IDLE);
  const [result, setResult] = useState<PromptJSON | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeView, setActiveView] = useState<'workbench' | 'history' | 'settings'>('workbench');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [generationTime, setGenerationTime] = useState<number>(0);
  const [isFullWidth, setIsFullWidth] = useState(false);

  // Initialize theme - default to dark when entering workbench, but allow toggle later
  useEffect(() => {
    if (file) setTheme('dark');
    else setTheme('light');
  }, [file]);

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setAnalysisState(AnalysisState.ANALYZING);
    setResult(null);
    setActiveView('workbench');

    const startTime = performance.now();

    try {
      const data = await analyzeImageToPrompt(selectedFile);
      setResult(data);
      setAnalysisState(AnalysisState.SUCCESS);
      
      const endTime = performance.now();
      setGenerationTime(Math.round(endTime - startTime));

      // Add to history
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        file: selectedFile,
        result: data
      };
      setHistory(prev => [newHistoryItem, ...prev]);

    } catch (error) {
      console.error(error);
      setAnalysisState(AnalysisState.ERROR);
      alert('分析失敗，請檢查 API Key 或重試。');
      setFile(null);
    }
  };

  const handleRegenerate = () => {
    if (file) handleFileSelect(file);
  };

  const handleUpdateResult = (newResult: PromptJSON) => {
    setResult(newResult);
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setAnalysisState(AnalysisState.IDLE);
    setActiveView('workbench');
    setIsFullWidth(false);
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setFile(item.file);
    setResult(item.result);
    setAnalysisState(AnalysisState.SUCCESS);
    setActiveView('workbench');
  };

  const isWorkbench = !!file;

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${theme === 'dark' ? 'bg-[#111] text-gray-200' : 'bg-[#f8fafc] text-gray-900'}`}>
      
      {/* Grid Pattern Background */}
      <div className={`fixed inset-0 pointer-events-none z-0 ${theme === 'dark' ? 'opacity-5' : 'opacity-40'}`} style={{
        backgroundImage: `linear-gradient(${theme === 'dark' ? '#fff' : '#000'} 1px, transparent 1px), linear-gradient(90deg, ${theme === 'dark' ? '#fff' : '#000'} 1px, transparent 1px)`,
        backgroundSize: '40px 40px',
        maskImage: 'linear-gradient(to bottom, transparent, black, transparent)'
      }}></div>

      <Header 
        isWorkbench={isWorkbench} 
        onReset={handleReset}
        activeView={activeView}
        onNavChange={setActiveView}
        theme={theme}
        toggleTheme={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
        generationTime={generationTime}
        isFullWidth={isFullWidth}
        toggleLayout={() => setIsFullWidth(!isFullWidth)}
      />

      <main className="flex-grow z-10 relative">
        {activeView === 'settings' && (
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
             <div className={`${theme === 'dark' ? 'bg-[#1e1e1e] border-gray-800' : 'bg-white border-gray-200'} border p-8 rounded-xl max-w-md w-full shadow-2xl relative transition-colors`}>
                <button onClick={() => setActiveView('workbench')} className={`absolute top-4 right-4 ${theme === 'dark' ? 'text-gray-500 hover:text-white' : 'text-gray-400 hover:text-gray-800'}`}><X size={20}/></button>
                <h2 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>設定</h2>
                <div className="space-y-4">
                   <div className={`flex justify-between items-center py-2 border-b ${theme === 'dark' ? 'border-gray-800' : 'border-gray-100'}`}>
                      <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>API 版本</span>
                      <span className="text-primary font-mono text-sm">v1.37.0</span>
                   </div>
                   <div className={`flex justify-between items-center py-2 border-b ${theme === 'dark' ? 'border-gray-800' : 'border-gray-100'}`}>
                      <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>模型</span>
                      <span className="text-teal-400 font-mono text-sm">gemini-3-flash-preview</span>
                   </div>
                   <div className="py-2">
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>PromptFlux 是一個開源的提示詞逆向工程工具。所有圖像處理均透過 Google Gemini API 進行。</p>
                   </div>
                </div>
             </div>
          </div>
        )}

        {activeView === 'history' && (
           <div className={`fixed inset-0 z-40 p-8 overflow-auto pt-24 ${theme === 'dark' ? 'bg-[#111]' : 'bg-[#f8fafc]'}`}>
              <div className="max-w-4xl mx-auto">
                 <h2 className={`text-2xl font-bold mb-8 flex items-center gap-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                   <Clock className="text-primary"/> 歷史紀錄
                 </h2>
                 {history.length === 0 ? (
                    <div className="text-center text-gray-500 py-20">暫無歷史紀錄</div>
                 ) : (
                    <div className="grid gap-4">
                       {history.map(item => (
                          <div key={item.id} className={`${theme === 'dark' ? 'bg-[#1e1e1e] border-gray-800 hover:border-gray-600' : 'bg-white border-gray-200 hover:border-gray-300'} border p-4 rounded-lg flex items-center justify-between transition-colors shadow-sm`}>
                             <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-gray-100 rounded overflow-hidden">
                                   <img src={URL.createObjectURL(item.file)} className="w-full h-full object-cover" alt="History" />
                                </div>
                                <div>
                                   <p className={`${theme === 'dark' ? 'text-white' : 'text-gray-900'} font-medium line-clamp-1`}>{item.result.prompt.substring(0, 60)}...</p>
                                   <p className="text-gray-500 text-xs mt-1">{new Date(item.timestamp).toLocaleString()}</p>
                                </div>
                             </div>
                             <div className="flex items-center gap-3">
                                <button 
                                  onClick={() => loadHistoryItem(item)}
                                  className={`px-4 py-2 rounded text-sm flex items-center gap-2 ${theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-900'}`}
                                >
                                   載入 <ArrowRight size={14} />
                                </button>
                             </div>
                          </div>
                       ))}
                    </div>
                 )}
              </div>
           </div>
        )}

        {isWorkbench && file ? (
          <Workbench 
            file={file} 
            result={result} 
            onReset={handleReset}
            isAnalyzing={analysisState === AnalysisState.ANALYZING}
            onUpdateResult={handleUpdateResult}
            onRegenerate={handleRegenerate}
            isFullWidth={isFullWidth}
            theme={theme}
          />
        ) : (
          /* Landing Page Layout */
          activeView === 'workbench' && (
            <div className="flex flex-col items-center justify-center pt-24 px-4 sm:px-6">
              <h1 className={`text-5xl md:text-7xl font-bold mb-6 text-center tracking-tight ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                圖片轉<span className={`${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>JSON</span>
              </h1>
              <p className="text-gray-500 text-center max-w-2xl mb-16 text-lg font-light tracking-wide">
                上傳您的參考圖片，<span className={`${theme === 'dark' ? 'text-white' : 'text-gray-900'} font-medium underline decoration-1 underline-offset-4`}>立即生成</span>精確、結構化的 JSON 參數。
              </p>

              {/* Upload Card */}
              <div className="w-full max-w-3xl mb-12 transform hover:scale-[1.01] transition-transform duration-500">
                <UploadArea 
                  onFileSelect={handleFileSelect} 
                  isAnalyzing={false}
                />
              </div>

              {/* Bottom Status Placeholders */}
              <div className="w-full max-w-4xl mt-4">
                <div className={`border rounded-lg p-3 flex justify-between items-center ${theme === 'dark' ? 'bg-[#1e1e1e] border-gray-800 text-gray-400' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`p-1 rounded ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'}`}>
                      <Terminal size={14} />
                    </div>
                    <span className="text-sm font-mono">準備分析 . . .</span>
                  </div>
                  <div className="flex gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                    <div className={`w-2 h-2 rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                    <div className={`w-2 h-2 rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                  </div>
                </div>
              </div>
            </div>
          )
        )}
      </main>

      {!isWorkbench && activeView === 'workbench' && (
        <footer className={`border-t py-8 mt-auto backdrop-blur-sm z-10 ${theme === 'dark' ? 'border-gray-800 bg-black/50 text-gray-500' : 'border-gray-100 bg-white/50 text-gray-400'}`}>
          <div className="max-w-7xl mx-auto px-4 text-center text-sm">
            <p>© 2024 PromptFlux AI. 版權所有。</p>
          </div>
        </footer>
      )}
    </div>
  );
}