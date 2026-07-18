"""Tests for the publish flow and the public form endpoint."""
from __future__ import annotations

API = "/api/v1"


def _form_with_question(client):
    form = client.post(f"{API}/forms", json={"title": "Survey"}).json()
    client.post(
        f"{API}/forms/{form['id']}/questions",
        json={"type": "short_text", "title": "Your name?"},
    )
    return form


def test_cannot_publish_empty_form(client):
    form = client.post(f"{API}/forms", json={"title": "Empty"}).json()
    resp = client.post(f"{API}/forms/{form['id']}/publish")
    assert resp.status_code == 409


def test_publish_assigns_public_id(client):
    form = _form_with_question(client)
    resp = client.post(f"{API}/forms/{form['id']}/publish")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "published"
    assert body["public_id"]


def test_public_form_only_visible_when_published(client):
    form = _form_with_question(client)
    published = client.post(f"{API}/forms/{form['id']}/publish").json()
    public_id = published["public_id"]

    # Reachable while published.
    assert client.get(f"{API}/public/forms/{public_id}").status_code == 200

    # Unpublishing hides it but keeps the slug.
    unpub = client.post(f"{API}/forms/{form['id']}/unpublish").json()
    assert unpub["public_id"] == public_id
    assert client.get(f"{API}/public/forms/{public_id}").status_code == 404

    # Republishing restores the same slug and visibility.
    republished = client.post(f"{API}/forms/{form['id']}/publish").json()
    assert republished["public_id"] == public_id
    assert client.get(f"{API}/public/forms/{public_id}").status_code == 200


def test_public_form_unknown_slug_404(client):
    assert client.get(f"{API}/public/forms/nope").status_code == 404
