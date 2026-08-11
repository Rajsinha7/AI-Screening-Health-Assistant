import axios from 'axios';
import { logger } from '../utils/logger.js';

export interface ITTSProvider {
  synthesize(text: string, voice?: string): Promise<Buffer | null>;
}

export class OpenAITTSProvider implements ITTSProvider {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = 'tts-1') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async synthesize(text: string, voice: string = 'alloy'): Promise<Buffer | null> {
    try {
      logger.info(`Sending TTS request to OpenAI TTS...`, { model: this.model, voice, textLength: text.length });

      const response = await axios.post(
        'https://api.openai.com/v1/audio/speech',
        {
          model: this.model,
          input: text,
          voice: voice,
          response_format: 'mp3',
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          responseType: 'arraybuffer',
          timeout: 15000,
        }
      );

      return Buffer.from(response.data);
    } catch (err: any) {
      logger.warn(`OpenAI TTS synthesis failed`, { error: err.message });
      return null;
    }
  }
}

export class FreeTTSProvider implements ITTSProvider {
  async synthesize(text: string, language: string = 'hi'): Promise<Buffer | null> {
    try {
      const cleanText = text.replace(/[#*`]/g, '').trim();
      if (!cleanText) return null;

      const langCode = language === 'hi' ? 'hi' : 'en';
      logger.info(`Synthesizing audio via FreeTTSProvider...`, { language: langCode, length: cleanText.length });

      // Split text into chunks <= 150 chars for reliable TTS generation
      const chunks: string[] = [];
      const sentences = cleanText.split(/(?<=[.!?।])\s+/);
      let currentChunk = '';

      for (const sentence of sentences) {
        if ((currentChunk + sentence).length <= 150) {
          currentChunk += (currentChunk ? ' ' : '') + sentence;
        } else {
          if (currentChunk.trim()) chunks.push(currentChunk.trim());
          currentChunk = sentence;
        }
      }
      if (currentChunk.trim()) chunks.push(currentChunk.trim());

      const bufferChunks: Buffer[] = [];
      for (const chunk of chunks) {
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${langCode}&client=tw-ob`;
        const res = await axios.get(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
          responseType: 'arraybuffer',
          timeout: 10000,
        });
        bufferChunks.push(Buffer.from(res.data));
      }

      const fullBuffer = Buffer.concat(bufferChunks);
      logger.info(`FreeTTS audio synthesis complete`, { byteLength: fullBuffer.length });
      return fullBuffer;
    } catch (err: any) {
      logger.warn(`FreeTTSProvider synthesis failed`, { error: err.message });
      return null;
    }
  }
}

export class MockTTSProvider implements ITTSProvider {
  async synthesize(_text: string): Promise<Buffer | null> {
    logger.warn(`TTS fallback: returning null for client-side web speech fallback`);
    return null;
  }
}

class TTSService {
  private primaryProvider: ITTSProvider | null = null;
  private fallbackProvider: FreeTTSProvider = new FreeTTSProvider();

  private getPrimaryProvider(): ITTSProvider | null {
    if (!this.primaryProvider) {
      const openaiKey = process.env.OPENAI_API_KEY;
      const ttsModel = process.env.TTS_MODEL || 'tts-1';

      if (openaiKey) {
        this.primaryProvider = new OpenAITTSProvider(openaiKey, ttsModel);
        logger.info(`TTS Service initialized with OpenAI TTS (${ttsModel})`);
      }
    }
    return this.primaryProvider;
  }

  async synthesize(text: string, language: string = 'en'): Promise<{ audioBuffer: Buffer | null; isFallback: boolean }> {
    if (!text || text.trim().length === 0) {
      return { audioBuffer: null, isFallback: true };
    }

    try {
      const primary = this.getPrimaryProvider();
      if (primary) {
        const buffer = await primary.synthesize(text);
        if (buffer) {
          return { audioBuffer: buffer, isFallback: false };
        }
      }

      // High-quality Free TTS Provider for Hindi & English audio synthesis
      const freeBuffer = await this.fallbackProvider.synthesize(text, language);
      if (freeBuffer) {
        return { audioBuffer: freeBuffer, isFallback: false };
      }
    } catch (err: any) {
      logger.error(`TTS Service error`, { error: err.message });
    }

    return { audioBuffer: null, isFallback: true };
  }
}

export const ttsService = new TTSService();
