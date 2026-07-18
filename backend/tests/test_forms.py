"""Tests for the creator-side forms CRUD API."""
from __future__ import annotations

API = "/api/v1"


def test_create_and_get_form(client):
    resp = client.post(f"{API}/forms", json={"title": "Feedback"})
    assert resp.status_code == 201
    form = resp.json()
    assert form["title"] == "Feedback"
    assert form["status"] == "draft"
    assert form["public_id"] is None
    assert form["questions"] == []

    got = client.get(f"{API}/forms/{form['id']}")
    assert got.status_code == 200
    assert got.json()["id"] == form["id"]


def test_list_forms_includes_counts(client):
    client.post(f"{API}/forms", json={"title": "A"})
    client.post(f"{API}/forms", json={"title": "B"})
    resp = client.get(f"{API}/forms")
    assert resp.status_code == 200
    forms = resp.json()
    assert len(forms) == 2
    assert {"question_count", "response_count"} <= forms[0].keys()
    assert all(f["question_count"] == 0 and f["response_count"] == 0 for f in forms)


def test_update_form_title(client):
    form = client.post(f"{API}/forms", json={"title": "Old"}).json()
    resp = client.patch(f"{API}/forms/{form['id']}", json={"title": "New"})
    assert resp.status_code == 200
    assert resp.json()["title"] == "New"


def test_delete_form(client):
    form = client.post(f"{API}/forms", json={"title": "Temp"}).json()
    assert client.delete(f"{API}/forms/{form['id']}").status_code == 204
    assert client.get(f"{API}/forms/{form['id']}").status_code == 404


def test_duplicate_form_is_independent_draft(client):
    form = client.post(f"{API}/forms", json={"title": "Original"}).json()
    resp = client.post(f"{API}/forms/{form['id']}/duplicate")
    assert resp.status_code == 201
    copy = resp.json()
    assert copy["id"] != form["id"]
    assert copy["title"] == "Original (copy)"
    assert copy["status"] == "draft"


def test_get_missing_form_returns_404(client):
    assert client.get(f"{API}/forms/does-not-exist").status_code == 404
