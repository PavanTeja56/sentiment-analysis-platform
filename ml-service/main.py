from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class AnalyzeRequest(BaseModel):
    text: str

@app.get("/health")
def health():
    return {"status": "ml-ok"}

@app.post("/analyze")
async def analyze_sentiment(body: AnalyzeRequest):
    """
    Temporary dummy implementation.
    Later this will call Hugging Face models.
    """
    text = body.text or ""
    label = "neutral"
    score = 0.5

    if "love" in text.lower() or "amazing" in text.lower():
        label = "positive"
        score = 0.95
    elif "terrible" in text.lower() or "disappointed" in text.lower():
        label = "negative"
        score = 0.95

    return {
        "sentiment_label": label,
        "confidence_score": float(score),
        "model_name": "dummy-sentiment-model",
    }

@app.post("/emotion")
async def analyze_emotion(body: AnalyzeRequest):
    """
    Temporary dummy implementation.
    """
    text = body.text or ""
    emotion = "neutral"
    score = 0.5

    if "love" in text.lower():
        emotion = "joy"
        score = 0.9
    elif "angry" in text.lower() or "furious" in text.lower():
        emotion = "anger"
        score = 0.9

    return {
        "emotion": emotion,
        "confidence_score": float(score),
        "model_name": "dummy-emotion-model",
    }


# from fastapi import FastAPI
# from pydantic import BaseModel
# import os
# import json
# from groq import Groq  # pip install groq

# app = FastAPI()

# class AnalyzeRequest(BaseModel):
#     text: str

# # --- Groq client setup ---

# GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
# GROQ_MODEL = os.environ.get("GROQ_MODEL", "llama-3.1-8b-instant")

# client = Groq(api_key=GROQ_API_KEY)

# SENTIMENT_SYSTEM_PROMPT = (
#     "You are a sentiment classifier.\n"
#     "Return ONLY a JSON object with keys:\n"
#     "  sentiment_label: one of 'negative', 'neutral', 'positive'\n"
#     "  confidence_score: a number between 0 and 1.\n"
# )

# EMOTION_SYSTEM_PROMPT = (
#     "You are an emotion classifier.\n"
#     "Return ONLY a JSON object with keys:\n"
#     "  emotion: one of 'joy', 'anger', 'sadness', 'fear', 'neutral'\n"
#     "  confidence_score: a number between 0 and 1.\n"
# )

# def call_groq(system_prompt: str, text: str) -> dict:
#     """
#     Helper: send text + instructions to Groq and parse JSON response.
#     Falls back to neutral/0.5 if parsing fails.
#     """
#     completion = client.chat.completions.create(
#         model=GROQ_MODEL,
#         messages=[
#             {"role": "system", "content": system_prompt},
#             {"role": "user", "content": f"Text: {text}"},
#         ],
#         temperature=0.0,
#     )

#     content = completion.choices[0].message.content

#     try:
#         data = json.loads(content)
#     except json.JSONDecodeError:
#         data = {}

#     return data

# @app.get("/health")
# def health():
#     return {"status": "ml-ok"}

# @app.post("/analyze")
# async def analyze_sentiment(body: AnalyzeRequest):
#     text = body.text or ""

#     data = call_groq(SENTIMENT_SYSTEM_PROMPT, text)

#     label = data.get("sentiment_label", "neutral")
#     score = float(data.get("confidence_score", 0.5))

#     return {
#         "sentiment_label": label,
#         "confidence_score": score,
#         "model_name": GROQ_MODEL,
#     }

# @app.post("/emotion")
# async def analyze_emotion(body: AnalyzeRequest):
#     text = body.text or ""

#     data = call_groq(EMOTION_SYSTEM_PROMPT, text)

#     emotion = data.get("emotion", "neutral")
#     score = float(data.get("confidence_score", 0.5))

#     return {
#         "emotion": emotion,
#         "confidence_score": score,
#         "model_name": GROQ_MODEL,
#     }

