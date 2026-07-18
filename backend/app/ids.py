"""ID generation helpers.

- ``new_id`` produces internal primary keys (UUID4 hex).
- ``new_public_id`` produces the short, URL-friendly slug used in public form
  links (``/f/{public_id}``). It avoids ambiguous characters so the id can be
  read aloud or copied without confusion.
"""
from __future__ import annotations

import secrets
import uuid

# No 0/O/1/l/I to keep the slug unambiguous.
_PUBLIC_ALPHABET = "23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ"
_PUBLIC_ID_LENGTH = 10


def new_id() -> str:
    """Return a new internal primary-key id."""
    return uuid.uuid4().hex


def new_public_id() -> str:
    """Return a short, unambiguous, URL-safe public id."""
    return "".join(secrets.choice(_PUBLIC_ALPHABET) for _ in range(_PUBLIC_ID_LENGTH))
