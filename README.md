# ComplainX

ComplainX is an AI-powered complaint management portal. The FastAPI/PostgreSQL backend supports audio upload and retrieval, Faster-Whisper transcription, Gemini complaint analysis, complaint listing and complaint status updates. The React frontend provides the admin overview, complaint review, audio intake and analysis actions.

## Frontend dashboard

The frontend lives in `frontend/` and uses React 19, Vite 8, Tailwind CSS 4, and Lucide React. It fetches persisted PostgreSQL records through the FastAPI API; there are no mock complaints or invented statistics. The dashboard includes priority/date/search filters, product/category sorting, complaint details with audio and transcript retrieval, persisted status changes, and audio intake with optional Gemini analysis.

Run the frontend from the repository root:

```powershell
cd frontend
npm.cmd install
npm.cmd --script-shell=cmd.exe run dev
```

Open `http://localhost:5173`. To build for production:

```powershell
npm.cmd --script-shell=cmd.exe run build
```

`npm.cmd` is used because the current Windows PowerShell execution policy blocks the `npm.ps1` shim. Reusable UI components are under `frontend/src/components/ui/`; the shared shell and ambient background are under `frontend/src/components/layout/`. CSS handles the animation, including a `prefers-reduced-motion` override. Recharts and Framer Motion are not installed because this milestone does not need charts or JavaScript animation.

Copy `frontend/.env.example` to `frontend/.env` only if you need a different API base URL. The default is `http://localhost:8000/api/v1`. Restart Vite after changing the value.

## Backend stack

- Python 3.11+
- FastAPI and Pydantic Settings
- SQLAlchemy 2.x with psycopg 3
- PostgreSQL database `complaint_portal`
- Faster-Whisper with CPU `int8` inference
- Google Gen AI Python SDK for structured Gemini analysis
- Local audio storage under `backend/storage/audio/`

## PostgreSQL setup

Create the database if it does not already exist:

```sql
CREATE DATABASE complaint_portal;
```

Set `DATABASE_URL` in `backend/.env` to the local PostgreSQL connection. The current configuration uses IPv6 loopback:

```dotenv
DATABASE_URL=postgresql+psycopg://<user>:<password>@[::1]:5432/complaint_portal
```

Keep credentials only in `backend/.env`; it is ignored by Git. Startup creates missing tables and applies the additive transcription-column update for existing `complaints` tables. This is an initial local-development strategy; use Alembic before ongoing schema evolution or production.

## Install and run (Windows PowerShell)

From the repository root:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `.env` with PostgreSQL credentials, then start the API from `backend`:

```powershell
uvicorn app.main:app --reload
```

The first transcription downloads the configured `base` model from Hugging Face into the local model cache. Model initialization is lazy and reused for later uploads in that process.

Set `GEMINI_API_KEY` and `GEMINI_MODEL` in `backend/.env` to enable analysis. These values are never returned by the API. `POST /api/v1/complaints/{complaint_id}/analyze` analyzes a persisted completed transcript and saves the structured result. Without these settings the endpoint returns HTTP 503 and does not produce a substitute result. Install dependencies with `python -m pip install -r requirements.txt` from `backend`; automated tests run with `python -m pytest tests -q`.

## FFmpeg on Windows

FFmpeg is installed separately from Python. FFmpeg's download page links to Windows builds from Gyan and BtbN; this project used the Gyan WinGet package. Install in PowerShell:

```powershell
winget install --id Gyan.FFmpeg --exact
```

Close and reopen PowerShell so its `PATH` refreshes, then verify both commands:

```powershell
ffmpeg -version
ffprobe -version
```

Faster-Whisper decodes input through PyAV, which bundles FFmpeg libraries; the system `ffmpeg`/`ffprobe` executables are installed and available for local media inspection and conversion as requested.

## Whisper configuration

`backend/.env.example` contains safe defaults (no real credentials):

```dotenv
WHISPER_MODEL=base
WHISPER_DEVICE=cpu
WHISPER_COMPUTE_TYPE=int8
```

These values are loaded by centralized settings in `app.core.config`. The model is loaded once per process on the first transcription and shared by subsequent uploads. Inference runs on a dedicated single-worker executor so CPU work does not block FastAPI's event loop; concurrent transcription requests queue behind it.

## API and Swagger

- Swagger UI: `http://localhost:8000/docs`
- OpenAPI JSON: `http://localhost:8000/openapi.json`
- Health check: `GET http://localhost:8000/api/v1/health`
- Upload and transcribe: `POST http://localhost:8000/api/v1/complaints/upload`
- Retrieve complaint: `GET http://localhost:8000/api/v1/complaints/{complaint_id}`
- Retrieve transcript state: `GET http://localhost:8000/api/v1/complaints/{complaint_id}/transcript`
- Stream original audio: `GET http://localhost:8000/api/v1/complaints/{complaint_id}/audio`
- Analyze a completed complaint: `POST http://localhost:8000/api/v1/complaints/{complaint_id}/analyze`

The upload is `multipart/form-data` with field name `file`. Supported extensions are WAV, MP3, M4A, and WebM; the server validates extension, matching MIME type, file signature, non-empty content, and the 25 MiB maximum. Successful uploads return HTTP 201 after synchronous transcription finishes. A transcription failure still returns the persisted complaint with `processing_status: "failed"` and a safe error message; the complaint and original audio are retained.

Processing states are `pending`, `processing`, `completed`, and `failed`. Successful results include transcript, detected language, language probability, and duration where available. The transcript endpoint returns the complaint ID, transcript, processing state, detected language and probability, duration, and error message. Audio and complaint endpoints do not expose the physical storage path.

## Implemented endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/health` | Check application and PostgreSQL connectivity |
| POST | `/api/v1/complaints/upload` | Validate, store, transcribe, and persist audio/metadata |
| GET | `/api/v1/complaints` | List persisted complaints, ordered by product and category |
| PATCH | `/api/v1/complaints/{complaint_id}/status` | Persist status (`Pending`, `In Progress`, or `Resolved`) |
| GET | `/api/v1/complaints/{complaint_id}` | Retrieve persisted complaint and transcription metadata |
| GET | `/api/v1/complaints/{complaint_id}/transcript` | Retrieve transcript and processing details |
| GET | `/api/v1/complaints/{complaint_id}/audio` | Stream the original audio |
| POST | `/api/v1/complaints/{complaint_id}/analyze` | Analyze and persist a completed transcript with Gemini |

CORS allows `http://localhost:5173`. Analysis returns product, one allowed category, factual summary, priority, analysis status, and analysis timestamp. The complaint list/status routes are the minimal API additions needed for the dashboard. The API does not currently implement admin authentication or pagination.

Dashboard verification for the current handoff used the running API and existing PostgreSQL records. It verified listing, product/category order, client-side search/priority/date filtering, audio and transcript retrieval, and a status update that was confirmed in PostgreSQL and then restored. See `HANDOFF.md` for the exact results and limitations.

Milestone 4 automated mocked-provider and PostgreSQL tests are documented in `HANDOFF.md`. The real-provider integration test remains outstanding: automatic approval review rejected sending the persisted customer transcript to Google Gemini, so no transcript was transmitted and no live Gemini result was claimed.

## Project documentation

Planning and integration documents are in the repository root: `backend.md`, `structure.md`, `frontend.md`, and `frontend_backend_integration.md`.
