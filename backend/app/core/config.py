"""Application configuration loaded strictly from environment variables."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings for SHIFTGUARD backend."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    app_name: str = "SHIFTGUARD"
    api_v1_prefix: str = "/api/v1"
    log_level: str = "INFO"

    database_url: str = "sqlite:///./shiftguard_demo.db"

    jwt_secret_key: str = "dev-only-change-before-running"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 60
    enable_mock_otp: bool = True
    mock_otp_code: str = "123456"

    weather_provider: str = "open_meteo"
    open_meteo_base_url: str = "https://api.open-meteo.com/v1"
    weather_cache_ttl_seconds: int = 10800

    llm_provider: str = "mock"
    llm_api_key: str = ""
    assistant_max_words: int = 120

    forecast_ewma_alpha: float = 0.3
    risk_high_runway_days: float = 3.0
    risk_medium_runway_days: float = 7.0
    savings_surplus_share: float = 0.10


settings = Settings()
