from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"
    frontend_origins: str = "http://localhost:3000"
    rate_limit_requests: int = 20
    rate_limit_window_seconds: int = 60
    max_message_length: int = 4000

    model_config = SettingsConfigDict(env_file=(".env", "backend/.env"), extra="ignore", case_sensitive=False)

    @property
    def origins(self) -> list[str]:
        return [origin.strip() for origin in self.frontend_origins.split(",") if origin.strip()]

    @property
    def has_openai_key(self) -> bool:
        return bool(self.openai_api_key.strip())


@lru_cache
def get_settings() -> Settings:
    return Settings()
