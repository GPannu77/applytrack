"""Load database settings from the backend-local environment file."""
import os
from pathlib import Path
from dotenv import load_dotenv

# Resolve .env beside this file so startup works from any current directory.
load_dotenv(Path(__file__).resolve().parent / ".env")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "3306"))
DB_NAME = os.getenv("DB_NAME", "applytrack")
_missing = [name for name in ("DB_USER", "DB_PASSWORD") if not os.getenv(name)]
if _missing:
    raise RuntimeError(
        f"Missing required environment variable(s): {', '.join(_missing)}. "
        "Copy .env.example to .env and fill in the required values."
    )
DB_USER = os.environ["DB_USER"]
DB_PASSWORD = os.environ["DB_PASSWORD"]
