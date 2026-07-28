from pydantic import BaseModel, Field
from typing import Optional
from datetime import date

class ComplaintBase(BaseModel):
    complaint_source: Optional[str] = None
    customer_name: Optional[str] = None
    
    product_name: Optional[str] = None
    product_strength_grade: Optional[str] = None
    batch_lot_number: Optional[str] = None
    manufacturing_date: Optional[date] = None
    expiry_date: Optional[date] = None
    quantity_affected: Optional[str] = None
    
    complaint_type: Optional[str] = None
    complaint_date: Optional[date] = None
    detailed_complaint_description: Optional[str] = None
    
    initial_severity: Optional[str] = None
    priority: Optional[str] = None
    
    ai_risk_classification: Optional[str] = None
    ai_risk_justification: Optional[str] = None

class ComplaintCreate(ComplaintBase):
    pass

class Complaint(ComplaintBase):
    id: int

    class Config:
        from_attributes = True

class ExtractionResponse(BaseModel):
    extracted_data: ComplaintBase
    original_text: str

class ChatRequest(BaseModel):
    message: str
    context: str
    history: list[dict] = []

class ChatResponse(BaseModel):
    reply: str
