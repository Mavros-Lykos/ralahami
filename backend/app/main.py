"""FastAPI application factory for Ralahami Civic Companion."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import admin, chat, feedback, health, processes, transparency


def create_app() -> FastAPI:
    application = FastAPI(title=settings.app_name, version=settings.app_version)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins + ["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.include_router(health.router)
    application.include_router(chat.router)
    application.include_router(processes.router)
    application.include_router(transparency.router)
    application.include_router(feedback.router)
    application.include_router(admin.router)
    return application


app = create_app()
