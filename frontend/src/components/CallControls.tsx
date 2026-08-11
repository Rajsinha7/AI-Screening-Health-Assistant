import React, { useState } from 'react';
import { Phone, PhoneOff, Mic, Square, Send, RefreshCw, FileText } from 'lucide-react';
import { CallStatus } from '../types/conversation';

interface CallControlsProps {
  status: CallStatus;
  isRecording: boolean;
  onStartCall: () => void;
  onStartSpeaking: () => void;
  onStopSpeaking: () => void;
  onEndCall: () => void;
  onSendText: (text: string) => void;
  onReset: () => void;
}

export const CallControls: React.FC<CallControlsProps> = ({
  status,
  isRecording,
  onStartCall,
  onStartSpeaking,
  onStopSpeaking,
  onEndCall,
  onSendText,
  onReset,
}) => {
  const [inputText, setInputText] = useState('');

  const isCallActive = status !== 'IDLE' && status !== 'ENDED' && status !== 'ERROR';
  const isProcessing = status === 'PROCESSING';

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendText(inputText.trim());
      setInputText('');
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-xl mx-auto">
      {/* Primary Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4 w-full">
        {status === 'IDLE' || status === 'ERROR' ? (
          <button
            onClick={onStartCall}
            className="flex items-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white font-semibold text-base shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Phone className="w-5 h-5 fill-current" />
            <span>START CALL</span>
          </button>
        ) : status === 'ENDED' ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onEndCall}
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white font-bold text-sm shadow-lg shadow-teal-500/20 transition-all transform hover:-translate-y-0.5"
            >
              <FileText className="w-4 h-4" />
              <span>VIEW & PRINT REPORT</span>
            </button>
            <button
              onClick={onReset}
              className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>START NEW SCREENING</span>
            </button>
          </div>
        ) : (
          <>
            {/* Speak / Stop Speaking Toggle */}
            {!isRecording ? (
              <button
                onClick={onStartSpeaking}
                disabled={isProcessing}
                className={`flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-md shadow-emerald-600/20 transition-all ${
                  isProcessing ? 'opacity-50 cursor-not-allowed' : 'transform hover:-translate-y-0.5'
                }`}
              >
                <Mic className="w-5 h-5" />
                <span>SPEAK NOW</span>
              </button>
            ) : (
              <button
                onClick={onStopSpeaking}
                className="flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm shadow-md shadow-rose-600/20 animate-pulse transition-all"
              >
                <Square className="w-5 h-5 fill-current" />
                <span>STOP SPEAKING</span>
              </button>
            )}

            {/* End Call Button */}
            <button
              onClick={onEndCall}
              disabled={isProcessing}
              className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-800 font-semibold text-sm transition-all shadow-md"
              title="End session and generate health report"
            >
              <PhoneOff className="w-4 h-4" />
              <span>END CALL & VIEW REPORT</span>
            </button>
          </>
        )}
      </div>

      {/* Manual Text Fallback Option when call is active */}
      {isCallActive && (
        <form onSubmit={handleTextSubmit} className="w-full flex items-center gap-2 pt-2 border-t border-slate-800/80">
          <input
            type="text"
            placeholder="Type your response if audio is unclear..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isProcessing}
            className="flex-1 px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500/50 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isProcessing || !inputText.trim()}
            className="p-2.5 rounded-lg bg-slate-800 hover:bg-teal-600 text-slate-300 hover:text-white border border-slate-700 disabled:opacity-40 transition-all"
            title="Send text response"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      )}
    </div>
  );
};
