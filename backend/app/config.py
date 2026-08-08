import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    """
    Application configuration settings loaded from environment variables or .env file.
    """
    # Server
    project_name: str = "FitSense AI"
    api_v1_str: str = "/api/v1"
    environment: str = "development"
    port: int = 8000
    
    # Security
    secret_key: str = "placeholder-secret-key-for-dev-only" # Should be overridden in .env
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # Database
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/fitsense"
    
    # File Storage
    upload_dir: str = "./uploads"

    # AI Models threshold
    min_confidence_threshold: float = 0.85

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False
    )

def get_settings() -> Settings:
    """
    Dependency injection for settings.
    """
    return Settings()

settings = get_settings()

# Ensure upload directory exists
os.makedirs(settings.upload_dir, exist_ok=True)
