from sqlalchemy import select

from conftest import make_post
from oppwire.db import utcnow
from oppwire.models import Classification


def _seed(client, dev, n=5):
    posts = [make_post(i, source="x" if i % 2 else "linkedin", text=f"hello world {i}") for i in range(n)]
    client.post("/ingest", json={"posts": posts}, headers=dev)


def test_admin_only(client, dev):
    assert client.get("/admin/posts").status_code == 401
    assert client.get("/admin/posts", headers=dev).status_code == 401
    assert client.get("/admin/extensions", headers=dev).status_code == 401


def test_keyset_pagination_covers_everything_once(client, dev, admin):
    for i in range(7):  # separate requests -> distinct ingested_at
        client.post("/ingest", json={"posts": [make_post(i)]}, headers=dev)
    client.post("/ingest", json={"posts": [make_post(i) for i in range(10, 16)]}, headers=dev)  # same-timestamp batch
    seen, cursor = [], None
    while True:
        r = client.get("/admin/posts", params={"limit": 4, **({"cursor": cursor} if cursor else {})}, headers=admin).json()
        seen += [p["id"] for p in r["items"]]
        cursor = r["next_cursor"]
        if not cursor:
            break
    assert len(seen) == len(set(seen)) == 13


def test_filters(client, dev, admin, app):
    _seed(client, dev)
    assert len(client.get("/admin/posts", params={"source": "linkedin"}, headers=admin).json()["items"]) == 3
    assert len(client.get("/admin/posts", params={"q": "world 3"}, headers=admin).json()["items"]) == 1
    assert client.get("/admin/posts", params={"q": "%"}, headers=admin).json()["items"] == []  # LIKE wildcard escaped
    items = client.get("/admin/posts", headers=admin).json()["items"]
    with app.state.session_factory() as s:
        s.add(Classification(post_id=items[0]["id"], provider="builtin", category="event", priority=4,
                             summary="s", tags=[], confidence=0.9, created_at=utcnow(), is_current=True))
        s.commit()
    got = client.get("/admin/posts", params={"category": "event", "min_priority": 4}, headers=admin).json()["items"]
    assert [p["id"] for p in got] == [items[0]["id"]] and got[0]["classification"]["category"] == "event"
    assert client.get("/admin/posts", params={"min_priority": 5}, headers=admin).json()["items"] == []
    assert client.get("/admin/posts", params={"min_priority": 9}, headers=admin).status_code == 422
    assert client.get("/admin/posts", params={"cursor": "garbage"}, headers=admin).status_code == 400
