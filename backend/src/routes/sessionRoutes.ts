import { Router } from 'express';
import multer from 'multer';
import { sessionController } from '../controllers/sessionController.js';

const upload = multer({
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
  storage: multer.memoryStorage(),
});

export const sessionRouter = Router();

// Create new intake session
sessionRouter.post('/', (req, res, next) => sessionController.startSession(req, res, next));

// Process voice turn with multer audio file upload or text override
sessionRouter.post('/:sessionId/turn', upload.single('audio'), (req, res, next) =>
  sessionController.processTurn(req, res, next)
);

// End session & generate structured report
sessionRouter.post('/:sessionId/end', (req, res, next) => sessionController.endSession(req, res, next));

// Fetch session status & transcript history
sessionRouter.get('/:sessionId', (req, res, next) => sessionController.getSession(req, res, next));

// Fetch generated health report
sessionRouter.get('/:sessionId/report', (req, res, next) => sessionController.getReport(req, res, next));
