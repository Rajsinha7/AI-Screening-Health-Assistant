import React, { useRef, useEffect } from 'react';
import { User, Bot, Volume2, ClipboardList } from 'lucide-react';
import { Message, ConversationState } from '../types/conversation';

interface ConversationStatusProps {
  messages: Message[];
  state: ConversationState | null;
  status: string;
}

export const ConversationStatus: React.FC<ConversationStatusProps> = ({
  messages,
  state,
  status,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  const data = state?.collectedData || {};

  return (
    <div className="w-full bg-slate-900/60 rounded-xl border border-slate-800 p-4 flex flex-col h-96 shadow-lg backdrop-blur-md">
      {/* Transcript Header & Collected Items Summary */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
          <Bot className="w-4 h-4 text-teal-400" />
          <span>Live Intake Transcript</span>
        </div>
        <span className="text-xs text-slate-500 font-mono">
          Stage: {state?.stage || 'idle'}
        </span>
      </div>

      {/* Collected Data Pill Bar */}
      {state && (
        <div className="flex flex-wrap items-center gap-1.5 mb-3 p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 text-xs">
          <div className="flex items-center gap-1 text-slate-400 font-medium mr-1">
            <ClipboardList className="w-3.5 h-3.5 text-teal-400" />
            <span>Extracted:</span>
          </div>
          <span className={`px-2 py-0.5 rounded-full ${data.name ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30' : 'bg-slate-800 text-slate-500'}`}>
            Name: {data.name || '?'}
          </span>
          <span className={`px-2 py-0.5 rounded-full ${data.mainConcern ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30' : 'bg-slate-800 text-slate-500'}`}>
            Concern: {data.mainConcern || '?'}
          </span>
          <span className={`px-2 py-0.5 rounded-full ${data.duration ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30' : 'bg-slate-800 text-slate-500'}`}>
            Duration: {data.duration || '?'}
          </span>
          <span className={`px-2 py-0.5 rounded-full ${data.severity ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30' : 'bg-slate-800 text-slate-500'}`}>
            Severity: {data.severity || '?'}
          </span>
        </div>
      )}

      {/* Scrollable Messages List */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-500 italic">
            Transcript will appear here once the call begins...
          </div>
        ) : (
          messages.map((msg) => {
            const isAI = msg.sender === 'assistant';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
              >
                {isAI && (
                  <div className="w-7 h-7 rounded-lg bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                    isAI
                      ? 'bg-slate-800 text-slate-200 border border-slate-700/80 rounded-tl-none'
                      : 'bg-teal-600 text-white rounded-tr-none font-medium shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <span className="font-semibold text-[10px] opacity-75 uppercase tracking-wider">
                      {isAI ? 'AI Health Assistant' : 'Patient (You)'}
                    </span>
                    <span className="text-[10px] opacity-50 font-mono">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <p>{msg.text}</p>
                </div>

                {!isAI && (
                  <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {status === 'AI_RESPONDING' && (
          <div className="flex items-center gap-2 text-xs text-teal-400 italic font-medium pl-10">
            <Volume2 className="w-3.5 h-3.5 animate-pulse" />
            <span>AI speaking...</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};
