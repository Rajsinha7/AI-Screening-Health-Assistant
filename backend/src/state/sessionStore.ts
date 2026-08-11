import { ConversationState, Language, Message, HealthReport } from '../types/conversation.js';
import { logger } from '../utils/logger.js';

export interface StoredSession {
  state: ConversationState;
  report?: HealthReport;
}

class SessionStore {
  private sessions: Map<string, StoredSession> = new Map();

  createSession(sessionId: string, language: Language = 'en'): ConversationState {
    const initialState: ConversationState = {
      sessionId,
      language,
      stage: 'greeting',
      status: 'IDLE',
      collectedData: {},
      messages: [],
      questionsAsked: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.sessions.set(sessionId, { state: initialState });
    logger.info(`Session created`, { sessionId, language });
    return initialState;
  }

  getSession(sessionId: string): ConversationState | null {
    const stored = this.sessions.get(sessionId);
    return stored ? stored.state : null;
  }

  getStoredSession(sessionId: string): StoredSession | null {
    return this.sessions.get(sessionId) || null;
  }

  updateSession(sessionId: string, updates: Partial<ConversationState>): ConversationState | null {
    const stored = this.sessions.get(sessionId);
    if (!stored) {
      logger.warn(`Attempted to update non-existent session`, { sessionId });
      return null;
    }

    const updatedState: ConversationState = {
      ...stored.state,
      ...updates,
      collectedData: {
        ...stored.state.collectedData,
        ...(updates.collectedData || {}),
        symptoms: Array.from(
          new Set([
            ...(stored.state.collectedData.symptoms || []),
            ...(updates.collectedData?.symptoms || []),
          ])
        ),
        relatedSymptoms: Array.from(
          new Set([
            ...(stored.state.collectedData.relatedSymptoms || []),
            ...(updates.collectedData?.relatedSymptoms || []),
          ])
        ),
        additionalInformation: Array.from(
          new Set([
            ...(stored.state.collectedData.additionalInformation || []),
            ...(updates.collectedData?.additionalInformation || []),
          ])
        ),
      },
      updatedAt: new Date().toISOString(),
    };

    this.sessions.set(sessionId, { ...stored, state: updatedState });
    return updatedState;
  }

  addMessage(sessionId: string, message: Message): ConversationState | null {
    const stored = this.sessions.get(sessionId);
    if (!stored) return null;

    const messages = [...stored.state.messages, message];
    const updates: Partial<ConversationState> = { messages };

    if (message.sender === 'assistant') {
      updates.lastAssistantMessage = message.text;
      updates.questionsAsked = [...stored.state.questionsAsked, message.text];
    } else if (message.sender === 'user') {
      updates.lastUserMessage = message.text;
    }

    return this.updateSession(sessionId, updates);
  }

  setReport(sessionId: string, report: HealthReport): void {
    const stored = this.sessions.get(sessionId);
    if (stored) {
      stored.report = report;
      stored.state.status = 'ENDED';
      stored.state.stage = 'completed';
      this.sessions.set(sessionId, stored);
      logger.info(`Health report stored for session`, { sessionId });
    }
  }

  getReport(sessionId: string): HealthReport | null {
    const stored = this.sessions.get(sessionId);
    return stored?.report || null;
  }

  deleteSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }
}

export const sessionStore = new SessionStore();
