import React from 'react';
import { VoiceInterface } from '../components/VoiceInterface';
import { CallControls } from '../components/CallControls';
import { ConversationStatus } from '../components/ConversationStatus';
import { HealthReport } from '../components/HealthReport';
import { ErrorMessage } from '../components/ErrorMessage';
import { useVoiceCall } from '../hooks/useVoiceCall';
import { Header } from '../components/Header';
import { Sparkles, ShieldCheck } from 'lucide-react';

export const Home: React.FC = () => {
  const {
    status,
    language,
    setLanguage,
    state,
    messages,
    report,
    errorMessage,
    isRecording,
    audioLevel,
    startCall,
    startSpeaking,
    stopSpeaking,
    sendTextInput,
    endCall,
    resetCall,
    clearError,
  } = useVoiceCall();

  const [activeTab, setActiveTab] = React.useState<'call' | 'report'>('call');

  // Auto-switch to report tab when call ends and report is ready
  React.useEffect(() => {
    if (status === 'ENDED' && report) {
      setActiveTab('report');
    }
  }, [status, report]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        disabled={status !== 'IDLE' && status !== 'ENDED' && status !== 'ERROR'}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        {/* Error notification banner if any */}
        {errorMessage && (
          <ErrorMessage
            message={errorMessage}
            onDismiss={clearError}
            onRetry={status === 'ERROR' ? () => startCall(language) : undefined}
          />
        )}

        {/* View Toggle Bar (Shown when report exists or call has started) */}
        {report && (
          <div className="flex items-center justify-center border-b border-slate-800 pb-4">
            <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800">
              <button
                onClick={() => setActiveTab('call')}
                className={`px-5 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'call'
                    ? 'bg-slate-800 text-teal-300 shadow-sm border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                🎙 Live Call Interface
              </button>
              <button
                onClick={() => setActiveTab('report')}
                className={`px-5 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'report'
                    ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                    : 'text-teal-400 hover:text-teal-300'
                }`}
              >
                📄 Health Intake Report & Print
              </button>
            </div>
          </div>
        )}

        {/* Show Report View when activeTab is 'report' and report exists */}
        {activeTab === 'report' && report ? (
          <HealthReport report={report} onStartNew={() => { resetCall(); setActiveTab('call'); }} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Panel: Voice Control Center */}
            <div className="lg:col-span-6 space-y-6">
              <div className="text-center lg:text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300 text-xs font-semibold mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Interactive Turn-Based AI Voice Agent</span>
                </div>
                <h2 className="text-3xl font-extrabold text-white tracking-tight">
                  Voice Health Intake
                </h2>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  Click <strong className="text-slate-200">Start Call</strong> to speak naturally with our assistant about your symptoms, duration, and severity.
                </p>
              </div>

              {/* Central Voice Interface Panel */}
              <VoiceInterface
                status={status}
                audioLevel={audioLevel}
                isRecording={isRecording}
              />

              {/* Controls */}
              <CallControls
                status={status}
                isRecording={isRecording}
                onStartCall={() => startCall(language)}
                onStartSpeaking={startSpeaking}
                onStopSpeaking={stopSpeaking}
                onEndCall={endCall}
                onSendText={sendTextInput}
                onReset={resetCall}
              />
            </div>

            {/* Right Panel: Live Transcript & Extracted Intake Details */}
            <div className="lg:col-span-6 space-y-6">
              <ConversationStatus
                messages={messages}
                state={state}
                status={status}
              />

              {/* Privacy & Safety Note */}
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-xs text-slate-400 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-slate-300">Intake Confidentiality & Safety</h4>
                  <p className="mt-1 leading-relaxed">
                    This screening session collects preliminary symptom intake information. Your voice turn is processed strictly for clinical intake formatting. In an emergency, please dial your local medical emergency service immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        AI Voice Health Screening Assessment &copy; {new Date().getFullYear()} | Node.js + Express + React + Groq Whisper & Llama
      </footer>
    </div>
  );
};
