import axios from 'axios';
import { ConversationState, TurnResponse } from '../types/conversation.js';
import { TurnResponseSchema } from '../schemas/conversationSchema.js';
import { getSystemPrompt } from '../prompts/screeningPrompt.js';
import { logger } from '../utils/logger.js';

export interface ILLMProvider {
  generateResponse(state: ConversationState, userSpeechText: string): Promise<TurnResponse>;
}

export class OpenAICompatibleLLMProvider implements ILLMProvider {
  private apiKey: string;
  private baseURL: string;
  private model: string;

  constructor(apiKey: string, baseURL: string, model: string) {
    this.apiKey = apiKey;
    this.baseURL = baseURL;
    this.model = model;
  }

  async generateResponse(state: ConversationState, userSpeechText: string): Promise<TurnResponse> {
    const systemPrompt = getSystemPrompt(state);

    const messages = [
      { role: 'system', content: systemPrompt },
      ...state.messages.map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      })),
      { role: 'user', content: userSpeechText },
    ];

    logger.info(`Sending request to LLM...`, { model: this.model, messageCount: messages.length });

    let rawText = '';
    try {
      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: this.model,
          messages,
          temperature: 0.3,
          response_format: { type: 'json_object' },
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 20000,
        }
      );

      rawText = response.data.choices[0]?.message?.content || '';
    } catch (err: any) {
      logger.warn(`Primary LLM request failed or json_object format not supported, retrying without strict json format`, {
        error: err.message,
      });

      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: this.model,
          messages,
          temperature: 0.3,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 20000,
        }
      );
      rawText = response.data.choices[0]?.message?.content || '';
    }

    return this.parseAndValidate(rawText, state);
  }

  private parseAndValidate(rawText: string, state: ConversationState): TurnResponse {
    try {
      // Clean JSON string if enclosed in markdown code blocks
      const cleanJson = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      const validated = TurnResponseSchema.parse(parsed);

      return {
        response: validated.response,
        stage: validated.stage,
        shouldContinue: validated.shouldContinue,
        collectedData: validated.collectedData,
        isUrgent: validated.isUrgent,
        urgentRecommendation: validated.urgentRecommendation,
      };
    } catch (err: any) {
      logger.error(`Failed to parse or validate LLM response`, { error: err.message, rawText });

      // Fallback safe response matching requirements
      return {
        response: state.language === 'hi'
          ? 'मैं आपकी बात पूरी तरह समझ नहीं पाया। क्या आप कृपया इसे दोबारा बता सकते हैं?'
          : "I understand. Could you please clarify that for me so I can capture your details accurately?",
        stage: state.stage,
        shouldContinue: true,
        collectedData: state.collectedData,
      };
    }
  }
}

class LLMService {
  private provider: ILLMProvider | null = null;

  private getProvider(): ILLMProvider {
    if (!this.provider) {
      const groqKey = process.env.GROQ_API_KEY;
      const openaiKey = process.env.OPENAI_API_KEY;
      const llmModel = process.env.LLM_MODEL || 'llama-3.3-70b-versatile';

      if (groqKey) {
        this.provider = new OpenAICompatibleLLMProvider(
          groqKey,
          'https://api.groq.com/openai/v1',
          llmModel
        );
        logger.info(`LLM Service initialized with Groq API (${llmModel})`);
      } else if (openaiKey) {
        this.provider = new OpenAICompatibleLLMProvider(
          openaiKey,
          'https://api.openai.com/v1',
          'gpt-4o-mini'
        );
        logger.info(`LLM Service initialized with OpenAI API (gpt-4o-mini)`);
      } else {
        // Safe fallback mock LLM provider if no API key is provided
        this.provider = {
          generateResponse: async (state, userSpeech) => ({
            response: state.language === 'hi' 
              ? 'धन्यवाद। आपकी स्थिति को रिकॉर्ड कर लिया गया है। क्या कोई अन्य लक्षण है?'
              : `Thank you. I have recorded "${userSpeech}". Could you tell me how long this has been happening?`,
            stage: 'duration',
            shouldContinue: true,
            collectedData: { ...state.collectedData, mainConcern: userSpeech },
          }),
        };
        logger.warn('No LLM API keys configured. Initialized Mock LLM Provider.');
      }
    }
    return this.provider;
  }

  async generateResponse(state: ConversationState, userSpeechText: string): Promise<TurnResponse> {
    return await this.getProvider().generateResponse(state, userSpeechText);
  }
}

export const llmService = new LLMService();
