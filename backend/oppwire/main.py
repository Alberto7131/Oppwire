from __future__ import annotations

import logging
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

from . import __version__
from .config import Config
from .db import make_engine, make_session_factory, run_migrations
from .deps import FailureLimiter
from .routes import admin, ingest, pairing

log = logging.getLogger("oppwire.http")


def create_app(config: Config, admin_token: str) -> FastAPI:
    config.data_dir.mkdir(parents=True, exist_ok=True, mode=0o700)
    engine = make_engine(config.db_url)
    run_migrations(engine)

    app = FastAPI(title="Oppwire", version=__version__, docs_url=None, redoc_url=None, openapi_url=None)
    app.state.config = config
    app.state.admin_token = admin_token
    app.state.engine = engine
    app.state.session_factory = make_session_factory(engine)
    app.state.pair_limiter = FailureLimiter(limit=5, window=60)

    # Added last = outermost: host check runs before anything else (DNS-rebinding guard).
    app.add_middleware(
        CORSMiddleware,
        allow_origins=config.cors_origins,
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=list(config.allowed_hosts))

    @app.middleware("http")
    async def access_log(request: Request, call_next):
        t0 = time.perf_counter()
        resp = await call_next(request)
        # path only: query strings can carry search text
        log.info("request", extra={"event": "http", "method": request.method, "path": request.url.path,
                                   "status": resp.status_code, "ms": round((time.perf_counter() - t0) * 1000)})
        return resp

    @app.get("/health")
    def health():
        return {"ok": True, "version": __version__}

    app.include_router(pairing.router)
    app.include_router(ingest.router)
    app.include_router(admin.router)
    return app
