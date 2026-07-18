"""Tests for response submission and server-side answer validation."""
from __future__ import annotations

API = "/api/v1"


def _published_form(client, questions):
    form = client.post(f"{API}/forms", json={"title": "Survey"}).json()
    ids = {}
    for key, payload in questions.items():
        q = client.post(f"{API}/forms/{form['id']}/questions", json=payload).json()
        ids[key] = q["id"]
    published = client.post(f"{API}/forms/{form['id']}/publish").json()
    return form, published["public_id"], ids


def test_submit_valid_response(client):
    _form, public_id, ids = _published_form(
        client,
        {
            "name": {"type": "short_text", "title": "Name", "required": True},
            "email": {"type": "email", "title": "Email", "required": True},
            "rating": {"type": "rating", "title": "Rate", "options": {"steps": 5}},
        },
    )
    resp = client.post(
        f"{API}/public/forms/{public_id}/responses",
        json={
            "answers": [
                {"question_id": ids["name"], "value": "Ada"},
                {"question_id": ids["email"], "value": "ada@example.com"},
                {"question_id": ids["rating"], "value": 4},
            ]
        },
    )
    assert resp.status_code == 201
    assert resp.json()["id"]


def test_required_field_missing_is_422(client):
    _form, public_id, ids = _published_form(
        client, {"name": {"type": "short_text", "title": "Name", "required": True}}
    )
    resp = client.post(
        f"{API}/public/forms/{public_id}/responses", json={"answers": []}
    )
    assert resp.status_code == 422
    assert ids["name"] in resp.json()["errors"]


def test_invalid_email_is_422(client):
    _form, public_id, ids = _published_form(
        client, {"email": {"type": "email", "title": "Email", "required": True}}
    )
    resp = client.post(
        f"{API}/public/forms/{public_id}/responses",
        json={"answers": [{"question_id": ids["email"], "value": "not-an-email"}]},
    )
    assert resp.status_code == 422
    assert ids["email"] in resp.json()["errors"]


def test_number_out_of_range_is_422(client):
    _form, public_id, ids = _published_form(
        client,
        {"age": {"type": "number", "title": "Age", "options": {"min": 0, "max": 120}}},
    )
    resp = client.post(
        f"{API}/public/forms/{public_id}/responses",
        json={"answers": [{"question_id": ids["age"], "value": 999}]},
    )
    assert resp.status_code == 422


def test_choice_must_be_valid_option(client):
    _form, public_id, ids = _published_form(
        client,
        {
            "color": {
                "type": "multiple_choice",
                "title": "Color",
                "options": {"choices": ["Red", "Blue"]},
            }
        },
    )
    resp = client.post(
        f"{API}/public/forms/{public_id}/responses",
        json={"answers": [{"question_id": ids["color"], "value": "Green"}]},
    )
    assert resp.status_code == 422


def test_cannot_submit_to_unpublished_form(client):
    form = client.post(f"{API}/forms", json={"title": "Draft"}).json()
    client.post(
        f"{API}/forms/{form['id']}/questions",
        json={"type": "short_text", "title": "Q"},
    )
    # Never published -> no public_id, so submission by any slug 404s.
    resp = client.post(
        f"{API}/public/forms/whatever/responses",
        json={"answers": []},
    )
    assert resp.status_code == 404
