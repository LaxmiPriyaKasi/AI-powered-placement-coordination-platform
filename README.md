# AI-Powered Placement Coordination Platform

AI-powered placement coordination platform for proactive job market research, trigger-event intelligence, and student-job matching.

This project was built as part of the AI Product Building Capstone under the BITSoM Product Management with Generative & Agentic AI Certification Program.

## Overview

Traditional placement coordination is reactive. This platform is designed to help placement teams work proactively by combining market research, hiring-signal monitoring, and intelligent candidate matching in a single workflow.

The product is organized around three AI agents:

- **Agent 1: Job Market Research** - analyzes institute program data and generates market intelligence reports.
- **Agent 2: Trigger Events & Market Intelligence** - tracks funding, expansion, and hiring signals to surface early outreach opportunities.
- **Agent 3: Student-Job Matching** - processes resumes and job descriptions to rank the best-fit candidates.

## Key Capabilities

- Upload institute program data in CSV or Excel format
- Generate AI-assisted market research reports with skills gap analysis and salary benchmarks
- Monitor trigger events that indicate future hiring demand
- Extract and rank resume data for bulk student-job matching
- Support outreach and shortlist workflows for placement coordinators
- Store and reuse report history and matching outcomes


## References

- [Final Product Demo Video](https://drive.google.com/file/d/1jDLYbX3VyBNSgBUiG-9y2sejhbWbsWLy/view?usp=sharing)
- [BITSoM Final PPT](https://canva.link/hw1aa2qw5adnret)

## Architecture

- **Frontend**: React 18 + Vite + TailwindCSS + React Router
- **Backend**: Node.js + Express
- **Python Microservice**: Flask + ChromaDB + PyPDF2
- **AI APIs**: OpenAI, Claude (Anthropic), Tavily

## Setup Instructions

### 1. Environment Variables

Copy `.env.example` to `.env` and add your API keys:

```bash
cp .env.example .env
```

Add your keys:
- `OPENAI_API_KEY` - From OpenAI platform
- `CLAUDE_API_KEY` - From Anthropic console
- `TAVILY_API_KEY` - From Tavily API

### 2. Frontend Setup

```bash
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

### 3. Backend Setup

```bash
cd backend
npm install
npm run dev
```

Backend runs on `http://localhost:3000`

### 4. Python Microservice Setup

```bash
cd python-service
pip install -r requirements.txt
python app.py
```

Python service runs on `http://localhost:5000`

## Features

### Agent 1: Job Market Research
- Upload institute program data (CSV/Excel)
- AI-powered market intelligence reports
- Skills gap analysis, salary benchmarks, and hiring trends

### Agent 2: Trigger Events Intelligence
- Monitor funding, expansions, launches, and strategic moves
- Hiring probability assessment and event categorization
- Automated outreach email generation

### Agent 3: Student-Job Matching
- Bulk resume processing (up to 50 PDFs)
- Vector-based semantic matching using ChromaDB
- AI-powered candidate ranking with match analysis

## User Flow

1. A placement coordinator uploads institute program data, resumes, or job descriptions depending on the selected workflow.
2. The relevant AI agent processes the data and extracts structured insights.
3. Results are displayed in report, card, table, or tabbed views for review and action.
4. Coordinators can export, shortlist, or use the insights for outreach and curriculum planning.

## API Endpoints

**Backend (Port 3000)**
- `POST /api/job-market/upload` - Generate market report
- `POST /api/trigger-events/analyze` - Analyze trigger events
- `POST /api/student-matching/upload-resumes` - Process resumes
- `POST /api/student-matching/match` - Match candidates to JD

**Python Service (Port 5000)**
- `POST /parse-resumes` - Parse PDF resumes
- `POST /match-candidates` - Vector search & ranking

## Project Structure

```
.
├── src/                    # Frontend React app
├── backend/                # Node.js Express API
│   ├── src/
│   │   ├── routes/        # API endpoints
│   │   ├── services/      # Business logic
│   │   ├── middleware/    # File uploads, auth
│   │   └── config/        # Configuration
├── python-service/         # Flask microservice
│   ├── app.py            # Main Flask app
│   └── uploads/          # Temporary file storage
└── .env                   # Environment variables
```

## Product Context

This repository represents the implementation output of the BITSoM AI Product Building Capstone. The design and workflows are aligned to a placement coordinator's needs rather than a student-facing experience, with emphasis on clarity, speed, and actionable intelligence.

## Development

Run all services concurrently:

```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
cd backend && npm run dev

# Terminal 3 - Python Service
cd python-service && python app.py
```

## License

MIT
