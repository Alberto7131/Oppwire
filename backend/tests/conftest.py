from __future__ import annotations

import sys

import keyring
import pytest
from fastapi.testclient import TestClient
from keyring.backend import KeyringBackend
from keyring.errors import PasswordDeleteError

from oppwire.config import Config
from oppwire.main import create_app

ADMIN = "test-admin-token"
EXT_ID = "abcdefghijklmnopabcdefghijklmnop"


class MemoryKeyring(KeyringBackend):
    priority = 99

    def __init__(self):
        self.d = {}

    def get_password(self, service, username):
        return self.d.get((service, username))

    def set_password(self, service, username, password):
        self.d[(service, username)] = password

    def delete_password(self, service, username):
        if (service, username) not in self.d:
            raise PasswordDeleteError("missing")
        del self.d[(service, username)]


@pytest.fixture(autouse=True)
def memory_keyring():
    """Tests must never touch the developer's real OS keychain."""
    kr = MemoryKeyring()
    keyring.set_keyring(kr)
    return kr


@pytest.fixture
def config(tmp_path):
    return Config(data_dir=tmp_path, extension_id=EXT_ID, run_worker=False)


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


INSTANCE = "inst-0000000000000001"


def pair_body(code: str, instance: str = INSTANCE, browser: str = "Chrome", label: str = "Work") -> dict:
    return {"code": code, "extension_instance_id": instance, "browser": browser, "profile_label": label}


def pair_extension(client, admin, instance: str = INSTANCE, label: str = "Work") -> dict:
    """Pairs one extension instance and returns the headers it must send on every request."""
    code = client.post("/admin/pairing-code", headers=admin).json()["code"]
    token = client.post("/pair", json=pair_body(code, instance, label=label)).json()["token"]
    return {"Authorization": f"Bearer {token}", "X-Oppwire-Instance": instance}


@pytest.fixture
def dev(client, admin):
    return pair_extension(client, admin)


@pytest.fixture
def device_token(dev):
    return dev["Authorization"].split(" ", 1)[1]


def make_post(i: int = 1, **kw):
    return {"source": "x", "native_id": str(i), "author": "alice", "text": f"post {i}",
            "url": f"https://x.com/alice/status/{i}", "extractor_version": "1", **kw}


@pytest.fixture
def fake_claude(tmp_path, monkeypatch):
    if sys.platform == "win32":
        pytest.skip("the fake claude is a shebang script")
    from fake_claude import FakeClaude
    fc = FakeClaude(tmp_path)
    monkeypatch.setenv("PATH", f"{fc.bin}:{__import__('os').environ['PATH']}")
    monkeypatch.setenv("FAKE_CLAUDE_DIR", str(fc.dir))
    return fc


def views(n: int):
    from oppwire.llm.base import PostView
    return [PostView(id=f"p{i}", source="x", author="a", text=f"Hackathon next week, register now {i}") for i in range(n)]
