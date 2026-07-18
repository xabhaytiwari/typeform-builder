"""Seed the database with sample forms and responses.

Run with ``python -m app.seed``. Creates two published forms with mixed
question types and a batch of realistic responses each, so the app is
immediately usable. Idempotent: if any forms already exist it does nothing, so
it is safe to run on every deploy/startup.
"""
from __future__ import annotations

import random

from sqlalchemy import func, select

from app.database import Base, SessionLocal, engine
from app.models.form import Form
from app.schemas.form import FormCreate, FormSettings, FormUpdate
from app.schemas.question import QuestionCreate, QuestionOptions
from app.schemas.response import AnswerIn, ResponseCreate
from app.services import forms as forms_service
from app.services import questions as questions_service
from app.services import responses as responses_service

# --- Sample form definitions -------------------------------------------------

CUSTOMER_FEEDBACK = {
    "title": "Customer Feedback",
    "description": "Help us improve — it takes less than a minute.",
    "questions": [
        {"type": "short_text", "title": "What's your name?", "required": True},
        {"type": "email", "title": "What's your email?", "required": True},
        {
            "type": "rating",
            "title": "How would you rate your overall experience?",
            "required": True,
            "options": {"steps": 5},
        },
        {
            "type": "multiple_choice",
            "title": "Which feature do you use most?",
            "options": {"choices": ["Builder", "Sharing", "Analytics", "Integrations"]},
        },
        {"type": "yes_no", "title": "Would you recommend us to a friend?"},
        {"type": "long_text", "title": "Anything else you'd like to share?"},
    ],
}

EVENT_REGISTRATION = {
    "title": "Event Registration",
    "description": "Register for our upcoming product workshop.",
    # Demonstrates the custom-theme bonus on the public fill page.
    "theme": "midnight",
    "questions": [
        {"type": "short_text", "title": "Full name", "required": True},
        {"type": "email", "title": "Email address", "required": True},
        {
            "type": "dropdown",
            "title": "Which session will you attend?",
            "required": True,
            "options": {"choices": ["Morning", "Afternoon", "Evening"]},
        },
        {
            "type": "number",
            "title": "How many guests are you bringing?",
            "options": {"min": 0, "max": 5},
        },
        {"type": "yes_no", "title": "Do you have any dietary restrictions?"},
    ],
}

# --- Random answer generators keyed by question type -------------------------

_NAMES = ["Ada", "Grace", "Alan", "Linus", "Margaret", "Dennis", "Katherine", "Tim"]
_COMMENTS = [
    "Love the product, keep it up!",
    "The builder is really intuitive.",
    "Would like more integrations.",
    "Great experience overall.",
    "",
]


def _random_answer(question) -> object:
    opts = QuestionOptions.model_validate(_options_of(question))
    qtype = question["type"] if isinstance(question, dict) else question.type
    if qtype == "short_text":
        return random.choice(_NAMES)
    if qtype == "long_text":
        return random.choice(_COMMENTS)
    if qtype == "email":
        return f"{random.choice(_NAMES).lower()}{random.randint(1, 99)}@example.com"
    if qtype == "number":
        return random.randint(int(opts.min or 0), int(opts.max or 5))
    if qtype == "rating":
        return random.randint(1, opts.steps or 5)
    if qtype == "yes_no":
        return random.choice(["yes", "no"])
    if qtype in ("multiple_choice", "dropdown"):
        return random.choice(opts.choices or ["Option"])
    return None


def _options_of(question) -> dict:
    return question.get("options") or {} if isinstance(question, dict) else {}


def _create_form(db, spec: dict) -> Form:
    form = forms_service.create_form(
        db, FormCreate(title=spec["title"], description=spec["description"])
    )
    if spec.get("theme"):
        forms_service.update_form(
            db, form.id, FormUpdate(settings=FormSettings(theme=spec["theme"]))
        )
    created_questions = []
    for q in spec["questions"]:
        options = QuestionOptions.model_validate(q["options"]) if q.get("options") else None
        created = questions_service.add_question(
            db,
            form.id,
            QuestionCreate(
                type=q["type"],
                title=q["title"],
                required=q.get("required", False),
                options=options,
            ),
        )
        created_questions.append((created, q))
    forms_service.publish_form(db, form.id)
    return forms_service.get_form(db, form.id), created_questions


def _seed_responses(db, public_id: str, created_questions, count: int) -> None:
    for _ in range(count):
        answers = []
        for created, spec in created_questions:
            # Occasionally skip optional questions to make stats realistic.
            if not spec.get("required", False) and random.random() < 0.2:
                continue
            answers.append(
                AnswerIn(question_id=created.id, value=_random_answer(spec))
            )
        responses_service.submit_response(
            db, public_id, ResponseCreate(answers=answers)
        )


def seed(force: bool = False) -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        existing = db.scalar(select(func.count(Form.id)))
        if existing and not force:
            print(f"Database already has {existing} form(s); skipping seed.")
            return

        random.seed(42)
        for spec, response_count in (
            (CUSTOMER_FEEDBACK, 12),
            (EVENT_REGISTRATION, 9),
        ):
            form, created_questions = _create_form(db, spec)
            _seed_responses(db, form.public_id, created_questions, response_count)
            print(
                f"Seeded '{form.title}' ({len(created_questions)} questions, "
                f"{response_count} responses) -> /f/{form.public_id}"
            )
    finally:
        db.close()


if __name__ == "__main__":
    seed()
