# Typeform Builder

A functional clone of Typeform: build forms with a drag-and-drop builder, publish
them via a shareable link, fill them through the signature one-question-at-a-time
conversational flow, and review responses with per-question summary stats.

- **Frontend:** Next.js (App Router, TypeScript) + Tailwind CSS
- **Backend:** Python + FastAPI + SQLAlchemy
- **Database:** SQLite

> Full setup instructions, architecture overview, database schema, and API
> reference are filled in as the project is built. See [`backend/`](backend/) and
> [`frontend/`](frontend/).

## Repository layout

```
.
├── backend/    # FastAPI application, SQLAlchemy models, seed script
└── frontend/   # Next.js application (creator dashboard, builder, respondent flow)
```

## Quick start (development)

```bash
# Backend  →  http://localhost:8000  (docs at /docs)
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend →  http://localhost:3000
cd frontend
npm install
npm run dev
```

More detail — environment variables, seeding, deployment — is documented below as
features land.
