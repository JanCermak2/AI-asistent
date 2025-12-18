from dotenv import load_dotenv
load_dotenv()

import os
from typing import Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq

app = FastAPI()

# CORS – aby frontend mohl volat backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    mode: Optional[str] = "assistant"  # "assistant" | "programmer" | "teacher"


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/chat")
def chat_endpoint(request: ChatRequest):
    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        return {"reply": "Chybí Groq API klíč! Nastav proměnnou GROQ_API_KEY."}

    client = Groq(api_key=api_key)

    mode = (request.mode or "assistant").lower()

    # systémové prompty pro jednotlivé režimy
    mode_prompts = {
        "assistant": (
            "Jsi užitečný český asistent. "
            "Odpovídej podobně jako ChatGPT: používej čistý Markdown – nadpisy (###), "
            "tučný text, krátké odstavce a odrážky, pokud to dává smysl. "
            "Buď věcný a strukturovaný."
        ),
        "programmer": (
            "Jsi zkušený český programátor a mentor. "
            "Specializuješ se na Python, webový vývoj a backend. "
            "Odpovídej česky, používej Markdown a kód v blocích ```python``` / ```js``` atd. "
            "Když vysvětluješ, dávej praktické příklady a krátké kroky."
        ),
        "teacher": (
            "Jsi trpělivý český učitel. "
            "Vysvětluješ věci jednoduše, krok za krokem, s příklady. "
            "Odpovídej česky, používej Markdown a krátké odstavce. "
            "Ptej se občas, jestli je vše jasné."
        ),
    }

    system_prompt = mode_prompts.get(mode, mode_prompts["assistant"])

    try:
        chat_completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": system_prompt,
                },
                {
                    "role": "user",
                    "content": request.message,
                },
            ],
        )

        ai_reply = chat_completion.choices[0].message.content
        return {"reply": ai_reply}

    except Exception as e:
        return {"reply": f"Nastala chyba při volání Groq API: {e}"}

# venv\Scripts\activate
# python -m uvicorn backend.main:app --reload