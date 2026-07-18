"""Domain-level exceptions raised by the service layer.

Routers translate these into HTTP responses (see ``app.main``), keeping services
free of any HTTP/framework concerns.
"""
from __future__ import annotations


class ServiceError(Exception):
    """Base class for expected, client-facing service errors."""

    status_code = 400

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


class NotFoundError(ServiceError):
    status_code = 404


class ConflictError(ServiceError):
    """The request is valid but conflicts with current state (e.g. publishing an
    empty form)."""

    status_code = 409


class ValidationError(ServiceError):
    """Submitted data failed validation. ``errors`` maps question id -> message."""

    status_code = 422

    def __init__(self, message: str, errors: dict[str, str] | None = None):
        super().__init__(message)
        self.errors = errors or {}
