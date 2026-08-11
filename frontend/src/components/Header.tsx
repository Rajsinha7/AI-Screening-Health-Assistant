import React from 'react';
import { Activity, Languages, ShieldAlert } from 'lucide-react';
import { Language } from '../types/conversation';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  disabled?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  disabled = false,
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-50 px-4 py-3">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand & Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-healthcare-600/20 border border-healthcare-500/30 flex items-center justify-center text-healthcare-400 shadow-inner">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-teal-300 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              AI Health Screening
            </h1>
            <p className="text-xs text-slate-400">
              Have a short, interactive voice conversation with our AI health assistant.
            </p>
          </div>
        </div>

        {/* Action Controls & Language Switch */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-medium">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Non-Diagnostic Intake Assistant</span>
          </div>

          <div className="flex items-center gap-2 bg-slate-800/80 p-1 rounded-lg border border-slate-700">
            <Languages className="w-4 h-4 text-slate-400 ml-1.5" />
            <button
              onClick={() => onLanguageChange('en')}
              disabled={disabled}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                language === 'en'
                  ? 'bg-healthcare-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              English
            </button>
            <button
              onClick={() => onLanguageChange('hi')}
              disabled={disabled}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                language === 'hi'
                  ? 'bg-healthcare-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              हिंदी (Hindi)
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
