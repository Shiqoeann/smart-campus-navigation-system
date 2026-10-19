"""
FastAPI Backend for AI Smart Campus (Mount Kenya University)
"""
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os

app = FastAPI(
    title="AI Smart Campus API",
    description="Campus Navigation, Personal Timetable & Kognitiv Core AI for Mount Kenya University",
    version="2.7.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    query: str
    student_id: Optional[int] = 1
    current_location: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None

class RouteRequest(BaseModel):
    start_node: int
    destination_node: int
    require_accessible: bool = False

@app.get("/")
def root():
    return {"message": "AI Smart Campus MKU API running", "version": "2.7.0"}

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "smart-campus-fastapi"}

@app.post("/api/chat")
async def chat_endpoint(req: ChatRequest):
    from backend.app.services.kognitiv_service import query_kognitiv_core
    prompt = f"Student: {req.query}. Location: {req.current_location or 'Main Campus Grounds'}"
    result = await query_kognitiv_core(prompt)
    return result

@app.post("/api/navigation/route")
def calculate_route(req: RouteRequest):
    # Standard route calculation response
    return {
        "start_node": req.start_node,
        "destination_node": req.destination_node,
        "distance_meters": 185,
        "estimated_minutes": 3,
        "instructions": [
            {"step": 1, "text": "Start at Main Gate (Gate A) and head East on South Boulevard."},
            {"step": 2, "text": "Pass Central Fountain towards Science & Engineering Courtyard."},
            {"step": 3, "text": "Enter Block C Engineering Complex. Room 204 is on Floor 2."}
        ]
    }
