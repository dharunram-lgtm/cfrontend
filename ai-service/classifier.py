import os
import requests

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

def classify_text_logic(text: str) -> dict:
    """
    Classifies the input text using Groq LLaMA3 if key is present,
    otherwise falls back to rule-based keyword heuristics.
    """
    text_lower = text.lower()

    # Simple rule-based classification heuristics
    category = "Roads"
    severity = "Medium"
    tags = []
    confidence = 0.75

    # Category matching
    if any(k in text_lower for k in ["pothole", "road", "street", "pavement", "asphalt", "traffic", "bridge"]):
      category = "Roads"
      tags.append("road-infrastructure")
      if "pothole" in text_lower:
        tags.append("potholes")
      if " streetlight" in text_lower or "light" in text_lower:
        tags.append("streetlights")
    elif any(k in text_lower for k in ["water", "leak", "pipe", "drain", "sewage", "flood", "contamination", "water supply"]):
      category = "Water"
      tags.append("utility-water")
      if "leak" in text_lower:
        tags.append("leakage")
      if "sewage" in text_lower:
        tags.append("sewage-overflow")
    elif any(k in text_lower for k in ["power", "electricity", "wire", "spark", "transformer", "blackout", "outage"]):
      category = "Electricity"
      tags.append("electricity-hazard")
      if "wire" in text_lower:
        tags.append("damaged-wiring")
      if "blackout" in text_lower or "outage" in text_lower:
        tags.append("power-outage")

    # Severity matching
    if any(k in text_lower for k in ["urgent", "danger", "accident", "severe", "injury", "broken leg", "critical", "blocking"]):
      severity = "High"
      confidence = 0.85
    if any(k in text_lower for k in ["fire", "sparking", "explosion", "live wire", "flooding inside", "toxic"]):
      severity = "Critical"
      confidence = 0.95
    if any(k in text_lower for k in ["minor", "cosmetic", "small", "low priority"]):
      severity = "Low"
      confidence = 0.80

    if not tags:
      tags = ["general-civic-issue"]

    # If Groq Key is present, try to call Groq API
    if GROQ_API_KEY:
        try:
            url = "https://api.groq.com/openai/v1/chat/completions"
            headers = {
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json"
            }
            prompt = (
                f"Classify the following civic complaint into one of these categories: Roads, Water, Electricity. "
                f"Also determine the severity (Low, Medium, High, Critical) and output 2-3 short relevant tag strings. "
                f"Return ONLY a JSON object with keys 'category', 'severity', 'tags', and 'confidence' (float between 0 and 1). "
                f"Complaint Text: \"{text}\""
            )
            payload = {
                "model": "llama3-8b-8192",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.1,
                "response_format": {"type": "json_object"}
            }
            response = requests.post(url, json=payload, headers=headers, timeout=5)
            if response.status_code == 200:
                result = response.json()
                import json
                content_str = result["choices"][0]["message"]["content"]
                ai_data = json.loads(content_str)
                return {
                    "category": ai_data.get("category", category),
                    "severity": ai_data.get("severity", severity),
                    "tags": ai_data.get("tags", tags),
                    "confidence": ai_data.get("confidence", confidence)
                }
        except Exception as e:
            print(f"Groq API call failed, falling back to local NLP logic. Error: {e}")

    return {
        "category": category,
        "severity": severity,
        "tags": tags,
        "confidence": confidence
    }
