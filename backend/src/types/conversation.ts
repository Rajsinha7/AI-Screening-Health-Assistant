export type Language = 'en' | 'hi';

export type Stage =
  | 'greeting'
  | 'name'
  | 'main_concern'
  | 'duration'
  | 'severity'
  | 'related_symptoms'
  | 'follow_up'
  | 'completed';

export type CallStatus =
  | 'IDLE'
  | 'AI_GREETING'
  | 'LISTENING'
  | 'PROCESSING'
  | 'AI_RESPONDING'
  | 'ENDED'
  | 'ERROR';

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

export interface TurnResponse {
  response: string;
  stage: Stage;
  shouldContinue: boolean;
  collectedData: CollectedData;
  isUrgent?: boolean;
  urgentRecommendation?: string;
}
