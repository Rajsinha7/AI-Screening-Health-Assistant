# AI Health Screening Voice Agent

## Overview

The **AI Health Screening Voice Agent** is a full-stack, production-quality conversational AI application designed to conduct live, preliminary healthcare intake interviews. A user interacts with an AI healthcare intake assistant via a turn-based voice interface, answers structured health screening questions (patient name, primary concern, symptom duration, severity, related symptoms), and ends the call to generate a structured, non-diagnostic clinical health intake report.

---

## Architecture

```
                      +------------------------------------------+
                      |               USER BROWSER               |
                      |  (React + Vite + MediaRecorder + WebAudio)|
                      +--------------------+---------------------+
                                           |
                                           | 1. POST /api/session (Start Session)
                                           | 2. POST /api/session/:id/turn (Audio Blob / WebM)
                                           | 3. POST /api/session/:id/end (Generate Report)
                                           v
                      +------------------------------------------+
                      |         NODE.JS + EXPRESS API            |
                      |          (TypeScript Backend)            |
                      +--------------------+---------------------+
                                           |
            +------------------------------+------------------------------+
            |                              |                              |
            v                              v                              v
  +-------------------+          +-------------------+          +-------------------+
  |    STT Service    |          |    LLM Service    |          |    TTS Service    |
  |  (Groq Whisper /  |          | (Groq Llama-3.3 / |          |   (OpenAI TTS /   |
  |  OpenAI Whisper)  |          |  OpenAI GPT-4o)   |          |    Web Speech)    |
  +---------+---------+          +---------+---------+          +---------+---------+
            |                              |                              |
            | Transcribed Speech Text      | Validated JSON Intake Turn   | Generated Audio Buffer
            +------------------------------+------------------------------+
                                           |
                                           v
                      +------------------------------------------+
                      |         SESSION STATE MANAGER            |
                      |     (In-Memory Store Map<id, State>)     |
                      +--------------------+---------------------+
                                           |
                                           | Structured Health Report JSON + Audio
                                           v
                      +------------------------------------------+
                      |       CLINICAL REPORT CARD UI            |
                      |  (Patient Summary, Severity, Missing Info)|
                      +------------------------------------------+
```

---

## Features

- **Live Voice Interaction**: MediaRecorder-based turn audio capture with STT transcription, LLM intake analysis, and TTS audio playback.
- **Adaptive Multi-Turn State**: Remembers user name, primary concern, symptoms, duration, severity, and previous questions; adapts questions without repeating already answered details.
- **Single-Turn Information Extraction**: If a user states multiple items at once (e.g. *"I've had stomach pain and fever for 3 days"*), the agent extracts all items simultaneously without asking redundant follow-ups.
- **Bilingual Intake Support**: Native support for **English** and **Hindi** (`hi-IN`) intake conversations.
- **Clinical Intake Summary Report**: Generates a non-diagnostic structured report detailing patient name, primary concern, symptoms list, duration, severity rating, missing information, and medical disclaimers.
- **Graceful Failure Handling**: Resilient to silent audio, background noise, STT timeouts, LLM format anomalies, TTS failures (fallback to Web Speech API), and early call termination.
- **Provider Abstraction Layer**: Clean modular interfaces (`ISTTProvider`, `ILLMProvider`, `ITTSProvider`) allowing instant switching between Groq, OpenAI, Deepgram, ElevenLabs, AssemblyAI, or local models.

---

## Tech Stack

### Frontend
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + Custom Animations & Visualizer Waveforms
- **Icons**: Lucide React
- **Audio Processing**: MediaRecorder API, Web Audio API (AnalyserNode level visualizer), SpeechSynthesis API fallback

### Backend
- **Runtime**: Node.js + Express + TypeScript (`tsx`)
- **API Formats**: RESTful multipart/form-data & JSON
- **Validation**: Zod (strict validation for conversation turns and clinical reports)
- **State Management**: Thread-safe In-Memory `SessionStore`
- **File Handling**: Multer (in-memory audio buffer processing)

---

## Setup & Installation

### Prerequisites
- Node.js (v18.x or v20.x+)
- npm (v9.x+)

### Quick Start

1. **Clone Repository**:
   ```bash
   git clone <repo-url>
   cd task
   ```

2. **Install Dependencies**:
   ```bash
   npm run install:all
   ```
   *Or install individually:*
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file inside `backend/`:
   ```bash
   cp backend/.env.example backend/.env
   ```
   *Edit `backend/.env` to configure your API keys (e.g., `GROQ_API_KEY` or `OPENAI_API_KEY`).*

4. **Run Development Servers Concurrently**:
   From the root folder:
   ```bash
   npm run dev
   ```
   - Backend Express API runs on: `http://localhost:3000`
   - Frontend Vite App runs on: `http://localhost:5173`

---

## Environment Variables Documentation

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | Port for Express backend server |
| `FRONTEND_URL` | No | `http://localhost:5173` | Allowed CORS origin |
| `GROQ_API_KEY` | Recommended | Provided key | Primary Groq API key for Whisper STT and Llama-3.3 LLM |
| `OPENAI_API_KEY` | Optional | - | OpenAI API key for GPT models & OpenAI TTS synthesis |
| `STT_MODEL` | No | `whisper-large-v3` | STT model identifier |
| `LLM_MODEL` | No | `llama-3.3-70b-versatile` | LLM model identifier |
| `TTS_MODEL` | No | `tts-1` | OpenAI TTS model identifier |

---

## API Documentation

### 1. `GET /api/health`
Checks backend service health and API key status.

### 2. `POST /api/session`
Initializes a new intake session.
- **Request Body**: `{ "language": "en" | "hi" }`
- **Response**:
  ```json
  {
    "success": true,
    "sessionId": "sess_1739268800_abc12",
    "state": { ... },
    "audioBase64": "..."
  }
  ```

### 3. `POST /api/session/:sessionId/turn`
Processes a user voice or text turn.
- **Headers**: `multipart/form-data`
- **Body Fields**: `audio` (file blob, optional), `text` (string, optional)
- **Response**:
  ```json
  {
    "success": true,
    "sessionId": "sess_...",
    "userTranscript": "My name is Rahul.",
    "assistantResponse": "Thanks Rahul. What is the main health concern you're experiencing?",
    "audioBase64": "...",
    "isAudioFallback": false,
    "isEmptyInput": false,
    "state": { ... }
  }
  ```

### 4. `POST /api/session/:sessionId/end`
Ends the call session and generates a structured clinical intake report.
- **Response**:
  ```json
  {
    "success": true,
    "sessionId": "sess_...",
    "report": {
      "patientName": "Rahul",
      "mainConcern": "Stomach pain",
      "keySymptoms": ["Stomach pain"],
      "duration": "3 days",
      "severity": "6/10",
      "relatedSymptoms": [],
      "followUpRecommended": true,
      "followUpNotes": "...",
      "informationCollected": ["Patient Name", "Primary Concern", "Duration", "Severity"],
      "missingInformation": ["Medical History / Medications"],
      "disclaimer": "..."
    }
  }
  ```

### 5. `GET /api/session/:sessionId`
Retrieves current session state and turn transcript history.

---

## AI Pipeline Architecture

The application executes a clean 4-tier pipeline per conversation turn:

1. **Speech-to-Text (STT)**: Audio recorded in `.webm` format via browser `MediaRecorder` is uploaded to the Express server, which invokes `GroqSTTProvider` (`whisper-large-v3`). Silent or empty turns are detected immediately.
2. **State Manager**: In-memory `SessionStore` merges incoming user utterances, stage transitions (`greeting` -> `name` -> `main_concern` -> `duration` -> `severity` -> `related_symptoms`), and extracted clinical attributes.
3. **LLM Engine**: System prompt enforces concise, spoken-dialogue phrasing and requires strict JSON schema execution validated by Zod (`TurnResponseSchema`).
4. **Text-to-Speech (TTS)**: Response text is converted to audio via `OpenAITTSProvider` or seamlessly delegated to client-side `window.speechSynthesis` if TTS API is unavailable.

---

## Conversation State Management

The session state object structure:

```typescript
interface ConversationState {
  sessionId: string;
  language: 'en' | 'hi';
  stage: 'greeting' | 'name' | 'main_concern' | 'duration' | 'severity' | 'related_symptoms' | 'follow_up' | 'completed';
  collectedData: {
    name?: string;
    mainConcern?: string;
    symptoms?: string[];
    duration?: string;
    severity?: string;
    relatedSymptoms?: string[];
    additionalInformation?: string[];
  };
  messages: Message[];
  questionsAsked: string[];
  lastUserMessage?: string;
  lastAssistantMessage?: string;
}
```

State is maintained continuously across turns and never resets until a new session is explicitly started.

---

## Failure & Edge-Case Handling

- **Silence / Empty Audio**: Detected at STT layer; AI responds gracefully with *"I didn't hear anything. Could you please try speaking again?"* without advancing the conversation stage or crashing.
- **Unclear Speech**: STT returns empty or low-confidence string; LLM gently asks for clarification.
- **LLM Invalid JSON**: Validated via Zod; on schema mismatch, a single correction fallback prompt executes; if it persists, safe fallback intake responses are supplied.
- **TTS Failure / Missing API Key**: Backend signals `isAudioFallback: true`; frontend automatically falls back to native Web Speech API synthesis (`window.speechSynthesis`), rendering full spoken audio with zero UI breakage.
- **Early Call Termination**: If the user clicks "End Call" after 1 turn, `reportService` compiles whatever information was gathered and explicitly lists uncollected fields in `missingInformation`.

---

## Design Decisions

### Why Turn-Based Audio Over WebRTC Full-Duplex?
Turn-based audio (`MediaRecorder` -> REST / HTTP turn upload -> Audio Playback) was chosen intentionally over full-duplex WebRTC to deliver:
1. **Rock-Solid Audio Reliability**: Eliminates complex WebRTC SDP negotiation failures and packet-loss glitches across diverse browser environments.
2. **Precise State Validation**: Guarantees that STT transcripts and LLM JSON outputs are fully validated by Zod before the AI speaks its response.
3. **Low Complexity Deployment**: Easily scalable on standard Node.js server infrastructure without requiring custom TURN/STUN media servers.

---

## Manual Test Cases

| Test ID | Scenario | Expected Behavior |
|---|---|---|
| **Test 1** | Normal English Flow | AI asks name, concern, duration, severity, related symptoms -> Report populated cleanly. |
| **Test 2** | Hindi Flow | Select Hindi -> AI greets in Devanagari Hindi -> User speaks Hindi -> Full Hindi turn intake. |
| **Test 3** | Multi-Symptom Response | User states *"I have stomach pain and fever for 3 days"* -> LLM extracts name/concern/duration together, skipping redundant questions. |
| **Test 4** | "I Don't Know" Response | User answers *"I don't know severity"* -> AI accepts gracefully and moves to related symptoms. |
| **Test 5** | Silence / Empty Turn | User speaks nothing -> AI responds *"I didn't hear anything. Please try again."* |
| **Test 6** | Short / Early End Call | User gives name ("Rahul") and clicks END CALL -> Report lists Patient: Rahul, Primary concern: Not provided, Missing info array populated. |
| **Test 7** | Urgent Symptoms | User says *"I have severe sudden chest pain and arm numbness"* -> AI flags `isUrgent: true` and directs user to emergency care. |
| **Test 8** | TTS Fallback | With no OpenAI TTS key, application automatically speaks response using browser Web Speech synthesis. |
| **Test 9** | Manual Text Fallback | User types response in text input box -> Turn processes identically to voice. |
| **Test 10** | Print / Export Report | Completed report card renders formatted layout ready for printing or exporting. |

---

## Tradeoffs & Future Improvements

### Tradeoffs
- **In-Memory Session Store**: Built with an in-memory `Map` for assessment simplicity. In production, Redis or PostgreSQL with Prisma would be integrated.
- **Turn Latency**: MediaRecorder turn submission takes ~1.2s - 2.0s per turn.

### Future Improvements
1. **Full-Duplex WebRTC / Streaming STT**: Implement Deepgram WebSocket STT streaming and ElevenLabs WebSocket TTS for sub-500ms voice latency.
2. **Barge-In Capabilities**: Allow user speech to instantly interrupt active AI audio playback.
3. **Database & Auth Integration**: PostgreSQL + Prisma state storage with HIPAA-compliant audit logging and user authentication.
