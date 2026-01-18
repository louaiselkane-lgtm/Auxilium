import React from 'react';

interface Props {
  content: string;
}

const MarkdownRenderer: React.FC<Props> = ({ content }) => {
  
  // Helper to detect if text is primarily RTL (Arabic/Hebrew)
  const isRTL = (text: string) => {
    const rtlChars = /[\u0600-\u06FF\u0750-\u077F\u0590-\u05FF\uFE70-\uFEFF]/;
    return rtlChars.test(text);
  };

  const renderBlock = (block: string, index: string | number) => {
    if (block.startsWith('```')) {
      const lines = block.split('\n');
      const lang = lines[0].replace('```', '').trim();
      const code = lines.slice(1, -1).join('\n');
      return (
        <div key={index} className="my-4 rounded-xl overflow-hidden bg-black/40 border border-slate-700/50 shadow-inner group">
          <div className="flex justify-between items-center px-4 py-2 bg-slate-800/50 border-b border-slate-700/30">
            <span className="text-[10px] text-cyan-400 font-mono font-bold tracking-widest uppercase">{lang || 'CODE_BLOCK'}</span>
            <div className="flex gap-1">
               <div className="w-2 h-2 rounded-full bg-red-500/30"></div>
               <div className="w-2 h-2 rounded-full bg-yellow-500/30"></div>
               <div className="w-2 h-2 rounded-full bg-green-500/30"></div>
            </div>
          </div>
          <pre className="p-4 overflow-x-auto text-sm font-mono text-slate-300">
            <code>{code}</code>
          </pre>
        </div>
      );
    }

    const processInline = (text: string) => {
      const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
      return parts.map((part, i) => {
        if (part.startsWith('`') && part.endsWith('`')) {
          return <code key={i} className="bg-slate-800 text-cyan-400 px-1.5 py-0.5 rounded-md text-sm font-mono border border-slate-700">{part.slice(1, -1)}</code>;
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="text-white font-bold drop-shadow-sm">{part.slice(2, -2)}</strong>;
        }
        return part;
      });
    };

    const rtl = isRTL(block);
    const alignClass = rtl ? 'text-right' : 'text-left';
    const directionClass = rtl ? 'rtl' : 'ltr';

    if (block.startsWith('# ')) return <h1 key={index} dir={directionClass} className={`text-2xl font-display font-bold mb-4 mt-6 text-white border-b border-slate-800 pb-2 ${alignClass}`}>{processInline(block.slice(2))}</h1>;
    if (block.startsWith('## ')) return <h2 key={index} dir={directionClass} className={`text-xl font-display font-bold mb-3 mt-5 text-slate-100 ${alignClass}`}>{processInline(block.slice(3))}</h2>;
    if (block.startsWith('### ')) return <h3 key={index} dir={directionClass} className={`text-lg font-bold mb-3 mt-4 text-slate-200 uppercase tracking-wide ${alignClass}`}>{processInline(block.slice(4))}</h3>;

    if (block.startsWith('- ')) {
       return (
         <li key={index} dir={directionClass} className={`ml-4 list-none relative pl-6 text-slate-300 mb-2 ${alignClass}`}>
           <span className="absolute left-0 top-2 w-1.5 h-1.5 bg-cyan-500 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.6)]"></span>
           {processInline(block.slice(2))}
         </li>
       );
    }

    if (!block.trim()) return <div key={index} className="h-3" />;
    
    return <p key={index} dir={directionClass} className={`mb-3 text-slate-300 leading-relaxed font-sans ${alignClass}`}>{processInline(block)}</p>;
  };

  const parts = content.split(/(```[\s\S]*?```)/g);
  
  return (
    <div className="markdown-body space-y-1">
      {parts.map((part, i) => {
        if (part.startsWith('```')) {
          return renderBlock(part, i);
        }
        return part.split('\n').map((line, j) => renderBlock(line, `${i}-${j}`));
      })}
    </div>
  );
};

export default MarkdownRenderer;
