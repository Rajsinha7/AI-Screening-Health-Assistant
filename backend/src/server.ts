import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { sessionRouter } from './routes/sessionRoutes.js';
import { errorHandler } from './utils/errorHandler.js';
import { logger } from './utils/logger.js';

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Middleware
app.use(cors({ origin: [FRONTEND_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Routes
app.get('/', (_req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>AI Health Screening API</title>
        <style>
          body { font-family: system-ui, sans-serif; background: #0b1329; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
          .card { background: #1e293b; padding: 2rem; border-radius: 1rem; border: 1px solid #334155; max-width: 480px; }
          a { color: #14b8a6; font-weight: bold; text-decoration: none; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <div class="card">
          <h2>🩺 AI Health Screening Backend API</h2>
          <p>The Express backend service is running smoothly.</p>
          <p>Please open the frontend application interface at:<br/><br/>
            <a href="${FRONTEND_URL}">${FRONTEND_URL}</a>
          </p>
        </div>
      </body>
    </html>
  `);
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    service: 'AI Health Screening Backend',
    groqConfigured: !!process.env.GROQ_API_KEY,
    openaiConfigured: !!process.env.OPENAI_API_KEY,
  });
});

app.use('/api/session', sessionRouter);

// Centralized error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  logger.info(`================================================`);
  logger.info(` AI Health Screening Backend listening on port ${PORT}`);
  logger.info(` Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(` STT Provider: ${process.env.GROQ_API_KEY ? 'Groq Whisper' : process.env.OPENAI_API_KEY ? 'OpenAI Whisper' : 'Mock'}`);
  logger.info(` LLM Provider: ${process.env.GROQ_API_KEY ? 'Groq Llama-3.3' : process.env.OPENAI_API_KEY ? 'OpenAI GPT-4o-mini' : 'Mock'}`);
  logger.info(`================================================`);
});
