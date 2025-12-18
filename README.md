# AI Asistent 🤖

Moderní AI chatovací aplikace inspirovaná ChatGPT, vytvořená od nuly pomocí
**Python (FastAPI)** a **čistého HTML/CSS/JavaScriptu**.

Projekt demonstruje schopnost:
- navrhnout backendovou API architekturu,
- integrovat AI model (Groq / LLaMA 3),
- vytvořit přehledné a moderní UI bez frameworků,
- spravovat konverzace, režimy a stav aplikace.

---

## ✨ Funkce

- 💬 Chatovací rozhraní podobné ChatGPT
- 📂 Více konverzací (sidebar)
- ✏️ Přejmenování a mazání konverzací
- 🧠 Režimy:
  - Asistent
  - Programátor
  - Učitel
- ⚡ Prompt suggestions a historie
- ⬆️ Automatické doplňování posledního promptu
- 💾 Ukládání konverzací do localStorage
- 🎨 Moderní UI + animace zpráv
- 🧩 Markdown renderování odpovědí

---

## 🏗️ Architektura

ai-asistent/
├─ backend/ # FastAPI backend
│ └─ main.py
├─ frontend/ # HTML/CSS/JS frontend
│ ├─ index.html
│ ├─ style.css
│ └─ script.js
├─ .env.example
├─ .gitignore
└─ README.md

---

## 🚀 Spuštění projektu

### 1️⃣ Backend

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

Vytvoř .env:
    GROQ_API_KEY=tvuj_api_klic

Spusť server:
    python -m uvicorn backend.main:app --reload

Backend poběží na:
    http://127.0.0.1:8000

### 2️⃣ Frontend

Otevři v prohlížeči:

frontend/index.html

🔐 Bezpečnost

API klíče nejsou součástí repozitáře

.env je ignorován pomocí .gitignore

🛠️ Použité technologie

Python 3.11

FastAPI

Uvicorn

Groq API (LLaMA 3)

HTML / CSS / JavaScript (vanilla)

📌 Autor

Jan Čermák
Projekt vytvořen jako ukázka AI + full-stack vývoje.


---

# 🟦 KROK 3: Vytvoř `requirements.txt`

V terminálu (s aktivním venv):

```powershell
python -m pip freeze > requirements.txt