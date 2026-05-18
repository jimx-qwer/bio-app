import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET", "")
    FLASK_ENV = os.getenv("FLASK_ENV", "development")
    FLASK_PORT = int(os.getenv("FLASK_PORT", "5000"))
    ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
