"""Application configuration for the Ralahami civic companion backend."""

from typing import ClassVar

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings loaded from environment variables or .env file."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Ralahami Civic Companion API"
    app_version: str = "1.0.0"

    gemini_api_key: str = ""
    gemini_lite_model: str = "gemini-2.5-flash-lite"
    gemini_fast_model: str = "gemini-3.5-flash"
    gemini_pro_model: str = "gemini-3.8-flash"
    gemini_lite_backups: str = "gemini-3.1-flash-lite,gemini-3.5-flash-lite,gemini-flash-lite-latest"
    gemini_fast_backups: str = "gemini-2.5-flash-lite,gemini-3.6-flash,gemini-flash-latest"
    gemini_pro_backups: str = "gemini-3.5-flash,gemini-3.7-flash,gemini-pro-latest"
    skip_llm_for_catalog_defaults: bool = True
    model_cache_ttl_seconds: int = 21600
    model_cooldown_seconds: int = 60

    firebase_credentials_path: str = ""
    firestore_project_id: str = ""

    allowed_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    data_dir: str = "./data_store"
    admin_token: str = "ralahami-civic-admin"
    admin_bootstrap_username: str = "desk"
    admin_bootstrap_password: str = "desk-local-only"
    admin_session_hours: int = 12
    app_env: str = "development"

    _UNSAFE_ADMIN_TOKENS: ClassVar[set[str]] = {
        "",
        "ralahami-civic-admin",
        "change-me",
        "replace-with-a-long-random-token",
    }
    _UNSAFE_BOOTSTRAP_PASSWORDS: ClassVar[set[str]] = {
        "",
        "desk-local-only",
        "password",
        "admin",
        "change-me",
    }

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    def assert_industry_ready(self) -> None:
        """Refuse a production boot that still has the public dev token or an open origin list."""
        if self.app_env.lower() != "production":
            return
        if self.admin_token in self._UNSAFE_ADMIN_TOKENS or len(self.admin_token) < 24:
            raise RuntimeError("Set a unique ADMIN_TOKEN of at least 24 characters before production.")
        if self.admin_bootstrap_password in self._UNSAFE_BOOTSTRAP_PASSWORDS or len(self.admin_bootstrap_password) < 12:
            raise RuntimeError("Set ADMIN_BOOTSTRAP_PASSWORD to a unique value of at least 12 characters before production.")
        origins = self.cors_origins
        if not origins or "*" in origins or any(origin.startswith("http://") for origin in origins):
            raise RuntimeError("Production ALLOWED_ORIGINS must be an explicit https list.")


settings = Settings()

