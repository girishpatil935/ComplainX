from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.health import router as health_router
from app.api.routes.complaints import router as complaints_router
from app.core.config import settings
from app.core.database import Base, engine, ensure_analysis_columns, ensure_transcription_columns
from app.models import Complaint  # noqa: F401 - register model metadata before create_all


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    ensure_transcription_columns()
    ensure_analysis_columns()
    yield


app = FastAPI(title="ComplainX API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(health_router, prefix="/api/v1")
app.include_router(complaints_router, prefix="/api/v1")
