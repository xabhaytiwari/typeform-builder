"""Answer validation.

This module is the single source of truth for what a valid answer is, derived
entirely from each question's definition. The public submit endpoint runs it
server-side; the frontend mirrors the same rules client-side. Keeping the logic
in one place means the two can't drift on what counts as valid.

``validate_answers`` returns a mapping of ``question_id -> normalized value``
(native Python: str, number, bool-as-"yes"/"no", or list[str] for multi-select),
which the caller persists. On any failure it raises ``ValidationError`` with a
per-question ``errors`` map.
"""
from __future__ import annotations

import re
from typing import Any

from app.errors import ValidationError
from app.models.enums import CHOICE_TYPES, QuestionType
from app.models.question import Question
from app.schemas.question import QuestionOptions

# Pragmatic email check — matches the client-side rule, not full RFC 5322.
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

REQUIRED_MESSAGE = "This field is required"


def _is_empty(value: Any) -> bool:
    if value is None:
        return True
    if isinstance(value, str):
        return value.strip() == ""
    if isinstance(value, (list, tuple)):
        return len(value) == 0
    return False


def _options(question: Question) -> QuestionOptions:
    import json

    if not question.options_json:
        return QuestionOptions()
    return QuestionOptions.model_validate(json.loads(question.options_json))


def validate_answers(
    questions: list[Question], raw_answers: dict[str, Any]
) -> dict[str, Any]:
    """Validate raw answers against their questions.

    ``raw_answers`` maps question_id -> raw submitted value. Unknown question ids
    are ignored (a question may have been deleted after the form loaded).
    """
    normalized: dict[str, Any] = {}
    errors: dict[str, str] = {}

    for question in questions:
        raw = raw_answers.get(question.id)

        if _is_empty(raw):
            if question.required:
                errors[question.id] = REQUIRED_MESSAGE
            continue

        try:
            normalized[question.id] = _validate_one(question, raw)
        except _AnswerError as exc:
            errors[question.id] = str(exc)

    if errors:
        raise ValidationError("One or more answers are invalid", errors=errors)
    return normalized


class _AnswerError(Exception):
    """Internal: a single answer failed validation."""


def _validate_one(question: Question, raw: Any) -> Any:
    qtype = question.type
    opts = _options(question)

    if qtype in (QuestionType.SHORT_TEXT, QuestionType.LONG_TEXT):
        return str(raw).strip()

    if qtype == QuestionType.EMAIL:
        value = str(raw).strip()
        if not EMAIL_RE.match(value):
            raise _AnswerError("Enter a valid email address")
        return value

    if qtype == QuestionType.NUMBER:
        number = _coerce_number(raw)
        if opts.min is not None and number < opts.min:
            raise _AnswerError(f"Must be at least {_fmt(opts.min)}")
        if opts.max is not None and number > opts.max:
            raise _AnswerError(f"Must be at most {_fmt(opts.max)}")
        return number

    if qtype == QuestionType.YES_NO:
        return _coerce_yes_no(raw)

    if qtype == QuestionType.RATING:
        steps = opts.steps or 5
        rating = _coerce_int(raw)
        if not (1 <= rating <= steps):
            raise _AnswerError(f"Choose a rating between 1 and {steps}")
        return rating

    if qtype in CHOICE_TYPES:
        return _validate_choice(qtype, opts, raw)

    raise _AnswerError("Unsupported question type")  # pragma: no cover


def _validate_choice(qtype: QuestionType, opts: QuestionOptions, raw: Any) -> Any:
    choices = opts.choices or []
    allow_multiple = qtype == QuestionType.MULTIPLE_CHOICE and bool(opts.allow_multiple)

    if allow_multiple:
        values = raw if isinstance(raw, list) else [raw]
        cleaned = [str(v) for v in values]
        for v in cleaned:
            if v not in choices:
                raise _AnswerError("Select a valid option")
        return cleaned

    # Single-select: reject a list.
    if isinstance(raw, list):
        raise _AnswerError("Select a single option")
    value = str(raw)
    if value not in choices:
        raise _AnswerError("Select a valid option")
    return value


def _coerce_number(raw: Any) -> float | int:
    try:
        text = str(raw).strip()
        number = float(text)
    except (TypeError, ValueError):
        raise _AnswerError("Enter a valid number")
    # Prefer an int when the value is whole, for cleaner storage/display.
    return int(number) if number.is_integer() else number


def _coerce_int(raw: Any) -> int:
    number = _coerce_number(raw)
    if isinstance(number, float):
        raise _AnswerError("Enter a whole number")
    return number


def _coerce_yes_no(raw: Any) -> str:
    if isinstance(raw, bool):
        return "yes" if raw else "no"
    text = str(raw).strip().lower()
    if text in ("yes", "true", "1"):
        return "yes"
    if text in ("no", "false", "0"):
        return "no"
    raise _AnswerError("Choose yes or no")


def _fmt(value: float) -> str:
    return str(int(value)) if float(value).is_integer() else str(value)
