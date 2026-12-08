"""FastAPI application factory for Ralahami Civic Companion."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import admin, chat, feedback, health, processes, transparency
from app.services.rate_limit import RateLimitMiddleware
from app.services.security_headers import SecurityHeadersMiddleware


def create_app() -> FastAPI:
    settings.assert_industry_ready()
    docs_url = None if settings.app_env.lower() == "production" else "/docs"
    redoc_url = None if settings.app_env.lower() == "production" else "/redoc"
    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        docs_url=docs_url,
        redoc_url=redoc_url,
    )
    application.add_middleware(SecurityHeadersMiddleware)
    application.add_middleware(RateLimitMiddleware)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "X-Admin-Token"],
    )
    application.include_router(health.router)
    application.include_router(chat.router)
    application.include_router(processes.router)
    application.include_router(transparency.router)
    application.include_router(feedback.router)
    application.include_router(admin.public_router)
    application.include_router(admin.router)
    return application


app = create_app()
