from collections.abc import Generator

from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings


class Base(DeclarativeBase):
    pass


engine = create_engine(settings.database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db() -> Generator[Session, None, None]:
    with SessionLocal() as session:
        yield session


def ensure_transcription_columns() -> None:
    """Add transcription metadata to databases initialized before Milestone 3."""
    additions = {
        "detected_language": "VARCHAR(32)",
        "language_probability": "DOUBLE PRECISION",
        "audio_duration_seconds": "DOUBLE PRECISION",
    }
    with engine.begin() as connection:
        existing = {column["name"] for column in inspect(connection).get_columns("complaints")}
        for column_name, column_type in additions.items():
            if column_name not in existing:
                connection.execute(
                    text(f"ALTER TABLE complaints ADD COLUMN {column_name} {column_type}")
                )


def ensure_analysis_columns() -> None:
    """Add Gemini analysis fields to existing complaint tables without data loss."""
    additions = {
        "product": "VARCHAR(255)",
        "category": "VARCHAR(100)",
        "summary": "TEXT",
        "priority": "VARCHAR(32)",
        "analysis_error": "TEXT",
        "analyzed_at": "TIMESTAMP WITH TIME ZONE",
    }
    with engine.begin() as connection:
        existing = {column["name"] for column in inspect(connection).get_columns("complaints")}
        for column_name, column_type in additions.items():
            if column_name not in existing:
                connection.execute(text(f"ALTER TABLE complaints ADD COLUMN {column_name} {column_type}"))
