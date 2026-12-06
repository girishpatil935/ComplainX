import os
import re
import tempfile
import uuid
from dataclasses import dataclass
from pathlib import Path, PurePosixPath

from fastapi import UploadFile

from app.core.config import settings

ALLOWED_CONTENT_TYPES = {
    ".wav": {"audio/wav", "audio/x-wav", "audio/wave", "audio/vnd.wave"},
    ".mp3": {"audio/mpeg", "audio/mp3", "audio/x-mpeg", "audio/mpeg3", "audio/x-mpeg-3"},
    ".m4a": {"audio/mp4", "audio/x-m4a", "audio/m4a"},
    ".webm": {"audio/webm", "video/webm"},
}
CHUNK_SIZE = 1024 * 1024
MAX_FILENAME_LENGTH = 255


class AudioValidationError(Exception):
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail
        super().__init__(detail)


class AudioStorageError(Exception):
    pass


@dataclass(frozen=True)
class StoredAudio:
    filename: str
    relative_path: str
    content_type: str
    size_bytes: int


def validate_upload_metadata(upload: UploadFile) -> tuple[str, str]:
    original_filename = upload.filename or ""
    if not original_filename.strip():
        raise AudioValidationError(400, "A file with a filename is required.")
    if len(original_filename) > MAX_FILENAME_LENGTH:
        raise AudioValidationError(400, "The filename must be 255 characters or fewer.")

    extension = Path(original_filename.replace("\\", "/")).suffix.lower()
    supported_types = ALLOWED_CONTENT_TYPES.get(extension)
    if supported_types is None:
        raise AudioValidationError(415, "Unsupported audio extension. Use WAV, MP3, M4A, or WebM.")

    content_type = (upload.content_type or "").split(";", 1)[0].strip().lower()
    if content_type not in supported_types:
        raise AudioValidationError(415, "The uploaded MIME type does not match the supported audio format.")
    return extension, content_type


def _validate_signature(extension: str, header: bytes) -> None:
    valid = {
        ".wav": len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WAVE",
        ".mp3": header.startswith(b"ID3") or (len(header) >= 2 and header[0] == 0xFF and header[1] & 0xE0 == 0xE0),
        ".m4a": len(header) >= 8 and header[4:8] == b"ftyp",
        ".webm": header.startswith(b"\x1a\x45\xdf\xa3"),
    }[extension]
    if not valid:
        raise AudioValidationError(415, "The file contents do not match the declared audio format.")


def storage_directory() -> Path:
    configured = settings.audio_storage_dir
    backend_root = Path(__file__).resolve().parents[2]
    return (configured if configured.is_absolute() else backend_root / configured).resolve()


async def store_upload(upload: UploadFile) -> StoredAudio:
    extension, content_type = validate_upload_metadata(upload)
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    directory = storage_directory()
    temporary_path: Path | None = None

    try:
        directory.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(mode="wb", prefix=".upload-", suffix=".tmp", dir=directory, delete=False) as target:
            temporary_path = Path(target.name)
            size_bytes = 0
            header = b""
            while chunk := await upload.read(CHUNK_SIZE):
                size_bytes += len(chunk)
                if size_bytes > max_bytes:
                    raise AudioValidationError(413, f"The file exceeds the {settings.max_upload_size_mb} MB upload limit.")
                if len(header) < 12:
                    header += chunk[: 12 - len(header)]
                target.write(chunk)

        if size_bytes == 0:
            raise AudioValidationError(400, "The uploaded file is empty.")
        _validate_signature(extension, header)

        stored_filename = f"{uuid.uuid4()}{extension}"
        final_path = directory / stored_filename
        os.replace(temporary_path, final_path)
        temporary_path = None
        return StoredAudio(
            filename=stored_filename,
            relative_path=stored_filename,
            content_type=content_type,
            size_bytes=size_bytes,
        )
    except AudioValidationError:
        raise
    except OSError as exc:
        raise AudioStorageError from exc
    finally:
        if temporary_path is not None:
            try:
                temporary_path.unlink(missing_ok=True)
            except OSError:
                pass


def remove_stored_audio(relative_path: str) -> None:
    path = resolve_stored_audio(relative_path)
    try:
        path.unlink(missing_ok=True)
    except OSError:
        pass


def resolve_stored_audio(relative_path: str) -> Path:
    base = storage_directory()
    candidate = (base / relative_path).resolve()
    if not candidate.is_relative_to(base):
        raise ValueError("Invalid stored audio reference")
    return candidate


def safe_download_filename(original_filename: str) -> str:
    basename = PurePosixPath(original_filename.replace("\\", "/")).name
    safe_name = re.sub(r'[\x00-\x1f\x7f/\\:]', "_", basename).strip(" .")
    return safe_name or "audio"
