import React from 'react';
import { Mic, Volume2, Loader2, PhoneOff, CheckCircle2, AlertTriangle, Radio } from 'lucide-react';
import { CallStatus } from '../types/conversation';

interface VoiceInterfaceProps {
  status: CallStatus;
  audioLevel: number;
  isRecording: boolean;
}

export const VoiceInterface: React.FC<VoiceInterfaceProps> = ({
  status,
  audioLevel,
  isRecording,
}) => {
  const getStatusDetails = () => {
    switch (status) {
      case 'IDLE':
        return {
          label: 'Ready to start',
          badgeBg: 'bg-slate-800 text-slate-300 border-slate-700',
          icon: <Radio className="w-5 h-5 text-slate-400" />,
          orbColor: 'from-slate-700 to-slate-800 border-slate-600',
          subtext: 'Click "Start Call" to initiate your screening session.',
        };
      case 'AI_GREETING':
      case 'AI_RESPONDING':
        return {
          label: 'AI is speaking...',
          badgeBg: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
          icon: <Volume2 className="w-5 h-5 text-teal-400 animate-pulse" />,
          orbColor: 'from-teal-600 to-emerald-700 border-teal-400 ring-pulse-active',
          subtext: 'Listen to the AI response...',
        };
      case 'LISTENING':
        return {
          label: isRecording ? 'Listening...' : 'Ready for your turn',
          badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          icon: <Mic className="w-5 h-5 text-emerald-400 animate-bounce" />,
          orbColor: 'from-emerald-600 to-teal-700 border-emerald-400 ring-pulse-active',
          subtext: isRecording ? 'Speak now into your microphone...' : 'Click "Speak" when ready to respond.',
        };
      case 'PROCESSING':
        return {
          label: 'Processing...',
          badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          icon: <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />,
          orbColor: 'from-amber-600 to-orange-700 border-amber-400 animate-pulse',
          subtext: 'Analyzing response & transcribing speech...',
        };
      case 'ENDED':
        return {
          label: 'Call completed',
          badgeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
          icon: <CheckCircle2 className="w-5 h-5 text-indigo-400" />,
          orbColor: 'from-indigo-700 to-purple-800 border-indigo-500',
          subtext: 'Screening finished. Generating structured report...',
        };
      case 'ERROR':
        return {
          label: 'Something went wrong',
          badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
          icon: <AlertTriangle className="w-5 h-5 text-rose-400" />,
          orbColor: 'from-rose-700 to-red-900 border-rose-500',
          subtext: 'Please retry or check system permissions.',
        };
      default:
        return {
          label: 'Ready',
          badgeBg: 'bg-slate-800 text-slate-300 border-slate-700',
          icon: <Radio className="w-5 h-5 text-slate-400" />,
          orbColor: 'from-slate-700 to-slate-800 border-slate-600',
          subtext: '',
        };
    }
  };

  const details = getStatusDetails();

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-slate-900/80 rounded-2xl border border-slate-800/80 shadow-2xl relative overflow-hidden backdrop-blur-xl">
      {/* Background glow radial */}
      <div className="absolute inset-0 bg-gradient-to-b from-teal-500/5 via-transparent to-slate-950/60 pointer-events-none" />

      {/* Top Status Badge */}
      <div className={`flex items-center gap-2.5 px-4 py-1.5 rounded-full border text-xs font-semibold tracking-wide uppercase shadow-sm mb-8 ${details.badgeBg}`}>
        {details.icon}
        <span>{details.label}</span>
      </div>

      {/* Central Visualizer Orb */}
      <div className="relative my-4 flex items-center justify-center">
        {/* Dynamic audio ripple circles when listening */}
        {isRecording && (
          <>
            <div
              className="absolute rounded-full bg-emerald-500/20 animate-ping"
              style={{
                width: `${160 + audioLevel * 1.2}px`,
                height: `${160 + audioLevel * 1.2}px`,
              }}
            />
            <div
              className="absolute rounded-full bg-teal-500/10"
              style={{
                width: `${200 + audioLevel * 1.8}px`,
                height: `${200 + audioLevel * 1.8}px`,
              }}
            />
          </>
        )}

        <div
          className={`w-36 h-36 rounded-full bg-gradient-to-tr ${details.orbColor} border-2 flex items-center justify-center shadow-2xl transition-all duration-300 relative z-10`}
        >
          {status === 'PROCESSING' ? (
            <Loader2 className="w-12 h-12 text-white animate-spin" />
          ) : status === 'AI_RESPONDING' || status === 'AI_GREETING' ? (
            <Volume2 className="w-12 h-12 text-white animate-pulse" />
          ) : isRecording ? (
            <Mic className="w-12 h-12 text-white animate-pulse" />
          ) : status === 'ENDED' ? (
            <PhoneOff className="w-12 h-12 text-indigo-200" />
          ) : (
            <Mic className="w-12 h-12 text-slate-400" />
          )}
        </div>
      </div>

      {/* Real-time Audio Waveform Indicator */}
      <div className="h-8 flex items-center justify-center gap-1.5 my-4">
        {[0.4, 0.7, 1.0, 0.6, 0.8, 0.3, 0.9, 0.5].map((factor, index) => {
          const height = isRecording
            ? Math.max(8, Math.min(32, audioLevel * factor * 0.4))
            : status === 'AI_RESPONDING' || status === 'AI_GREETING'
            ? Math.max(8, (index % 3 + 1) * 8)
            : 6;

          return (
            <div
              key={index}
              className={`w-1.5 rounded-full transition-all duration-150 ${
                isRecording
                  ? 'bg-emerald-400'
                  : status === 'AI_RESPONDING' || status === 'AI_GREETING'
                  ? 'bg-teal-400'
                  : 'bg-slate-700'
              }`}
              style={{ height: `${height}px` }}
            />
          );
        })}
      </div>

      {/* Subtext description */}
      <p className="text-sm text-slate-400 text-center max-w-xs font-medium">
        {details.subtext}
      </p>
    </div>
  );
};
