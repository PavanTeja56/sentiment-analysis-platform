from fastapi import FastAPI
from pydantic import BaseModel
import os
import json
from groq import Groq  # pip install groq

app = FastAPI()


class AnalyzeRequest(BaseModel):
    text: str


# --- Groq client setup ---

GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
GROQ_MODEL = os.environ.get("GROQ_MODEL", "llama-3.1-8b-instant")

if not GROQ_API_KEY:
    # Optional: you can raise here, but for safety we'll allow startup
    # and return dummy responses if the key is missing.
    client = None
else:
    client = Groq(api_key=GROQ_API_KEY)

SENTIMENT_SYSTEM_PROMPT = (
    "You are a sentiment classifier.\n"
    "Return ONLY a JSON object with keys:\n"
    "  sentiment_label: one of 'negative', 'neutral', 'positive'\n"
    "  confidence_score: a number between 0 and 1.\n"
)

EMOTION_SYSTEM_PROMPT = (
    "You are an emotion classifier.\n"
    "Return ONLY a JSON object with keys:\n"
    "  emotion: one of 'joy', 'anger', 'sadness', 'fear', 'neutral'\n"
    "  confidence_score: a number between 0 and 1.\n"
)


def call_groq(system_prompt: str, text: str) -> dict:
    """
    Helper: send text + instructions to Groq and parse JSON response.
    Falls back to neutral/0.5 if client/env is not configured or JSON parse fails.
    """
    if client is None:
        # Fallback if no API key at all
        return {}

    completion = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Text: {text}"},
        ],
        temperature=0.0,
    )

    content = completion.choices[0].message.content

    try:
        data = json.loads(content)
    except json.JSONDecodeError:
        data = {}

    return data


@app.get("/health")
def health():
    return {"status": "ml-ok", "model_name": GROQ_MODEL, "has_api_key": bool(GROQ_API_KEY)}


@app.post("/analyze")
async def analyze_sentiment(body: AnalyzeRequest):
    text = body.text or ""

    data = call_groq(SENTIMENT_SYSTEM_PROMPT, text)

    # Fallbacks if Groq or JSON failed
    label = data.get("sentiment_label", "neutral")
    score = float(data.get("confidence_score", 0.5))

    return {
        "sentiment_label": label,
        "confidence_score": score,
        "model_name": GROQ_MODEL if GROQ_API_KEY else "dummy-sentiment-model",
    }


@app.post("/emotion")
async def analyze_emotion(body: AnalyzeRequest):
    text = body.text or ""

    data = call_groq(EMOTION_SYSTEM_PROMPT, text)

    emotion = data.get("emotion", "neutral")
    score = float(data.get("confidence_score", 0.5))

    return {
        "emotion": emotion,
        "confidence_score": score,
        "model_name": GROQ_MODEL if GROQ_API_KEY else "dummy-emotion-model",
    }
