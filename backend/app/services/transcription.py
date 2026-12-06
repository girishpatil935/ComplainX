import asyncio
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from pathlib import Path
from threading import Lock

from app.core.config import settings

_MODEL = None
_MODEL_LOCK = Lock()
_INFERENCE_EXECUTOR = ThreadPoolExecutor(max_workers=1, thread_name_prefix="whisper")


class TranscriptionError(Exception):
    """An expected, safe-to-display transcription failure."""


@dataclass(frozen=True)
class TranscriptionResult:
    transcript: str
    detected_language: str | None
    language_probability: float | None
    duration_seconds: float | None


def _get_model():
    global _MODEL
    if _MODEL is not None:
        return _MODEL

    with _MODEL_LOCK:
        if _MODEL is None:
            try:
                from faster_whisper import WhisperModel

                _MODEL = WhisperModel(
                    settings.whisper_model,
                    device=settings.whisper_device,
                    compute_type=settings.whisper_compute_type,
                )
            except Exception:
                raise TranscriptionError(
                    "Speech recognition is unavailable right now. Please try again later."
                ) from None
    return _MODEL


def _transcribe_sync(audio_path: str) -> TranscriptionResult:
    path = Path(audio_path)
    if not path.is_file() or path.stat().st_size == 0:
        raise TranscriptionError("The stored audio file is empty or unavailable.")

    try:
        model = _get_model()
        segments, info = model.transcribe(str(path), beam_size=5, vad_filter=True)
        completed_segments = list(segments)
        transcript = " ".join(segment.text.strip() for segment in completed_segments if segment.text.strip())
        duration = getattr(info, "duration", None)
        if duration is None and completed_segments:
            duration = max(segment.end for segment in completed_segments)
        return TranscriptionResult(
            transcript=transcript.strip(),
            detected_language=getattr(info, "language", None),
            language_probability=getattr(info, "language_probability", None),
            duration_seconds=float(duration) if duration is not None else None,
        )
    except TranscriptionError:
        raise
    except Exception:
        raise TranscriptionError(
            "The audio could not be decoded or transcribed. Check the recording and try again."
        ) from None


async def transcribe_audio(audio_path: str | Path) -> TranscriptionResult:
    """Run CPU inference off the event loop and reuse the process-wide model."""
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(_INFERENCE_EXECUTOR, _transcribe_sync, str(audio_path))
