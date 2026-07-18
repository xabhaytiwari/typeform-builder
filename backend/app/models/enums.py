"""Enumerations shared across models, schemas, and services."""
from __future__ import annotations

import enum


class FormStatus(str, enum.Enum):
    DRAFT = "draft"
    PUBLISHED = "published"


class QuestionType(str, enum.Enum):
    SHORT_TEXT = "short_text"
    LONG_TEXT = "long_text"
    MULTIPLE_CHOICE = "multiple_choice"
    DROPDOWN = "dropdown"
    EMAIL = "email"
    NUMBER = "number"
    YES_NO = "yes_no"
    RATING = "rating"


# Question types whose ``options_json`` carries a list of selectable choices.
CHOICE_TYPES = {QuestionType.MULTIPLE_CHOICE, QuestionType.DROPDOWN}
