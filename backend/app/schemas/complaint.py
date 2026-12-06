from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ComplaintResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    original_filename: str
    audio_content_type: str
    audio_size_bytes: int
    processing_status: str
    analysis_status: str
    status: str
    transcript: str | None = None
    detected_language: str | None = None
    language_probability: float | None = None
    audio_duration_seconds: float | None = None
    error_message: str | None = None
    product: str | None = None
    category: str | None = None
    summary: str | None = None
    priority: str | None = None
    analysis_error: str | None = None
    analyzed_at: datetime | None = None
    created_at: datetime
    updated_at: datetime


class TranscriptResponse(BaseModel):
    id: UUID
    transcript: str | None
    processing_status: str
    detected_language: str | None
    language_probability: float | None
    audio_duration_seconds: float | None
    error_message: str | None


class ComplaintStatusUpdate(BaseModel):
    status: Literal["Pending", "In Progress", "Resolved"]
