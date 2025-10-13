"""FastAPI backend for StreamMind screenshot analysis app."""
from __future__ import annotations

import base64
import os
import importlib.util
from typing import Optional, TYPE_CHECKING

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

if TYPE_CHECKING:
    from openai import OpenAI as OpenAIClient

OpenAI: Optional["OpenAIClient"]
if importlib.util.find_spec("openai") is not None:
    from openai import OpenAI as _OpenAI  # type: ignore

    OpenAI = _OpenAI
else:  # pragma: no cover - optional dependency during local development
    OpenAI = None

app = FastAPI(title="StreamMind Vision Assistant")

# Allow local development from Vite/React or plain file servers.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/analyze")
async def analyze_screenshot(
    screenshot: UploadFile = File(...),
    prompt: Optional[str] = Form(""),
) -> JSONResponse:
    """Accept a screenshot and optional prompt, return structured analysis."""
    if OpenAI is None:
        raise HTTPException(
            status_code=503,
            detail="The OpenAI client is not installed. Install the optional dependency to enable model calls.",
        )

    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY environment variable is not set.")

    contents = await screenshot.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Screenshot file is empty.")

    encoded_image = base64.b64encode(contents).decode("utf-8")

    client = OpenAI(api_key=api_key)

    prompt_messages = [
        {
            "role": "user",
            "content": [
                {"type": "text", "text": prompt or "Please summarize the key information from this screenshot."},
                {"type": "input_image", "image_base64": encoded_image},
            ],
        }
    ]

    try:
        response = client.responses.create(
            model=os.getenv("STREAMMIND_MODEL", "gpt-4o-mini"),
            input=prompt_messages,
            max_output_tokens=800,
        )
    except Exception as exc:  # pragma: no cover - depends on external service
        raise HTTPException(status_code=502, detail=f"Model request failed: {exc}") from exc

    # The OpenAI responses API can return nested data. We coerce to a clean string.
    analysis_text = ""
    if response.output:
        for item in response.output:
            if item.type == "message":
                for content_item in item.content:
                    if content_item.type == "text":
                        analysis_text += content_item.text.strip() + "\n"

    analysis_text = analysis_text.strip()
    if not analysis_text:
        analysis_text = "The model returned an empty response."

    return JSONResponse({"analysis": analysis_text})


@app.get("/health")
async def health_check() -> dict[str, str]:
    """Simple health check endpoint."""
    return {"status": "ok"}
