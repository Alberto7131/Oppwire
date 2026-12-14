from __future__ import annotations

import os
import secrets
import sys
import threading

import uvicorn

from .config import load_config
from .lifetime import bind, watch
from .logging_setup import setup_logging
from .main import create_app


def main() -> None:
    setup_logging()
    config = load_config()
    try:
        sock = bind(config.port)  # before anything else: a second copy must not migrate or start workers
    except OSError:
        print(f"OPPWIRE_ERROR=Port {config.port} is already in use. Another copy of Oppwire may be running.", flush=True)
        raise SystemExit(1) from None
    admin_token = secrets.token_urlsafe(32)
    server = uvicorn.Server(uvicorn.Config(create_app(config, admin_token), log_config=None, access_log=False))
    if os.environ.get("OPPWIRE_EXIT_WITH_PARENT") == "1":
        threading.Thread(target=watch, args=(sys.stdin.buffer.raw, lambda: setattr(server, "should_exit", True), lambda: os._exit(0)),
                         daemon=True).start()
    # The one and only place the token is emitted; Tauri reads this line from the sidecar's stdout.
    print(f"OPPWIRE_ADMIN_TOKEN={admin_token}", flush=True)
    server.run(sockets=[sock])


if __name__ == "__main__":
    main()
