from __future__ import annotations

import secrets
import sys

import uvicorn

from .config import HOST, load_config
from .logging_setup import setup_logging
from .main import create_app


def main() -> None:
    setup_logging()
    config = load_config()
    admin_token = secrets.token_urlsafe(32)
    app = create_app(config, admin_token)
    # The one and only place the token is emitted; Tauri reads this line from the sidecar's stdout.
    print(f"OPPWIRE_ADMIN_TOKEN={admin_token}", flush=True)
    uvicorn.run(app, host=HOST, port=config.port, log_config=None, access_log=False)


if __name__ == "__main__":
    sys.exit(main())
