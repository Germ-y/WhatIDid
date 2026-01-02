from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    gemini_api_key: str
    secret_key: str = "your-super-secret-key" # Change this in .env for production
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30 # Token expires in 30 minutes

    model_config = SettingsConfigDict(env_file="../.env")

settings = Settings()
