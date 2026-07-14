import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List

from classifier import classify_text_logic
from detector import detect_image_logic

app = FastAPI(
    title="CivicConnect AI Microservice",
    description="FastAPI microservice for civic complaint text classification and object detection.",
    version="1.0.0"
)

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Schemas for requests/responses
class TextRequest(BaseModel):
    text: str

class ImageRequest(BaseModel):
    image: str

class AnalyzeRequest(BaseModel):
    text: str
    image: Optional[str] = ""

class DetectionItem(BaseModel):
    label: str  # maps to class
    confidence: float
    box: List[int]

class AnalyzeResponse(BaseModel):
    category: str
    severity: str
    tags: List[str]
    confidence: float
    annotated_image: Optional[str] = ""
    detections: Optional[List[dict]] = []

@app.post("/classify-text")
def classify_text(payload: TextRequest):
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
    try:
        result = classify_text_logic(payload.text)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/detect-image")
def detect_image(payload: ImageRequest):
    if not payload.image.strip():
        raise HTTPException(status_code=400, detail="Image base64 cannot be empty.")
    try:
        result = detect_image_logic(payload.image)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(payload: AnalyzeRequest):
    """
    Unified analyze endpoint that processes text and image (if provided)
    and merges the prediction outcomes.
    """
    # 1. Classify Text
    text_result = classify_text_logic(payload.text)

    category = text_result.get("category", "Roads")
    severity = text_result.get("severity", "Medium")
    tags = text_result.get("tags", [])
    confidence = text_result.get("confidence", 0.75)

    annotated_image = ""
    detections = []

    # 2. Process Image if present
    if payload.image and len(payload.image.strip()) > 0:
        try:
            image_result = detect_image_logic(payload.image)
            annotated_image = image_result.get("annotated_image", "")
            detections = image_result.get("detections", [])

            # If image detection is confident, we can adjust/enrich tags and confidence
            if detections:
                for d in detections:
                    detected_class = d.get("class", "").lower()
                    if detected_class not in tags:
                        tags.append(detected_class)
                # Boost confidence slightly due to multi-modal verification
                confidence = min(0.99, confidence + 0.1)
        except Exception as img_err:
            print(f"Error analyzing image during /analyze: {img_err}")

    return AnalyzeResponse(
        category=category,
        severity=severity,
        tags=tags,
        confidence=confidence,
        annotated_image=annotated_image,
        detections=detections
    )

@app.get("/health")
def health():
    return {"status": "healthy", "service": "CivicConnect AI Service"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
