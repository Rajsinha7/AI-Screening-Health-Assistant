export type Language = 'en' | 'hi';

export type CallStatus =
  | 'IDLE'
  | 'AI_GREETING'
  | 'LISTENING'
  | 'PROCESSING'
  | 'AI_RESPONDING'
  | 'ENDED'
  | 'ERROR';

export type Stage =
  | 'greeting'
  | 'name'
  | 'main_concern'
  | 'duration'
  | 'severity'
  | 'related_symptoms'
  | 'follow_up'
  | 'completed';

export interface Message {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
}

export interface CollectedData {
  name?: string;
  mainConcern?: string;
  symptoms?: string[];
  duration?: string;
  severity?: string;
  relatedSymptoms?: string[];
  additionalInformation?: string[];
}

export interface ConversationState {
  sessionId: string;
  language: Language;
  stage: Stage;
  status: CallStatus;
  collectedData: CollectedData;
  messages: Message[];
  questionsAsked: string[];
  lastUserMessage?: string;
  lastAssistantMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HealthReport {
  sessionId: string;
  patientName: string;
  mainConcern: string;
  keySymptoms: string[];
  duration: string;
  severity: string;
  relatedSymptoms: string[];
  followUpRecommended: boolean;
  followUpNotes: string;
  informationCollected: string[];
  missingInformation: string[];
  disclaimer: string;
  generatedAt: string;
}

export interface StartSessionResponse {
  success: boolean;
  sessionId: string;
  state: ConversationState;
  audioBase64: string | null;
}

export interface ProcessTurnResponse {
  success: boolean;
  sessionId: string;
  userTranscript: string;
  assistantResponse: string;
  audioBase64: string | null;
  isAudioFallback: boolean;
  isEmptyInput: boolean;
  isUrgent?: boolean;
  state: ConversationState;
}

export interface EndSessionResponse {
  success: boolean;
  sessionId: string;
  report: HealthReport;
}
