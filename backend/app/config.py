"""Application configuration for the Ralahami civic companion backend."""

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

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]


settings = Settings()

