import { useState, useRef, useCallback, useEffect } from 'react';
import {
  CallStatus,
  ConversationState,
  HealthReport,
  Language,
  Message,
} from '../types/conversation';
import { startSessionApi, processTurnApi, endSessionApi } from '../services/api';

export function useVoiceCall() {
  const [status, setStatus] = useState<CallStatus>('IDLE');
  const [language, setLanguage] = useState<Language>('en');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [state, setState] = useState<ConversationState | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [report, setReport] = useState<HealthReport | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState<number>(0);

  // Audio & MediaRecorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Helper to play audio (Base64 or Speech Synthesis Fallback)
  const playAudioAndTransition = useCallback(
    async (audioBase64: string | null, textToSpeak: string, nextStatus: CallStatus = 'LISTENING') => {
      setStatus('AI_RESPONDING');

      // Stop any existing playing audio
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      if (audioBase64) {
        try {
          const audio = new Audio(`data:audio/mp3;base64,${audioBase64}`);
          currentAudioRef.current = audio;

          audio.onended = () => {
            currentAudioRef.current = null;
            setStatus((prev) => (prev === 'ENDED' ? 'ENDED' : nextStatus));
          };

          audio.onerror = () => {
            console.warn('Audio playback error, falling back to Web Speech Synthesis');
            fallbackWebSpeech(textToSpeak, nextStatus);
          };

          await audio.play();
          return;
        } catch (err) {
          console.warn('Failed playing base64 audio, using speech synthesis fallback', err);
        }
      }

      // Browser Web Speech Fallback
      fallbackWebSpeech(textToSpeak, nextStatus);
    },
    []
  );

  const fallbackWebSpeech = (text: string, nextStatus: CallStatus) => {
    if (!('speechSynthesis' in window)) {
      setStatus(nextStatus);
      return;
    }

    // Cancel any ongoing speech first
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    utterance.rate = 0.95;

    // Dynamically locate best matching voice for Hindi or English
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const matchedVoice = voices.find(
        (v) =>
          (language === 'hi' && (v.lang.startsWith('hi') || v.name.toLowerCase().includes('hindi'))) ||
          (language === 'en' && v.lang.startsWith('en'))
      );
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
    }

    let hasEnded = false;
    const finish = () => {
      if (!hasEnded) {
        hasEnded = true;
        setStatus((prev) => (prev === 'ENDED' ? 'ENDED' : nextStatus));
      }
    };

    utterance.onend = finish;
    utterance.onerror = (err) => {
      console.warn('Speech synthesis error', err);
      finish();
    };

    // Safety timeout in case browser speech synth stalls
    const estimatedDurationMs = Math.max(3000, text.length * 90);
    setTimeout(finish, estimatedDurationMs);

    try {
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error('SpeechSynthesis.speak failed', e);
      finish();
    }
  };

  // Start Call
  const startCall = useCallback(async (selectedLang: Language = language) => {
    try {
      setErrorMessage(null);
      setReport(null);
      setStatus('PROCESSING');

      const data = await startSessionApi(selectedLang);
      setSessionId(data.sessionId);
      setState(data.state);
      setMessages(data.state.messages);

      const greetingMsg = data.state.messages[0]?.text || 'Hello! I am your AI health assistant.';
      await playAudioAndTransition(data.audioBase64, greetingMsg, 'LISTENING');
    } catch (err: any) {
      console.error('Failed to start call', err);
      setErrorMessage(err.message || 'Failed to start call. Please check your connection.');
      setStatus('ERROR');
    }
  }, [language, playAudioAndTransition]);

  // Visualizer loop for active microphone audio levels
  const startAudioVisualizer = (stream: MediaStream) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);

      analyser.fftSize = 64;
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateLevel = () => {
        analyser.getByteFrequencyData(dataArray);
        const sum = dataArray.reduce((acc, val) => acc + val, 0);
        const avg = sum / dataArray.length;
        setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      };

      updateLevel();
    } catch (err) {
      console.warn('Audio visualizer initialization failed', err);
    }
  };

  const stopAudioVisualizer = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  };

  // Start Mic Recording
  const startSpeaking = useCallback(async () => {
    if (!sessionId) return;
    setErrorMessage(null);

    // Cancel active playback if user interrupts
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(100);
      setIsRecording(true);
      setStatus('LISTENING');
      startAudioVisualizer(stream);
    } catch (err: any) {
      console.error('Microphone access failed', err);
      setErrorMessage('Microphone access denied or unequipped. Please enable microphone permissions.');
      setStatus('ERROR');
    }
  }, [sessionId]);

  // Stop Mic Recording & Send Audio Turn
  const stopSpeaking = useCallback(async () => {
    if (!mediaRecorderRef.current || !sessionId) return;

    setIsRecording(false);
    setStatus('PROCESSING');
    stopAudioVisualizer();

    const mediaRecorder = mediaRecorderRef.current;

    return new Promise<void>((resolve) => {
      mediaRecorder.onstop = async () => {
        try {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          // Stop media stream tracks
          mediaRecorder.stream.getTracks().forEach((track) => track.stop());

          const res = await processTurnApi(sessionId, audioBlob);

          setState(res.state);
          setMessages(res.state.messages);

          if (res.state.status === 'ENDED' || !res.state) {
            await playAudioAndTransition(res.audioBase64, res.assistantResponse, 'ENDED');
          } else {
            await playAudioAndTransition(res.audioBase64, res.assistantResponse, 'LISTENING');
          }
        } catch (err: any) {
          console.error('Error sending audio turn', err);
          setErrorMessage(err.message || 'Error processing response. Please try speaking again.');
          setStatus('LISTENING');
        } finally {
          resolve();
        }
      };

      mediaRecorder.stop();
    });
  }, [sessionId, playAudioAndTransition]);

  // Text Fallback Input (for testing or mute users)
  const sendTextInput = useCallback(
    async (text: string) => {
      if (!sessionId || !text.trim()) return;

      try {
        setErrorMessage(null);
        setStatus('PROCESSING');

        const res = await processTurnApi(sessionId, undefined, text);
        setState(res.state);
        setMessages(res.state.messages);

        await playAudioAndTransition(res.audioBase64, res.assistantResponse, 'LISTENING');
      } catch (err: any) {
        console.error('Error sending text turn', err);
        setErrorMessage(err.message || 'Error processing input.');
        setStatus('LISTENING');
      }
    },
    [sessionId, playAudioAndTransition]
  );

  // End Call & Generate Report
  const endCall = useCallback(async () => {
    if (!sessionId) return;

    try {
      // Stop recording if active
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      }
      setIsRecording(false);
      stopAudioVisualizer();

      // Stop audio playback
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      setStatus('PROCESSING');
      const res = await endSessionApi(sessionId);

      setReport(res.report);
      setStatus('ENDED');
    } catch (err: any) {
      console.error('Failed to end call', err);
      setErrorMessage(err.message || 'Failed to generate report.');
      setStatus('ENDED');
    }
  }, [sessionId]);

  const resetCall = useCallback(() => {
    setStatus('IDLE');
    setSessionId(null);
    setState(null);
    setMessages([]);
    setReport(null);
    setErrorMessage(null);
    setIsRecording(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAudioVisualizer();
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    status,
    language,
    setLanguage,
    sessionId,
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
    clearError: () => setErrorMessage(null),
  };
}
