from fastapi import FastAPI, UploadFile, File, Form, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from io import BytesIO
from pypdf import PdfReader
from typing import List

import models, schemas, database, ai_agent

# Create db tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="AI Complaint Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For demo purposes
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/complaints/upload", response_model=schemas.ExtractionResponse)
async def upload_complaint(
    file: UploadFile = File(None),
    text: str = Form(None)
):
    if not file and not text:
        raise HTTPException(status_code=400, detail="Must provide either a file or text.")
        
    extracted_text = ""
    if file:
        if file.filename.endswith(".pdf"):
            pdf_bytes = await file.read()
            reader = PdfReader(BytesIO(pdf_bytes))
            for page in reader.pages:
                extracted_text += page.extract_text() + "\n"
        else:
            # Assume text/plain
            content = await file.read()
            extracted_text = content.decode('utf-8', errors='ignore')
    
    if text:
        extracted_text += "\n" + text
        
    extracted_text = extracted_text.strip()
    
    if not extracted_text:
        raise HTTPException(status_code=400, detail="Could not extract text from input.")
        
    try:
        data = ai_agent.process_complaint_workflow(extracted_text)
        return schemas.ExtractionResponse(
            extracted_data=data,
            original_text=extracted_text
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI processing failed: {str(e)}")

@app.post("/api/complaints/chat", response_model=schemas.ChatResponse)
async def chat_with_assistant(request: schemas.ChatRequest):
    try:
        reply = ai_agent.chat_with_complaint(
            question=request.message,
            context=request.context,
            history=request.history
        )
        return schemas.ChatResponse(reply=reply)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")

@app.post("/api/complaints", response_model=schemas.Complaint)
def create_complaint(complaint: schemas.ComplaintCreate, db: Session = Depends(database.get_db)):
    db_complaint = models.Complaint(**complaint.model_dump())
    db.add(db_complaint)
    db.commit()
    db.refresh(db_complaint)
    return db_complaint

@app.get("/api/complaints", response_model=List[schemas.Complaint])
def get_complaints(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    complaints = db.query(models.Complaint).offset(skip).limit(limit).all()
    return complaints
