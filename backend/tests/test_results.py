"""Tests for the results endpoints (list, detail, stats)."""
from __future__ import annotations

API = "/api/v1"


def _published_form(client):
    form = client.post(f"{API}/forms", json={"title": "Poll"}).json()
    rating = client.post(
        f"{API}/forms/{form['id']}/questions",
        json={"type": "rating", "title": "Rate us", "options": {"steps": 5}},
    ).json()
    choice = client.post(
        f"{API}/forms/{form['id']}/questions",
        json={
            "type": "multiple_choice",
            "title": "Pick",
            "options": {"choices": ["A", "B"]},
        },
    ).json()
    public_id = client.post(f"{API}/forms/{form['id']}/publish").json()["public_id"]
    return form, public_id, rating, choice


def _submit(client, public_id, rating, choice, r_val, c_val):
    return client.post(
        f"{API}/public/forms/{public_id}/responses",
        json={
            "answers": [
                {"question_id": rating["id"], "value": r_val},
                {"question_id": choice["id"], "value": c_val},
            ]
        },
    )


def test_list_and_get_response(client):
    form, public_id, rating, choice = _published_form(client)
    _submit(client, public_id, rating, choice, 5, "A")
    _submit(client, public_id, rating, choice, 3, "B")

    listing = client.get(f"{API}/forms/{form['id']}/responses").json()
    assert listing["total"] == 2
    assert len(listing["items"]) == 2

    response_id = listing["items"][0]["id"]
    detail = client.get(f"{API}/forms/{form['id']}/responses/{response_id}").json()
    assert len(detail["answers"]) == 2


def test_export_responses_csv(client):
    form, public_id, rating, choice = _published_form(client)
    _submit(client, public_id, rating, choice, 5, "A")
    _submit(client, public_id, rating, choice, 3, "B")

    resp = client.get(f"{API}/forms/{form['id']}/responses.csv")
    assert resp.status_code == 200
    assert resp.headers["content-type"].startswith("text/csv")
    lines = [line for line in resp.text.splitlines() if line.strip()]
    # Header + 2 response rows.
    assert len(lines) == 3
    assert "Rate us" in lines[0] and "Pick" in lines[0]


def test_stats_aggregate_choices_and_ratings(client):
    form, public_id, rating, choice = _published_form(client)
    _submit(client, public_id, rating, choice, 5, "A")
    _submit(client, public_id, rating, choice, 3, "A")
    _submit(client, public_id, rating, choice, 4, "B")

    stats = client.get(f"{API}/forms/{form['id']}/stats").json()
    assert stats["response_count"] == 3

    by_id = {q["question_id"]: q for q in stats["questions"]}
    rating_stats = by_id[rating["id"]]
    assert rating_stats["average"] == 4.0
    assert rating_stats["minimum"] == 3
    assert rating_stats["maximum"] == 5

    choice_stats = by_id[choice["id"]]
    counts = {c["label"]: c["count"] for c in choice_stats["choices"]}
    assert counts == {"A": 2, "B": 1}
