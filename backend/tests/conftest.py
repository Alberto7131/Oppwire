from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from oppwire.config import Config
from oppwire.main import create_app

ADMIN = "test-admin-token"
EXT_ID = "abcdefghijklmnopabcdefghijklmnop"


@pytest.fixture
def config(tmp_path):
    return Config(data_dir=tmp_path, extension_id=EXT_ID)


@pytest.fixture
def app(config):
    return create_app(config, ADMIN)


@pytest.fixture
def client(app):
    with TestClient(app, base_url="http://127.0.0.1") as c:
        yield c


@pytest.fixture
def admin():
    return {"Authorization": f"Bearer {ADMIN}"}


@pytest.fixture
def device_token(client, admin):
    code = client.post("/admin/pairing-code", headers=admin).json()["code"]
    return client.post("/pair", json={"code": code, "device_name": "laptop"}).json()["token"]


@pytest.fixture
def dev(device_token):
    return {"Authorization": f"Bearer {device_token}"}


def make_post(i: int = 1, **kw):
    return {"source": "x", "native_id": str(i), "author": "alice", "text": f"post {i}",
            "url": f"https://x.com/alice/status/{i}", "extractor_version": "1", **kw}
