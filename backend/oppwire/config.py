"""Config: defaults < <data_dir>/config.json < environment. Host is fixed to loopback."""
from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path

HOST = "127.0.0.1"
DEFAULT_PORT = 47821
DEFAULT_TAURI_ORIGINS = ("tauri://localhost", "http://tauri.localhost", "https://tauri.localhost")


@dataclass(frozen=True)
class Config:
    port: int = DEFAULT_PORT
    data_dir: Path = Path.home() / ".oppwire"
    extension_id: str | None = None
    tauri_origins: tuple[str, ...] = DEFAULT_TAURI_ORIGINS
    allowed_hosts: tuple[str, ...] = ("127.0.0.1", "localhost")
    run_worker: bool = True

    @property
    def db_url(self) -> str:
        return f"sqlite:///{self.data_dir / 'oppwire.db'}"

    @property
    def cors_origins(self) -> list[str]:
        origins = list(self.tauri_origins)
        if self.extension_id:
            origins.append(f"chrome-extension://{self.extension_id}")
        return origins


def load_config(env: dict[str, str] | None = None) -> Config:
    env = os.environ if env is None else env
    data_dir = Path(env.get("OPPWIRE_DATA_DIR") or Path.home() / ".oppwire")
    file_cfg: dict = {}
    cfg_path = data_dir / "config.json"
    if cfg_path.exists():
        file_cfg = json.loads(cfg_path.read_text())

    port = int(env.get("OPPWIRE_PORT") or file_cfg.get("port") or DEFAULT_PORT)
    if not 1024 <= port <= 65535:
        raise ValueError(f"port out of range: {port}")
    return Config(
        port=port,
        data_dir=data_dir,
        extension_id=env.get("OPPWIRE_EXTENSION_ID") or file_cfg.get("extension_id") or None,
        tauri_origins=tuple(file_cfg.get("tauri_origins") or DEFAULT_TAURI_ORIGINS)
        + ((env["OPPWIRE_DEV_ORIGIN"],) if env.get("OPPWIRE_DEV_ORIGIN") else ()),  # `tauri dev` serves the UI from vite
    )
