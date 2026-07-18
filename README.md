# Typeform Builder

A functional clone of Typeform. Build forms with a drag-and-drop builder,
publish them behind a shareable link, fill them through the signature
one-question-at-a-time conversational flow, and review submissions with
per-question summary statistics.

- **Demo:** https://typeform-builder-mocha.vercel.app
- **Repository:** https://github.com/xabhaytiwari/typeform-builder

| | |
|---|---|
| **Frontend** | Next.js 16 (App Router, TypeScript), Tailwind CSS v4, TanStack Query, dnd-kit, Framer Motion |
| **Backend** | Python, FastAPI, SQLAlchemy 2.0 |
| **Database** | SQLite |

---

## Table of contents

- [Features](#features)
- [Architecture](#architecture)
- [Repository layout](#repository-layout)
- [Database schema](#database-schema)
- [API overview](#api-overview)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [Deployment](#deployment)
- [Assumptions](#assumptions)

---

## Features

**Builder**
- Create a form with a title and an ordered list of questions
- Add, edit, reorder (drag-and-drop), and delete questions
- Eight question types: short text, long text, multiple choice, dropdown,
  email, number, yes/no, rating
- Per-question settings: required toggle, description/help text, and
  type-specific options (choices, number range, rating scale)
- Live preview that renders the selected question with the **same** component
  the respondent sees, plus debounced autosave with a Saving/Saved indicator

**Form management**
- Dashboard listing every form with status (draft/published) and response count
- Create, rename, duplicate, and delete forms
- Publish/unpublish, generating a stable shareable public link

**Respondent flow** (public, no login)
- One full-screen question at a time with smooth transitions and a progress bar
- Keyboard navigation: Enter/↓ to advance, ↑ to go back, letter keys to choose
  options, number keys to rate, y/n for yes-no
- Client- and server-side validation (required, email format, number range,
  valid choices) with inline errors
- Submit stores the response and shows a thank-you screen

**Results**
- Per-form responses table; click a row to view a full submission
- Summary tab with per-question stats (choice/yes-no counts and percentages,
  rating/number average·min·max, recent text answers)
- Export all responses as CSV

**Dark mode & custom themes**
- Full dark theme across the dashboard, builder, results, and the public fill
  flow; respects the OS preference on first visit, toggleable everywhere, and
  persisted — with no flash on load
- Per-form custom themes (Midnight, Sunrise, Forest): picked in form settings,
  applied to the public fill experience via CSS-variable overrides

**Placeholders** (as allowed by the brief): logic/branching, integrations,
team sharing, and file-upload & payment question types are present as
"Coming soon" surfaces.

---

## Architecture

Two fully decoupled applications communicate over a versioned REST API
(`/api/v1`). The frontend never touches the database.

```
┌──────────────────────────────┐        ┌───────────────────────────────┐
│  Frontend — Next.js (Vercel)  │  HTTP  │  Backend — FastAPI (Render)   │
│                               │ ─────► │                               │
│  /dashboard      (creator)    │  JSON  │  routers → services → models  │
│  /builder/[id]   (creator)    │        │  (SQLAlchemy) → SQLite        │
│  /results/[id]   (creator)    │        │                               │
│  /f/[publicId]   (public)     │        │  Pydantic DTOs at the edges   │
└──────────────────────────────┘        └───────────────────────────────┘
```

**Backend layering** keeps concerns separate and testable:
- **routers/** — parse requests into DTOs, return DTOs, map domain errors to
  HTTP status codes; no business logic
- **services/** — all business logic (publish rules, reordering, answer
  validation, statistics); framework-agnostic
- **models/** — SQLAlchemy ORM, pure persistence
- **schemas/** — Pydantic request/response DTOs; the ORM is never exposed directly

A single **validation module** (`services/validation.py`) derives every answer
rule from the question definition. The submit endpoint runs it server-side, and
the frontend mirrors the exact same rules (`lib/validation.ts`) for instant
feedback — so client and server never disagree on what is valid.

**Frontend** uses the App Router. Server state (forms, questions, responses,
stats) is owned by TanStack Query with optimistic cache updates in the builder;
local component state covers the rest. The per-type input component
(`components/fields/QuestionField.tsx`) is shared between the builder's live
preview and the respondent flow, so the preview is always accurate.

---

## Repository layout

```
.
├── backend/
│   ├── app/
│   │   ├── main.py            # app factory, CORS, routers, error handlers
│   │   ├── config.py          # settings (pydantic-settings)
│   │   ├── database.py        # engine, session, get_db dependency
│   │   ├── models/            # SQLAlchemy models + enums
│   │   ├── schemas/           # Pydantic DTOs
│   │   ├── routers/           # forms, questions, public, responses (results)
│   │   ├── services/          # business logic incl. validation, stats
│   │   └── seed.py            # sample data seeding
│   ├── tests/                 # pytest API tests
│   ├── requirements.txt
│   └── render.yaml            # deployment blueprint
└── frontend/
    ├── app/                   # routes: dashboard, builder, results, /f, layout
    ├── components/            # ui/, builder/, fill/, fields/, results/, layout/
    └── lib/                   # api client, types, hooks, validation, helpers
```

---

## Database schema

Four tables. IDs are UUID strings; the public link uses a short, unambiguous
slug.

```
forms                         questions                      responses
─────────                     ─────────                      ─────────
id            PK              id            PK               id            PK
creator_id                    form_id       FK→forms         form_id       FK→forms
title                         type          (enum)           submitted_at
description                   title
status        draft|published description                    answers
public_id     unique, nullable required      bool            ─────────
settings_json (theme, thanks) position       int             id            PK
created_at                    options_json  (type config)    response_id   FK→responses
updated_at                                                    question_id
                                                              value         (JSON text)
```

Relationships: a **form** has many **questions** (cascade delete, ordered by
`position`) and many **responses** (cascade delete); a **response** has many
**answers** (cascade delete).

Key design decisions:
- **One polymorphic `questions` table** with type-specific config in
  `options_json`, rather than a table per type — simpler ordering, reordering,
  and querying for eight lightweight types.
- **Normalized `answers`** (one row per answered question) rather than a JSON
  blob per response — makes per-question summary stats a straightforward
  aggregation and keeps each answer linked to its question.
- **Answers stored as JSON text** so native types (numbers, and lists for
  multi-select) round-trip unambiguously.
- **`creator_id` on every form** even though auth is mocked, so real multi-user
  auth could be added later without a schema change.
- **`settings_json`** keeps presentation-only settings (theme, thank-you
  message) flexible without migrations.

---

## API overview

All endpoints are under `/api/v1`. Interactive docs are available at `/docs`
when the backend is running.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/forms` | List the creator's forms with question & response counts |
| `POST` | `/forms` | Create a form |
| `GET` | `/forms/{id}` | Get a form with its ordered questions |
| `PATCH` | `/forms/{id}` | Rename / update description / settings |
| `DELETE` | `/forms/{id}` | Delete a form (and its questions & responses) |
| `POST` | `/forms/{id}/duplicate` | Deep-copy a form as a new draft |
| `POST` | `/forms/{id}/publish` | Publish; assigns a stable `public_id` |
| `POST` | `/forms/{id}/unpublish` | Revert to draft (keeps the slug) |
| `POST` | `/forms/{id}/questions` | Add a question |
| `PATCH` | `/questions/{id}` | Update a question |
| `DELETE` | `/questions/{id}` | Delete a question |
| `PUT` | `/forms/{id}/questions/order` | Reorder (atomic; full permutation) |
| `GET` | `/public/forms/{public_id}` | Public form definition (published only) |
| `POST` | `/public/forms/{public_id}/responses` | Submit a response (validated) |
| `GET` | `/forms/{id}/responses` | List responses (paginated) |
| `GET` | `/forms/{id}/responses/{responseId}` | View a full response |
| `GET` | `/forms/{id}/stats` | Per-question summary statistics |
| `GET` | `/forms/{id}/responses.csv` | Export responses as CSV |

Errors are returned as `{ "detail": "..." }`, with a per-question
`{ "errors": { questionId: message } }` map on validation failures (422).

---

## Local setup

Prerequisites: **Python 3.11+** and **Node.js 20+**.

### 1. Backend → http://localhost:8000

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# Seed sample forms + responses (optional but recommended)
python -m app.seed

uvicorn app.main:app --reload
```

Interactive API docs: http://localhost:8000/docs

### 2. Frontend → http://localhost:3000

```bash
cd frontend
npm install
cp .env.example .env.local     # NEXT_PUBLIC_API_URL defaults to :8000
npm run dev
```

Open http://localhost:3000 — it redirects to the dashboard.

### Tests

```bash
cd backend && source .venv/bin/activate && pytest
```

---

## Environment variables

**Backend** (`backend/.env`, all optional locally):

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./app.db` | SQLAlchemy URL |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated allowed origins |
| `SEED_ON_STARTUP` | `false` | Seed sample data on boot if DB is empty |

**Frontend** (`frontend/.env.local`):

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend base URL |

---

## Deployment

- **Frontend → Vercel.** Import the repo, set the **root directory** to
  `frontend`, and set `NEXT_PUBLIC_API_URL` to the backend URL.
- **Backend → Render (free tier).** `backend/render.yaml` defines a Python
  web service with a health check and `SEED_ON_STARTUP=true` so the demo is
  immediately usable on first boot. After the frontend is deployed, set
  `CORS_ORIGINS` to its origin. Free-tier note: SQLite lives on the container's
  ephemeral filesystem, so responses collected during the demo are wiped on
  redeploy or a long sleep — the startup seeder repopulates sample data. For
  durable storage, add a paid disk or point `DATABASE_URL` at a hosted Postgres.

---

## Assumptions

- **Single mocked creator.** The brief allows assuming a default logged-in
  creator, so there is no authentication. Every form still carries a
  `creator_id`, so real auth is an additive change.
- **The public respondent flow requires no auth**, matching the brief.
- **Answers are submitted once at the end** of the flow (not per question);
  partial-response tracking is out of scope.
- **Tables are created from the models on startup** for simplicity; a
  production system would use Alembic migrations.
- Placeholder areas (logic/branching, integrations, team sharing,
  file-upload/payment types) are intentionally non-functional "Coming soon"
  surfaces.
