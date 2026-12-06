from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Complaint
from app.schemas.complaint import ComplaintResponse, ComplaintStatusUpdate, TranscriptResponse
from app.services.audio_storage import (
    AudioStorageError,
    AudioValidationError,
    remove_stored_audio,
    resolve_stored_audio,
    safe_download_filename,
    store_upload,
)
from app.services.transcription import TranscriptionError, transcribe_audio
from app.services.complaint_analysis import (
    AnalysisConfigurationError,
    AnalysisInProgressError,
    AnalysisOutputError,
    AnalysisPersistenceError,
    AnalysisProviderError,
    ComplaintNotFoundError,
    TranscriptionIncompleteError,
    analyze_complaint,
)

router = APIRouter(prefix="/complaints", tags=["complaints"])


@router.get("", response_model=list[ComplaintResponse])
def list_complaints(db: Session = Depends(get_db)) -> list[Complaint]:
    """List persisted complaints, grouped consistently by product and category."""
    statement = select(Complaint).order_by(
        func.lower(func.coalesce(Complaint.product, "")),
        func.lower(func.coalesce(Complaint.category, "")),
        Complaint.created_at.desc(),
    )
    try:
        return list(db.scalars(statement).all())
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="The complaint database is unavailable.") from exc


@router.patch("/{complaint_id}/status", response_model=ComplaintResponse)
def update_complaint_status(
    complaint_id: UUID,
    payload: ComplaintStatusUpdate,
    db: Session = Depends(get_db),
) -> Complaint:
    complaint = _get_complaint(db, complaint_id)
    complaint.status = payload.status
    try:
        db.commit()
        db.refresh(complaint)
        return complaint
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail="The complaint status could not be saved.") from exc


@router.post("/{complaint_id}/analyze", response_model=ComplaintResponse)
def analyze_existing_complaint(complaint_id: UUID, db: Session = Depends(get_db)) -> Complaint:
    try:
        return analyze_complaint(db, complaint_id)
    except ComplaintNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except TranscriptionIncompleteError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except AnalysisInProgressError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except AnalysisConfigurationError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except AnalysisOutputError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except AnalysisProviderError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except AnalysisPersistenceError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.post("/upload", response_model=ComplaintResponse, status_code=201)
async def upload_complaint(
    file: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
) -> Complaint:
    if file is None:
        raise HTTPException(status_code=400, detail="Multipart form field 'file' is required.")

    try:
        stored_audio = await store_upload(file)
    except AudioValidationError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc
    except AudioStorageError as exc:
        raise HTTPException(status_code=500, detail="Unable to store the uploaded audio.") from exc

    complaint = Complaint(
        original_filename=file.filename,
        audio_path=stored_audio.relative_path,
        audio_content_type=stored_audio.content_type,
        audio_size_bytes=stored_audio.size_bytes,
        processing_status="pending",
        analysis_status="not_started",
        status="Pending",
    )
    try:
        with db.begin():
            db.add(complaint)
            db.flush()
    except SQLAlchemyError as exc:
        db.rollback()
        remove_stored_audio(stored_audio.relative_path)
        raise HTTPException(status_code=503, detail="The complaint could not be saved to the database.") from exc
    except Exception as exc:
        db.rollback()
        remove_stored_audio(stored_audio.relative_path)
        raise HTTPException(status_code=500, detail="The complaint could not be saved.") from exc

    try:
        complaint.processing_status = "processing"
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail="The complaint was saved, but processing could not start.") from exc

    try:
        result = await transcribe_audio(resolve_stored_audio(stored_audio.relative_path))
        complaint.detected_language = result.detected_language
        complaint.language_probability = result.language_probability
        complaint.audio_duration_seconds = result.duration_seconds
        if result.transcript:
            complaint.transcript = result.transcript
            complaint.processing_status = "completed"
            complaint.error_message = None
        else:
            complaint.transcript = None
            complaint.processing_status = "failed"
            complaint.error_message = "No speech could be recognized in this recording."
    except TranscriptionError as exc:
        complaint.processing_status = "failed"
        complaint.error_message = str(exc)
    except Exception:
        complaint.processing_status = "failed"
        complaint.error_message = "Transcription failed unexpectedly. Please try again later."

    try:
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail="The complaint was saved, but transcription results could not be saved.") from exc
    return complaint


@router.get("/{complaint_id}/audio", response_class=FileResponse)
def get_complaint_audio(
    complaint_id: UUID,
    db: Session = Depends(get_db),
) -> FileResponse:
    complaint = _get_complaint(db, complaint_id)
    if not complaint.audio_path:
        raise HTTPException(status_code=404, detail="Audio file not found.")

    try:
        path = resolve_stored_audio(complaint.audio_path)
    except (OSError, ValueError):
        raise HTTPException(status_code=404, detail="Audio file not found.") from None
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Audio file not found.")

    return FileResponse(
        path=path,
        media_type=complaint.audio_content_type or "application/octet-stream",
        filename=safe_download_filename(complaint.original_filename or "audio"),
        content_disposition_type="inline",
    )


@router.get("/{complaint_id}", response_model=ComplaintResponse)
def get_complaint(
    complaint_id: UUID,
    db: Session = Depends(get_db),
) -> Complaint:
    return _get_complaint(db, complaint_id)


@router.get("/{complaint_id}/transcript", response_model=TranscriptResponse)
def get_complaint_transcript(
    complaint_id: UUID,
    db: Session = Depends(get_db),
) -> Complaint:
    return _get_complaint(db, complaint_id)


def _get_complaint(db: Session, complaint_id: UUID) -> Complaint:
    try:
        complaint = db.get(Complaint, complaint_id)
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="The complaint database is unavailable.") from exc
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    return complaint
