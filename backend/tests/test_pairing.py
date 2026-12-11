from datetime import timedelta

from sqlalchemy import update

from oppwire.db import utcnow
from oppwire.models import PairingCode


def test_code_generation_is_admin_only(client, admin):
    assert client.post("/admin/pairing-code").status_code == 401
    assert client.post("/admin/pairing-code", headers={"Authorization": "Bearer nope"}).status_code == 401
    r = client.post("/admin/pairing-code", headers=admin)
    assert r.status_code == 200
    assert len(r.json()["code"]) == 6 and r.json()["code"].isdigit()


def test_pair_succeeds_and_stores_only_hash(client, admin, app):
    code = client.post("/admin/pairing-code", headers=admin).json()["code"]
    token = client.post("/pair", json={"code": code, "device_name": "d"}).json()["token"]
    devices = client.get("/admin/devices", headers=admin).json()
    assert [d["name"] for d in devices] == ["d"]
    assert "token_hash" not in devices[0] and token not in str(devices)
    from oppwire.models import Device
    with app.state.session_factory() as s:
        assert s.query(Device).one().token_hash != token


def test_code_is_single_use(client, admin):
    code = client.post("/admin/pairing-code", headers=admin).json()["code"]
    assert client.post("/pair", json={"code": code, "device_name": "a"}).status_code == 200
    assert client.post("/pair", json={"code": code, "device_name": "b"}).status_code == 400


def test_code_expires(client, admin, app):
    code = client.post("/admin/pairing-code", headers=admin).json()["code"]
    with app.state.session_factory() as s:
        s.execute(update(PairingCode).values(expires_at=utcnow() - timedelta(seconds=1)))
        s.commit()
    assert client.post("/pair", json={"code": code, "device_name": "a"}).status_code == 400


def test_bad_code_and_malformed_code(client):
    assert client.post("/pair", json={"code": "000000", "device_name": "a"}).status_code == 400
    assert client.post("/pair", json={"code": "12", "device_name": "a"}).status_code == 422


def test_brute_force_is_rate_limited(client, admin):
    code = client.post("/admin/pairing-code", headers=admin).json()["code"]
    wrong = "000000" if code != "000000" else "111111"
    statuses = [client.post("/pair", json={"code": wrong, "device_name": "a"}).status_code for _ in range(5)]
    assert statuses == [400] * 5
    # locked out: even the correct code is refused until the window passes
    r = client.post("/pair", json={"code": code, "device_name": "a"})
    assert r.status_code == 429 and r.headers["retry-after"] == "60"


def test_lockout_lifts_after_window(client, admin, app):
    code = client.post("/admin/pairing-code", headers=admin).json()["code"]
    wrong = "000000" if code != "000000" else "111111"
    for _ in range(5):
        client.post("/pair", json={"code": wrong, "device_name": "a"})
    app.state.pair_limiter.hits.clear()  # equivalent to 60s passing; the window maths is covered below
    assert client.post("/pair", json={"code": code, "device_name": "a"}).status_code == 200


def test_limiter_window():
    from oppwire.deps import FailureLimiter
    now = [0.0]
    lim = FailureLimiter(limit=5, window=60, clock=lambda: now[0])
    for _ in range(5):
        lim.fail()
    assert lim.blocked()
    now[0] = 60.1
    assert not lim.blocked()


def test_non_loopback_host_rejected(app):
    from fastapi.testclient import TestClient
    with TestClient(app, base_url="http://evil.example") as c:
        assert c.get("/health").status_code == 400
