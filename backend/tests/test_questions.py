"""Tests for the questions API (add, update, delete, reorder)."""
from __future__ import annotations

API = "/api/v1"


def _new_form(client, title="Form"):
    return client.post(f"{API}/forms", json={"title": title}).json()


def _add(client, form_id, type_="short_text", **kw):
    payload = {"type": type_, **kw}
    return client.post(f"{API}/forms/{form_id}/questions", json=payload)


def test_add_question_appends_with_position(client):
    form = _new_form(client)
    q1 = _add(client, form["id"], title="First").json()
    q2 = _add(client, form["id"], title="Second").json()
    assert q1["position"] == 0
    assert q2["position"] == 1

    detail = client.get(f"{API}/forms/{form['id']}").json()
    assert [q["title"] for q in detail["questions"]] == ["First", "Second"]


def test_add_choice_question_persists_options(client):
    form = _new_form(client)
    resp = _add(
        client,
        form["id"],
        type_="multiple_choice",
        title="Pick one",
        options={"choices": ["A", "B", "C"]},
    )
    assert resp.status_code == 201
    assert resp.json()["options"]["choices"] == ["A", "B", "C"]


def test_update_question(client):
    form = _new_form(client)
    q = _add(client, form["id"], title="Old").json()
    resp = client.patch(
        f"{API}/questions/{q['id']}", json={"title": "New", "required": True}
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["title"] == "New"
    assert body["required"] is True


def test_delete_question_renumbers_positions(client):
    form = _new_form(client)
    q1 = _add(client, form["id"], title="A").json()
    q2 = _add(client, form["id"], title="B").json()
    q3 = _add(client, form["id"], title="C").json()

    assert client.delete(f"{API}/questions/{q2['id']}").status_code == 204

    detail = client.get(f"{API}/forms/{form['id']}").json()
    positions = [(q["title"], q["position"]) for q in detail["questions"]]
    assert positions == [("A", 0), ("C", 1)]


def test_reorder_questions(client):
    form = _new_form(client)
    q1 = _add(client, form["id"], title="A").json()
    q2 = _add(client, form["id"], title="B").json()
    q3 = _add(client, form["id"], title="C").json()

    resp = client.put(
        f"{API}/forms/{form['id']}/questions/order",
        json={"question_ids": [q3["id"], q1["id"], q2["id"]]},
    )
    assert resp.status_code == 200
    assert [q["title"] for q in resp.json()["questions"]] == ["C", "A", "B"]


def test_reorder_rejects_non_permutation(client):
    form = _new_form(client)
    q1 = _add(client, form["id"], title="A").json()
    resp = client.put(
        f"{API}/forms/{form['id']}/questions/order",
        json={"question_ids": [q1["id"], "bogus"]},
    )
    assert resp.status_code == 422
