import React, { useState, useEffect } from 'react';
import { PromptJSON } from '../types';
import { Copy, Check, RotateCcw, Sliders, X, Save } from 'lucide-react';

interface JsonResultProps {
  data: PromptJSON;
  onRegenerate: () => void;
  onUpdate: (newData: PromptJSON) => void;
  isFullWidth: boolean;
  theme: 'light' | 'dark';
}

export const JsonResult: React.FC<JsonResultProps> = ({ data, onRegenerate, onUpdate, isFullWidth, theme }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'json' | 'text'>('json');
  const [isEditing, setIsEditing] = useState(false);
  
  // Local edit state
  const [editParams, setEditParams] = useState({
     chaos: data.parameters.chaos,
     stylize: data.parameters.stylize,
     ar: data.parameters.aspect_ratio
  });

  useEffect(() => {
     setEditParams({
        chaos: data.parameters.chaos,
        stylize: data.parameters.stylize,
        ar: data.parameters.aspect_ratio
     });
  }, [data]);

  const handleCopy = () => {
    const textToCopy = activeTab === 'json' 
       ? JSON.stringify(data, null, 2)
       : `${data.prompt} --ar ${data.parameters.aspect_ratio} --c ${data.parameters.chaos} --s ${data.parameters.stylize} --v 6.0`;
    
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const saveParams = () => {
     const newData = {
        ...data,
        parameters: {
           aspect_ratio: editParams.ar,
           chaos: editParams.chaos,
           stylize: editParams.stylize
        }
     };
     onUpdate(newData);
     setIsEditing(false);
  };

  const arOptions = ["1:1", "16:9", "9:16", "4:3", "3:4", "2:1", "1:2"];

  return (
    <div className={`flex flex-col h-full border rounded-lg overflow-hidden shadow-2xl relative transition-colors ${theme === 'dark' ? 'bg-[#1e1e1e] border-gray-800' : 'bg-white border-gray-200'} ${isFullWidth ? 'border-primary/20' : ''}`}>
      
      {/* Parameter Edit Modal Overlay */}
      {isEditing && (
         <div className="absolute inset-0 z-20 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in">
            <div className={`border w-full max-w-sm rounded-xl p-6 shadow-2xl transition-colors ${theme === 'dark' ? 'bg-[#252525] border-gray-700' : 'bg-white border-gray-200'}`}>
               <div className="flex justify-between items-center mb-6">
                  <h3 className={`font-bold flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}><Sliders size={18} /> 編輯參數</h3>
                  <button onClick={() => setIsEditing(false)} className="text-gray-500 hover:text-gray-800"><X size={18}/></button>
               </div>
               
               <div className="space-y-6">
                  {/* Aspect Ratio */}
                  <div>
                     <label className="text-xs font-medium text-gray-400 mb-2 block">Aspect Ratio (--ar)</label>
                     <div className="grid grid-cols-4 gap-2">
                        {arOptions.map(opt => (
                           <button 
                              key={opt}
                              onClick={() => setEditParams(p => ({...p, ar: opt}))}
                              className={`text-xs py-1.5 rounded border transition-all ${editParams.ar === opt ? 'bg-primary text-black border-primary font-bold' : `bg-transparent text-gray-400 ${theme === 'dark' ? 'border-gray-700 hover:border-gray-500' : 'border-gray-200 hover:border-gray-400 text-gray-500'}`}`}
                           >
                              {opt}
                           </button>
                        ))}
                     </div>
                  </div>

                  {/* Chaos */}
                  <div>
                     <div className="flex justify-between mb-2">
                        <label className="text-xs font-medium text-gray-400">Chaos (--c)</label>
                        <span className="text-xs text-primary font-mono">{editParams.chaos}</span>
                     </div>
                     <input 
                        type="range" min="0" max="100" 
                        value={editParams.chaos}
                        onChange={(e) => setEditParams(p => ({...p, chaos: parseInt(e.target.value)}))}
                        className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-primary ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}
                     />
                  </div>

                  {/* Stylize */}
                  <div>
                     <div className="flex justify-between mb-2">
                        <label className="text-xs font-medium text-gray-400">Stylize (--s)</label>
                        <span className="text-xs text-primary font-mono">{editParams.stylize}</span>
                     </div>
                     <input 
                        type="range" min="0" max="1000" 
                        value={editParams.stylize}
                        onChange={(e) => setEditParams(p => ({...p, stylize: parseInt(e.target.value)}))}
                        className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-primary ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}
                     />
                  </div>
               </div>

               <button 
                  onClick={saveParams}
                  className="w-full mt-8 bg-primary hover:bg-teal-400 text-black font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
               >
                  <Save size={16} /> 保存更改
               </button>
            </div>
         </div>
      )}

      {/* Editor Header */}
      <div className={`flex justify-between items-center px-4 h-12 border-b transition-colors ${theme === 'dark' ? 'border-gray-800 bg-[#1e1e1e]' : 'border-gray-200 bg-gray-50'}`}>
        <div className="flex items-center h-full gap-6">
          <button 
            onClick={() => setActiveTab('json')}
            className={`h-full text-sm font-medium border-b-2 px-1 transition-colors ${activeTab === 'json' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-300'}`}
          >
            <span className="text-primary mr-2">{`{ }`}</span>
            JSON 輸出
          </button>
          <button 
             onClick={() => setActiveTab('text')}
             className={`h-full text-sm font-medium border-b-2 px-1 transition-colors ${activeTab === 'text' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-300'}`}
          >
            <span className="text-xs mr-2 border border-current rounded px-0.5">RAW</span>
            純文字
          </button>
        </div>
        
        <button 
          onClick={handleCopy}
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition-colors rounded ${theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-white/5' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'}`}
        >
          {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
          {copied ? '已複製' : '複製內容'}
        </button>
      </div>

      {/* Editor Content */}
      <div className={`flex-grow p-4 overflow-auto font-mono text-sm leading-6 relative ${theme === 'dark' ? 'bg-[#151515] text-gray-300' : 'bg-white text-gray-800'}`}>
         {/* Line Numbers Background */}
         <div className={`absolute left-0 top-0 bottom-0 w-12 border-r z-0 ${theme === 'dark' ? 'bg-[#1e1e1e] border-gray-800/50' : 'bg-gray-50 border-gray-200'}`}></div>
         
         <div className="relative z-10 pl-2">
            {activeTab === 'json' ? (
              <table className="w-full border-collapse">
                <tbody>
                  {JSON.stringify(data, null, 2).split('\n').map((line, i) => (
                    <tr key={i}>
                      <td className="w-8 select-none text-right pr-4 text-gray-500 align-top text-xs pt-[2px]">{i + 1}</td>
                      <td className="whitespace-pre">
                        <span dangerouslySetInnerHTML={{
                          __html: line
                            .replace(/"([^"]+)":/g, `<span class="${theme === 'dark' ? 'text-teal-400' : 'text-teal-600'}">"$1"</span>:`) // Keys
                            .replace(/: "([^"]+)"/g, `: <span class="${theme === 'dark' ? 'text-[#ce9178]' : 'text-[#a31515]'} border-b border-dashed border-gray-700 hover:border-current cursor-text">"$1"</span>`) // String Values
                            .replace(/: ([0-9]+)/g, `: <span class="${theme === 'dark' ? 'text-[#b5cea8]' : 'text-[#098658]'}">$1</span>`) // Number Values
                            .replace(/\/\/(.*)/g, `<span class="${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} italic">//$1</span>`) // Comments
                        }} />
                        {/* Add simulated comments for parameters */}
                        {line.includes('"aspect_ratio"') && <span className={`${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} ml-4 italic`}>// 寬高比</span>}
                        {line.includes('"chaos"') && <span className={`${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} ml-4 italic`}>// 混亂度 (0-100)</span>}
                        {line.includes('"stylize"') && <span className={`${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} ml-4 italic`}>// 風格化 (0-1000)</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
               <div className={`pl-10 whitespace-pre-wrap leading-7 selection:bg-primary/30 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-800'}`}>
                  <span className={`${theme === 'dark' ? 'text-[#ce9178]' : 'text-[#a31515]'}`}>{data.prompt}</span> 
                  <span className={`${theme === 'dark' ? 'text-teal-400' : 'text-teal-600'}`}> --ar {data.parameters.aspect_ratio}</span>
                  <span className={`${theme === 'dark' ? 'text-teal-400' : 'text-teal-600'}`}> --c {data.parameters.chaos}</span>
                  <span className={`${theme === 'dark' ? 'text-teal-400' : 'text-teal-600'}`}> --s {data.parameters.stylize}</span>
                  <span className="text-gray-500"> --v 6.0</span>
               </div>
            )}
         </div>
      </div>

      {/* Footer Status Bar */}
      <div className={`h-8 border-t flex items-center justify-between px-4 text-xs ${theme === 'dark' ? 'bg-[#1e1e1e] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
         <div className="flex items-center gap-4 text-gray-500">
           <span>{activeTab === 'json' ? 'JSON' : 'MJ PROMPT'}</span>
           <span>UTF-8</span>
           <div className="flex items-center gap-1.5 text-green-500">
             <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
             <span>就緒</span>
           </div>
         </div>
      </div>
      
      {/* Floating Action Buttons */}
      <div className="absolute bottom-6 right-6 flex gap-3 z-10">
         <button 
            onClick={() => setIsEditing(true)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded border shadow-lg transition-colors ${theme === 'dark' ? 'bg-[#2d2d2d] hover:bg-[#3d3d3d] text-white border-gray-700' : 'bg-white hover:bg-gray-50 text-gray-900 border-gray-200'}`}
         >
            <Sliders size={16} />
            編輯參數
         </button>
         <button 
            onClick={onRegenerate}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-black text-sm font-bold rounded shadow-lg shadow-primary/20 transition-colors"
         >
            <RotateCcw size={16} />
            重新生成
         </button>
      </div>
    </div>
  );
};