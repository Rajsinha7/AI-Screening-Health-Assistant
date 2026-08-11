import {
  StartSessionResponse,
  ProcessTurnResponse,
  EndSessionResponse,
  Language,
} from '../types/conversation';

const API_BASE = '/api';

export async function startSessionApi(language: Language = 'en'): Promise<StartSessionResponse> {
  const response = await fetch(`${API_BASE}/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to start health screening session.');
  }

  return response.json();
}

export async function processTurnApi(
  sessionId: string,
  audioBlob?: Blob,
  textOverride?: string
): Promise<ProcessTurnResponse> {
  const formData = new FormData();

  if (audioBlob) {
    formData.append('audio', audioBlob, 'turn_recording.webm');
  }
  if (textOverride) {
    formData.append('text', textOverride);
  }

  const response = await fetch(`${API_BASE}/session/${sessionId}/turn`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to process voice turn.');
  }

  return response.json();
}

export async function endSessionApi(sessionId: string): Promise<EndSessionResponse> {
  const response = await fetch(`${API_BASE}/session/${sessionId}/end`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to end session and generate health report.');
  }

  return response.json();
}
