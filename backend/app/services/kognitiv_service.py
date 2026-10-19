import os
import httpx
from typing import Dict, Any, Optional

KOGNITIV_API_KEY = os.getenv("KOGNITIV_API_KEY", "2Q0OOOlG_s1_QeGSNTtPFQT8NLRvt01C4sg-p41l-HY")
KOGNITIV_API_URL = os.getenv("KOGNITIV_API_URL", "https://api.kognitivcore.app/v1/chat/completions")
KOGNITIV_MODEL = os.getenv("KOGNITIV_MODEL", "kognitiv-core-v2.7")

async def query_kognitiv_core(prompt: str, context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Sends request to Kognitiv Core AI service.
    Security: The API key is kept strictly server-side.
    """
    if not KOGNITIV_API_KEY:
        return {
            "success": False,
            "fallback": True,
            "reply": "KOGNITIV_API_KEY not configured. Falling back to local campus knowledge engine."
        }

    headers = {
        "Authorization": f"Bearer {KOGNITIV_API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": KOGNITIV_MODEL,
        "query": prompt
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        try:
            response = await client.post(KOGNITIV_API_URL, json=payload, headers=headers)
            response.raise_for_status()
            data = response.json()
            reply_text = data.get("choices", [{}])[0].get("message", {}).get("content", "") or data.get("reply", "")
            return {
                "success": True,
                "reply": reply_text,
                "model": KOGNITIV_MODEL
            }
        except Exception as exc:
            return {
                "success": False,
                "error": str(exc),
                "fallback": True,
                "reply": "AI service temporarily unavailable. Using local heuristic routing and timetable assistance."
            }
