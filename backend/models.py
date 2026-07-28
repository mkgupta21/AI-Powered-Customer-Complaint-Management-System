from sqlalchemy import Column, Integer, String, Date, Text
from database import Base

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    complaint_source = Column(String, index=True, nullable=True)
    customer_name = Column(String, index=True, nullable=True)
    
    product_name = Column(String, index=True, nullable=True)
    product_strength_grade = Column(String, nullable=True)
    batch_lot_number = Column(String, index=True, nullable=True)
    manufacturing_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)
    quantity_affected = Column(String, nullable=True)
    
    complaint_type = Column(String, index=True, nullable=True)
    complaint_date = Column(Date, nullable=True)
    detailed_complaint_description = Column(Text, nullable=True)
    
    initial_severity = Column(String, index=True, nullable=True)
    priority = Column(String, index=True, nullable=True)
    
    ai_risk_classification = Column(String, nullable=True)
    ai_risk_justification = Column(Text, nullable=True)
