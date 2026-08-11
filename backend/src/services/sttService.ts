import axios from 'axios';
import FormData from 'form-data';
import { logger } from '../utils/logger.js';

export interface STTResult {
  transcript: string;
  language?: string;
  confidence?: number;
  isEmpty: boolean;
}

export interface ISTTProvider {
  transcribe(audioBuffer: Buffer, mimeType?: string, language?: string): Promise<STTResult>;
}

export class GroqSTTProvider implements ISTTProvider {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = 'whisper-large-v3') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async transcribe(audioBuffer: Buffer, mimeType: string = 'audio/webm', language?: string): Promise<STTResult> {
    try {
      const formData = new FormData();
      const ext = mimeType.includes('mp4') ? 'm4a' : mimeType.includes('wav') ? 'wav' : 'webm';
      formData.append('file', audioBuffer, {
        filename: `speech.${ext}`,
        contentType: mimeType,
      });
      formData.append('model', this.model);
      if (language) {
        formData.append('language', language);
      }

      logger.info(`Sending STT request to Groq API...`, { size: audioBuffer.length, mimeType });

      const response = await axios.post(
        'https://api.groq.com/openai/v1/audio/transcriptions',
        formData,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            ...formData.getHeaders(),
          },
          timeout: 15000,
        }
      );

      const transcript = (response.data.text || '').trim();
      logger.info(`STT transcription complete`, { transcript });

      if (!transcript || transcript.length === 0) {
        return { transcript: '', isEmpty: true };
      }

      return {
        transcript,
        language: response.data.language,
        isEmpty: false,
      };
    } catch (error: any) {
      logger.error(`Groq STT failed`, { error: error.message });
      throw error;
    }
  }
}

export class OpenAISTTProvider implements ISTTProvider {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = 'whisper-1') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async transcribe(audioBuffer: Buffer, mimeType: string = 'audio/webm', language?: string): Promise<STTResult> {
    try {
      const formData = new FormData();
      const ext = mimeType.includes('mp4') ? 'm4a' : mimeType.includes('wav') ? 'wav' : 'webm';
      formData.append('file', audioBuffer, {
        filename: `speech.${ext}`,
        contentType: mimeType,
      });
      formData.append('model', this.model);
      if (language) {
        formData.append('language', language);
      }

      const response = await axios.post(
        'https://api.openai.com/v1/audio/transcriptions',
        formData,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            ...formData.getHeaders(),
          },
          timeout: 15000,
        }
      );

      const transcript = (response.data.text || '').trim();
      if (!transcript || transcript.length === 0) {
        return { transcript: '', isEmpty: true };
      }

      return {
        transcript,
        language: response.data.language,
        isEmpty: false,
      };
    } catch (error: any) {
      logger.error(`OpenAI STT failed`, { error: error.message });
      throw error;
    }
  }
}

// Fallback provider for dev / error handling
export class MockSTTProvider implements ISTTProvider {
  async transcribe(_audioBuffer: Buffer): Promise<STTResult> {
    logger.warn(`Mock STT invoked`);
    return {
      transcript: 'I have been experiencing a mild headache and fever for two days.',
      isEmpty: false,
    };
  }
}

class STTService {
  private provider: ISTTProvider | null = null;

  private getProvider(): ISTTProvider {
    if (!this.provider) {
      const groqKey = process.env.GROQ_API_KEY;
      const openaiKey = process.env.OPENAI_API_KEY;
      const sttModel = process.env.STT_MODEL || 'whisper-large-v3';

      if (groqKey) {
        this.provider = new GroqSTTProvider(groqKey, sttModel);
        logger.info(`STT Service initialized with Groq Provider (${sttModel})`);
      } else if (openaiKey) {
        this.provider = new OpenAISTTProvider(openaiKey, 'whisper-1');
        logger.info(`STT Service initialized with OpenAI Provider (whisper-1)`);
      } else {
        this.provider = new MockSTTProvider();
        logger.warn(`No STT API keys provided. Using Mock STT Provider.`);
      }
    }
    return this.provider;
  }

  async transcribe(audioBuffer: Buffer, mimeType: string = 'audio/webm', language?: string): Promise<STTResult> {
    try {
      if (!audioBuffer || audioBuffer.length < 500) {
        logger.warn(`Audio buffer too small or empty`, { size: audioBuffer?.length });
        return { transcript: '', isEmpty: true };
      }
      return await this.getProvider().transcribe(audioBuffer, mimeType, language);
    } catch (err: any) {
      logger.error(`STT process failed, returning graceful empty transcript`, { error: err.message });
      return { transcript: '', isEmpty: true };
    }
  }
}

export const sttService = new STTService();
