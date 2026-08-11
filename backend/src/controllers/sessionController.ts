import { Request, Response, NextFunction } from 'express';
import { conversationService } from '../services/conversationService.js';
import { reportService } from '../services/reportService.js';
import { sessionStore } from '../state/sessionStore.js';
import { logger } from '../utils/logger.js';

export class SessionController {
  async startSession(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const language = (req.body?.language === 'hi' ? 'hi' : 'en') as 'en' | 'hi';
      const { state, audioBuffer } = await conversationService.startSession(language);

      res.status(201).json({
        success: true,
        sessionId: state.sessionId,
        state,
        audioBase64: audioBuffer ? audioBuffer.toString('base64') : null,
      });
    } catch (err) {
      next(err);
    }
  }

  async processTurn(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const sessionId = req.params.sessionId as string;
      const file = req.file;
      const rawText = req.body?.text;

      logger.info(`Turn request received for session ${sessionId}`, {
        hasFile: !!file,
        fileSize: file?.size,
        mimeType: file?.mimetype,
        hasRawText: !!rawText,
      });

      const audioBuffer = file ? file.buffer : undefined;
      const mimeType = file ? file.mimetype : undefined;

      const result = await conversationService.processTurn(
        sessionId,
        audioBuffer,
        mimeType,
        rawText
      );

      res.status(200).json({
        success: true,
        sessionId: result.sessionId,
        userTranscript: result.userTranscript,
        assistantResponse: result.assistantResponse,
        audioBase64: result.audioBuffer ? result.audioBuffer.toString('base64') : null,
        isAudioFallback: result.isAudioFallback,
        isEmptyInput: result.isEmptyInput,
        isUrgent: result.isUrgent,
        state: result.state,
      });
    } catch (err) {
      next(err);
    }
  }

  async endSession(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const sessionId = req.params.sessionId as string;
      logger.info(`Ending session and generating health report`, { sessionId });

      const report = await reportService.generateReport(sessionId);

      res.status(200).json({
        success: true,
        sessionId,
        report,
      });
    } catch (err) {
      next(err);
    }
  }

  async getSession(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const sessionId = req.params.sessionId as string;
      const state = sessionStore.getSession(sessionId);

      if (!state) {
        res.status(404).json({ success: false, message: 'Session not found' });
        return;
      }

      res.status(200).json({ success: true, state });
    } catch (err) {
      next(err);
    }
  }

  async getReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const sessionId = req.params.sessionId as string;
      let report = sessionStore.getReport(sessionId);

      if (!report) {
        report = await reportService.generateReport(sessionId);
      }

      res.status(200).json({ success: true, report });
    } catch (err) {
      next(err);
    }
  }
}

export const sessionController = new SessionController();
