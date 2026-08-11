import { ConversationState, Language, Message } from '../types/conversation.js';
import { sessionStore } from '../state/sessionStore.js';
import { sttService } from './sttService.js';
import { llmService } from './llmService.js';
import { ttsService } from './ttsService.js';
import { logger } from '../utils/logger.js';

export interface TurnResult {
  sessionId: string;
  userTranscript: string;
  assistantResponse: string;
  audioBuffer: Buffer | null;
  isAudioFallback: boolean;
  state: ConversationState;
  isEmptyInput: boolean;
  isUrgent?: boolean;
}

class ConversationService {
  async startSession(language: Language = 'en'): Promise<{ state: ConversationState; audioBuffer: Buffer | null }> {
    const sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const state = sessionStore.createSession(sessionId, language);

    const greetingText =
      language === 'hi'
        ? 'नमस्ते! मैं आपका AI स्वास्थ्य जांच सहायक हूँ। मैं आपसे आपकी तबीयत के बारे में कुछ बुनियादी सवाल पूछूँगा। यह कोई डॉक्टरी निदान नहीं है। चलिए शुरू करते हैं। क्या मैं आपका नाम जान सकता हूँ?'
        : "Hello! I'm your AI health screening assistant. I'll ask you a few basic questions about how you're feeling. This is not a medical diagnosis. Let's begin. May I know your name?";

    const initialMessage: Message = {
      id: `msg_${Date.now()}_greeting`,
      sender: 'assistant',
      text: greetingText,
      timestamp: new Date().toISOString(),
    };

    const updatedState = sessionStore.addMessage(sessionId, initialMessage)!;
    sessionStore.updateSession(sessionId, {
      status: 'AI_GREETING',
      stage: 'name',
    });

    const { audioBuffer } = await ttsService.synthesize(greetingText, language);

    return {
      state: sessionStore.getSession(sessionId)!,
      audioBuffer,
    };
  }

  async processTurn(
    sessionId: string,
    audioBuffer?: Buffer,
    mimeType?: string,
    rawTextOverride?: string
  ): Promise<TurnResult> {
    const state = sessionStore.getSession(sessionId);

    if (!state) {
      throw new Error(`Session ${sessionId} not found.`);
    }

    sessionStore.updateSession(sessionId, { status: 'PROCESSING' });

    let userTranscript = rawTextOverride?.trim() || '';

    // Step 1: STT if audio buffer provided
    if (!userTranscript && audioBuffer) {
      logger.info(`Processing STT for turn...`, { sessionId, audioSize: audioBuffer.length });
      const sttResult = await sttService.transcribe(audioBuffer, mimeType, state.language);
      userTranscript = sttResult.transcript;
    }

    // Handle silence / empty input
    if (!userTranscript || userTranscript.length === 0) {
      logger.warn(`Empty speech input detected for session`, { sessionId });
      const fallbackResponse =
        state.language === 'hi'
          ? 'मुझे आपकी आवाज सुनाई नहीं दी। कृपया फिर से बोलने का प्रयास करें।'
          : "I didn't hear anything. Could you please try speaking again?";

      const assistantMsg: Message = {
        id: `msg_${Date.now()}_assistant`,
        sender: 'assistant',
        text: fallbackResponse,
        timestamp: new Date().toISOString(),
      };
      const updatedState = sessionStore.addMessage(sessionId, assistantMsg)!;
      sessionStore.updateSession(sessionId, { status: 'LISTENING' });

      const { audioBuffer: ttsAudio } = await ttsService.synthesize(fallbackResponse, state.language);

      return {
        sessionId,
        userTranscript: '',
        assistantResponse: fallbackResponse,
        audioBuffer: ttsAudio,
        isAudioFallback: !ttsAudio,
        state: updatedState,
        isEmptyInput: true,
      };
    }

    // Record user message in history
    const userMsg: Message = {
      id: `msg_${Date.now()}_user`,
      sender: 'user',
      text: userTranscript,
      timestamp: new Date().toISOString(),
    };
    sessionStore.addMessage(sessionId, userMsg);

    // Step 2: Call LLM with state + new user message
    logger.info(`Sending turn to LLM...`, { sessionId, userTranscript });
    const turnResponse = await llmService.generateResponse(state, userTranscript);

    // Record assistant message
    const assistantMsg: Message = {
      id: `msg_${Date.now()}_assistant`,
      sender: 'assistant',
      text: turnResponse.response,
      timestamp: new Date().toISOString(),
    };
    sessionStore.addMessage(sessionId, assistantMsg);

    // Update conversation state stage & collected medical data
    const updatedState = sessionStore.updateSession(sessionId, {
      stage: turnResponse.stage,
      collectedData: turnResponse.collectedData,
      status: turnResponse.shouldContinue ? 'LISTENING' : 'ENDED',
    })!;

    // Step 3: Text-to-Speech
    logger.info(`Synthesizing TTS audio for LLM response...`, { sessionId });
    const { audioBuffer: ttsAudio, isFallback } = await ttsService.synthesize(turnResponse.response, state.language);

    return {
      sessionId,
      userTranscript,
      assistantResponse: turnResponse.response,
      audioBuffer: ttsAudio,
      isAudioFallback: isFallback,
      state: updatedState,
      isEmptyInput: false,
      isUrgent: turnResponse.isUrgent,
    };
  }
}

export const conversationService = new ConversationService();
