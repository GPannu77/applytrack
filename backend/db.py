"""Create MySQL connections for the application."""
import mysql.connector
import config


def get_connection():
    """Return a new database connection; the caller must close it."""
    return mysql.connector.connect(
        host=config.DB_HOST, port=config.DB_PORT, database=config.DB_NAME,
        user=config.DB_USER, password=config.DB_PASSWORD,
        connection_timeout=5, charset="utf8mb4",
    )
