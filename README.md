# ComplainX

**AI-Powered Complaint Management & Analysis Portal**

ComplainX is an AI-powered complaint management portal that transforms customer audio complaints into structured, actionable insights. It combines speech-to-text transcription, Gemini-powered complaint analysis, and a React-based admin dashboard to simplify complaint tracking and resolution.

The FastAPI/PostgreSQL backend supports audio upload and retrieval, Faster-Whisper transcription, Gemini complaint analysis, complaint listing, and complaint status updates.

---

## Application Screenshots

### 1. Admin Dashboard – Overview

![Admin Dashboard](screenshots/Admin%20Dashboard.png)

### 2. Complaint Details

![Complaint Details](D:\ComplainX\screenshots\complaint deatils dashboard.png)

### 3. Complaints Management – Overview

![Complaints Dashboard](screenshots/complaints%20dashboard.png)

### 4. Complaints Management – Additional View

![Complaints Dashboard 2](screenshots/complaints%20dashboard%202.png)

### 5. New Complaint – Audio Intake

![New Complaint](screenshots/new%20complaint%20dashboard.png)

---

## Key Features

- **Audio Complaint Upload:** Upload WAV, MP3, M4A and WebM recordings.
- **Speech-to-Text:** Automatic transcription using Faster-Whisper.
- **AI Complaint Analysis:** Gemini identifies the product, complaint category, summary and priority.
- **Admin Dashboard:** View all submitted complaints and dashboard statistics.
- **Complaint Filtering:** Search and filter by priority and date.
- **Automatic Sorting:** Organize complaints by product and category.
- **Audio Playback:** Retrieve and listen to original customer recordings.
- **Transcript Retrieval:** View the generated transcript.
- **Status Management:** Update complaint status to Pending, In Progress or Resolved.
- **PostgreSQL Integration:** Persist complaint records, transcripts and analysis results.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS 4, Custom CSS |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy 2.x |
| Speech Recognition | Faster-Whisper |
| AI Analysis | Google Gemini API |
| Audio Processing | PyAV / FFmpeg |
| API Documentation | Swagger UI |

---

## Project Structure

The project is organized into separate frontend and backend modules.

```text
ComplainX/
│
├── backend/
│   ├── app/
│   ├── tests/
│   ├── storage/
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── screenshots/
│   ├── Admin Dashboard.png
│   ├── complaint details dashboard.png
│   ├── complaints dashboard 2.png
│   ├── complaints dashboard.png
│   └── new complaint dashboard.png
│
├── .gitignore
└── README.md
```

---

## Frontend Setup

Navigate to the frontend directory:

```powershell
cd frontend
npm.cmd install
npm.cmd --script-shell=cmd.exe run dev
```

Open:

```text
http://localhost:5173
```

For a production build:

```powershell
npm.cmd --script-shell=cmd.exe run build
```

The frontend communicates with the FastAPI backend through the configured API base URL.

Copy `frontend/.env.example` to `frontend/.env` only if you need to change the API URL.

Default API URL:

```text
http://localhost:8000/api/v1
```

---

## Backend Setup

### Requirements

- Python 3.11+
- PostgreSQL
- FFmpeg
- Gemini API Key

Navigate to the backend directory:

```powershell
cd backend
```

Create and activate a virtual environment:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
python -m pip install -r requirements.txt
```

Create your environment file:

```powershell
Copy-Item .env.example .env
```

Configure your database credentials and API settings inside `backend/.env`.

---

## PostgreSQL Configuration

Create the database:

```sql
CREATE DATABASE complaint_portal;
```

Configure the connection string in `backend/.env`:

```dotenv
DATABASE_URL=postgresql+psycopg://<user>:<password>@localhost:5432/complaint_portal
```

Keep database credentials private. Never commit your actual `.env` file.

---

## Gemini API Configuration

Add your Gemini configuration to `backend/.env`:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
```

Gemini analysis is triggered only when requested. The API analyzes an existing completed transcript and saves the structured result.

---

## Whisper Configuration

The default transcription configuration:

```dotenv
WHISPER_MODEL=base
WHISPER_DEVICE=cpu
WHISPER_COMPUTE_TYPE=int8
```

The model is initialized lazily and reused for subsequent uploads.

---

## Run the Backend

From the `backend` directory:

```powershell
uvicorn app.main:app --reload
```

Backend URL:

```text
http://localhost:8000
```

Swagger documentation:

```text
http://localhost:8000/docs
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/health` | Health check |
| POST | `/api/v1/complaints/upload` | Upload and transcribe audio |
| GET | `/api/v1/complaints` | Retrieve all complaints |
| GET | `/api/v1/complaints/{complaint_id}` | Retrieve complaint details |
| GET | `/api/v1/complaints/{complaint_id}/transcript` | Retrieve transcript |
| GET | `/api/v1/complaints/{complaint_id}/audio` | Retrieve original audio |
| POST | `/api/v1/complaints/{complaint_id}/analyze` | Analyze complaint using Gemini |
| PATCH | `/api/v1/complaints/{complaint_id}/status` | Update complaint status |

---

## Complaint Processing Workflow

1. Customer recording is uploaded through the frontend.
2. FastAPI validates and stores the audio file.
3. Faster-Whisper processes the recording and generates a transcript.
4. The transcript is stored in PostgreSQL.
5. Gemini analyzes the transcript when requested.
6. Product, category, summary and priority are generated.
7. The admin reviews the complaint through the dashboard.
8. The admin updates the complaint status as required.

---

## Running Automated Tests

From the backend directory:

```powershell
python -m pytest tests -q
```

---

## Current Limitations

- Admin authentication is not yet implemented.
- Complaint listing currently does not support pagination.
- The project is configured for local development and requires separate deployment configuration for production.
- Gemini analysis requires a valid API key and available provider quota.

---

## Future Scope

- Admin authentication and role-based access control.
- Advanced analytics and complaint trend visualization.
- Automated complaint assignment.
- Email and notification integration.
- Multi-language transcription and complaint classification.
- Cloud-based audio storage and deployment.

---

## Author

**Girish Patil**

B.Tech – Computer Science Engineering (AI & Data Science)

GitHub: [girishpatil935](https://github.com/girishpatil935)

LinkedIn: [Girish Patil](https://www.linkedin.com/in/girish-patil-754276216/)

---

**ComplainX – Listen. Understand. Resolve.**