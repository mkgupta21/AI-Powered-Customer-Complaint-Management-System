# AI-Powered Customer Complaint Management System

![Project Demo](demo.webp)

This is the assignment submission for the **AIVOA.AI AI Product Engineer (Fresher)** role.

## Features Implemented
- **Full Stack Integration**: React + Redux frontend, FastAPI backend (defaults to SQLite for easy local testing, configurable to PostgreSQL).
- **AI Document Extraction**: Uses LangGraph and `gemma2-9b-it` (via Groq) to parse PDFs and raw text emails, mapping them precisely to the complaint schema.
- **Bonus: AI Risk Classification**: Evaluates the extracted complaint data and automatically suggests a severity (Low, Medium, High, Critical) with a justification.
- **AI Chat Assistant**: Chat in real-time with the complaint document context to ask follow-up questions or summarize findings.

## Prerequisites
- [Node.js](https://nodejs.org/) (for the frontend)
- [Python 3.10+](https://www.python.org/) (for the backend)
- A free [Groq API Key](https://console.groq.com/)

## Getting Started

### 1. Backend Setup
Open a terminal in the root directory:
```bash
cd backend
python -m venv venv

# Windows
.\venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt # (Dependencies are already installed if you ran the setup script)

# Set your Groq API Key
# Windows CMD
set GROQ_API_KEY=your_api_key_here
# Windows PowerShell
$env:GROQ_API_KEY="your_api_key_here"
# Mac/Linux
export GROQ_API_KEY="your_api_key_here"

# Start the FastAPI server
uvicorn main:app --reload
```
*The backend runs at http://localhost:8000*

### 2. Frontend Setup
Open a new terminal in the root directory:
```bash
cd frontend-app
npm install
npm run dev
```
*The frontend runs at http://localhost:5173 (or as indicated in the terminal)*

## Demo Workflow
1. Upload a sample pharmaceutical complaint PDF (or paste text into the Assistant).
2. Watch the extraction progress bar.
3. Verify the form fields auto-populate on the left.
4. Check the AI Risk Classification at the bottom of the form.
5. Ask the chat assistant a question (e.g., "What was the batch number?" or "Summarize this complaint").
6. Click "Save Complaint" to persist to the Postgres database.
