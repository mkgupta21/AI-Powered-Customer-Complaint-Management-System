import json
from pydantic import BaseModel, Field
from typing import Optional
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import SystemMessage, HumanMessage
from config import settings
from schemas import ComplaintBase
import os

# Initialize LLMs
# Using gemma2-9b-it as requested, but if Groq throws an error, llama-3.3-70b-versatile is a good fallback.
def get_llm(model="gemma2-9b-it"):
    api_key = settings.GROQ_API_KEY
    if not api_key:
        # Fallback to a placeholder or raise a clear error
        raise ValueError("GROQ_API_KEY environment variable is missing. Please set it to use the AI features.")
    return ChatGroq(temperature=0, groq_api_key=api_key, model_name=model)

# Define prompts
EXTRACTION_PROMPT = """
You are an expert pharmaceutical quality assurance assistant. 
Your task is to extract information from the following customer complaint document and map it to the provided schema.
If a piece of information is not present in the text, leave it as null.

Document:
{document}
"""

RISK_CLASSIFICATION_PROMPT = """
You are a Quality Assurance expert in the pharmaceutical industry. 
Based on the following extracted complaint details, classify the initial severity/risk.
Provide a classification (Low, Medium, High, or Critical) and a brief 1-2 sentence justification.

Complaint Details:
{details}

Respond in JSON format:
{{
    "classification": "Low|Medium|High|Critical",
    "justification": "your justification string"
}}
"""

CHAT_PROMPT = """
You are a helpful pharmaceutical QA assistant helping a user investigate a complaint.
Use the following context from the complaint document to answer the user's questions.

Complaint Context:
{context}

Previous Chat History:
{history}

User Question: {question}
"""

def extract_complaint_data(text: str) -> ComplaintBase:
    llm = get_llm(model="llama-3.3-70b-versatile") # Using llama 3.3 for structured output reliability
    
    # We use with_structured_output to force the LLM to return our Pydantic model
    structured_llm = llm.with_structured_output(ComplaintBase)
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are an expert pharmaceutical quality assurance assistant. Extract information into the provided schema."),
        ("human", EXTRACTION_PROMPT)
    ])
    
    chain = prompt | structured_llm
    result = chain.invoke({"document": text})
    return result

def classify_risk(complaint: ComplaintBase) -> tuple[str, str]:
    llm = get_llm(model="llama-3.3-70b-versatile")
    
    # Simple JSON extraction
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are an expert pharmaceutical quality assurance assistant. You must respond in valid JSON."),
        ("human", RISK_CLASSIFICATION_PROMPT)
    ])
    
    chain = prompt | llm
    result = chain.invoke({"details": complaint.model_dump_json()})
    
    try:
        # Some LLMs wrap json in markdown blocks
        content = result.content.strip()
        if content.startswith("```json"):
            content = content[7:-3]
        elif content.startswith("```"):
            content = content[3:-3]
            
        data = json.loads(content)
        return data.get("classification", "Unknown"), data.get("justification", "Could not determine.")
    except Exception as e:
        print(f"Risk classification parsing failed: {e}")
        return "Unknown", "Parsing failed."

def process_complaint_workflow(text: str) -> ComplaintBase:
    """
    A simple sequence to extract data, then classify risk.
    In a more complex LangGraph, these would be nodes.
    """
    print("Starting extraction...")
    extracted_data = extract_complaint_data(text)
    
    print("Starting risk classification...")
    classification, justification = classify_risk(extracted_data)
    
    extracted_data.ai_risk_classification = classification
    extracted_data.ai_risk_justification = justification
    
    # Also auto-fill severity based on classification if empty
    if not extracted_data.initial_severity:
        extracted_data.initial_severity = classification
        
    return extracted_data

def chat_with_complaint(question: str, context: str, history: list) -> str:
    llm = get_llm()
    prompt = ChatPromptTemplate.from_template(CHAT_PROMPT)
    chain = prompt | llm
    
    # format history
    formatted_history = ""
    for msg in history:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        formatted_history += f"{role.capitalize()}: {content}\n"
        
    result = chain.invoke({
        "question": question,
        "context": context,
        "history": formatted_history
    })
    return result.content
