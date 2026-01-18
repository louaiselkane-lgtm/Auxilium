import React from 'react';
import { MODULE_DATA, UI_TRANSLATIONS } from '../constants';
import { ModuleId } from '../types';

interface Props {
  activeModule: ModuleId;
  onSelect: (id: ModuleId) => void;
  currentLanguage: string;
  onLanguageChange: (lang: string) => void;
}

const LANGUAGES = [
  { id: 'auto', name: 'AUTO', icon: 'fa-solid fa-wand-magic-sparkles', type: 'icon' },
  { id: 'fr', name: 'FRA', icon: 'https://flagcdn.com/w20/fr.png', type: 'flag' },
  { id: 'en', name: 'ENG', icon: 'https://flagcdn.com/w20/gb.png', type: 'flag' },
  { id: 'ar', name: 'ARA', icon: 'https://flagcdn.com/w20/sa.png', type: 'flag' },
  { id: 'darija', name: 'DAR', icon: 'https://flagcdn.com/w20/ma.png', type: 'flag' },
  { id: 'es', name: 'ESP', icon: 'https://flagcdn.com/w20/es.png', type: 'flag' },
];

const ModuleSelector: React.FC<Props> = ({ activeModule, onSelect, currentLanguage, onLanguageChange }) => {
  const langKey = currentLanguage === 'auto' ? 'fr' : currentLanguage;
  const t = UI_TRANSLATIONS[langKey];
  const isRTL = currentLanguage === 'ar' || currentLanguage === 'darija';

  return (
    <nav className={`glass-panel w-full md:w-24 lg:w-72 md:h-full flex md:flex-col justify-between md:justify-start border-r border-slate-700/50 z-20 ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      
      {/* Branding */}
      <div className="hidden md:flex flex-col items-center justify-center py-10 border-b border-slate-700/50 bg-gradient-to-b from-slate-900 to-transparent">
        <div className="relative mb-2 group">
           <div className="w-16 h-16 relative">
              <div className="absolute inset-0 bg-cyan-400 opacity-20 blur-xl group-hover:opacity-40 transition-opacity"></div>
              <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
                <path d="M50 10 L15 90 L35 90 L42 75 L58 75 L65 90 L85 90 Z" fill="none" stroke="currentColor" strokeWidth="2" className="text-cyan-400" />
                <circle cx="50" cy="55" r="10" stroke="currentColor" strokeWidth="2" fill="none" className="text-white" />
                <circle cx="50" cy="55" r="3" fill="currentColor" className="text-cyan-400" />
              </svg>
           </div>
        </div>
        <div className="text-xl font-display font-bold tracking-[0.2em] text-white">
          <span className="text-cyan-400">MY</span> AUXILIUM
        </div>
        <div className="text-[10px] text-slate-500 font-mono mt-1 tracking-widest uppercase">
          {t.ultimateOS}
        </div>
      </div>

      {/* Modules Section */}
      <div className="flex-1 flex md:flex-col overflow-x-auto md:overflow-y-auto scrollbar-hide pt-4">
        <div className="hidden lg:block px-8 py-2 text-[10px] font-mono text-slate-500 tracking-[0.2em] uppercase mb-2">
          {t.coreModules}
        </div>
        {Object.keys(MODULE_DATA).map((id) => {
          const moduleId = id as ModuleId;
          const module = MODULE_DATA[moduleId];
          const trans = t.modules[moduleId];
          const isActive = activeModule === moduleId;
          
          return (
            <button
              key={moduleId}
              onClick={() => onSelect(moduleId)}
              className={`
                group relative flex md:flex-row flex-col items-center md:px-8 py-5 transition-all duration-300
                flex-1 md:flex-none justify-center md:justify-start
                ${isActive ? 'bg-slate-800/40' : 'hover:bg-slate-800/20'}
              `}
            >
              {isActive && (
                <div 
                  className={`absolute ${isRTL ? 'right-0' : 'left-0'} top-0 bottom-0 w-1 md:w-1 md:h-full h-1 w-full md:top-0 bottom-auto md:bottom-0`}
                  style={{ backgroundColor: module.color }}
                />
              )}
              
              <div 
                className={`text-2xl mb-1 md:mb-0 ${isRTL ? 'md:ml-6' : 'md:mr-6'} transition-all duration-300 ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]' : 'text-slate-500 group-hover:text-slate-300'}`}
                style={{ color: isActive ? module.color : undefined }}
              >
                <i className={module.icon}></i>
              </div>
              
              <div className={`text-center ${isRTL ? 'md:text-right' : 'md:text-left'}`}>
                <div className={`text-xs md:text-sm font-bold tracking-[0.15em] uppercase ${isActive ? 'text-white' : 'text-slate-400'}`}>
                  {trans.name}
                </div>
                <div className="hidden lg:block text-[10px] text-slate-500 font-medium uppercase tracking-tighter mt-0.5 opacity-60">
                  {trans.desc}
                </div>
              </div>
            </button>
          );
        })}

        {/* Neural Language Selector */}
        <div className="hidden md:flex flex-col mt-6 border-t border-slate-800/50 pt-6">
           <div className="hidden lg:block px-8 py-2 text-[10px] font-mono text-slate-500 tracking-[0.2em] uppercase mb-4">
            {t.neuralLanguage}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 px-4 lg:px-8">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                onClick={() => onLanguageChange(lang.id)}
                className={`
                  flex flex-col items-center justify-center gap-1 p-2 rounded-lg border transition-all duration-300
                  ${currentLanguage === lang.id 
                    ? 'bg-cyan-500/10 border-cyan-500/50 text-white shadow-[0_0_15px_rgba(6,182,212,0.2)]' 
                    : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-600'}
                `}
                title={lang.name}
              >
                {lang.type === 'icon' ? (
                  <i className={`${lang.icon} text-xs ${currentLanguage === lang.id ? 'text-cyan-400' : ''}`}></i>
                ) : (
                  <img src={lang.icon} alt={lang.name} className="w-5 h-4 object-cover rounded-sm" />
                )}
                <span className="text-[9px] font-mono font-bold tracking-tighter">{lang.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="hidden md:flex p-8 flex-col border-t border-slate-700/50 text-slate-600 text-[10px] font-mono tracking-widest bg-slate-900/20">
         <div className="flex justify-between items-center mb-1">
            <span>{t.coreSync}</span>
            <span className="text-cyan-400">{t.encrypted}</span>
         </div>
         <div className="flex justify-between items-center">
            <span>{t.langPref}</span>
            <span className="text-purple-400 uppercase">{currentLanguage === 'auto' ? 'Dynamic' : currentLanguage}</span>
         </div>
      </div>
    </nav>
  );
};

export default ModuleSelector;
