from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.database.connection import engine
from app.routers import analysis, auth, crops, dashboard, devices, fertilizer, history, irrigation, recommendation, sensors


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Schema management is intentionally handled by Alembic, not create_all().
    yield
    engine.dispose()


app = FastAPI(
    title=settings.app_name,
    description="Backend API for AgriSense soil monitoring and crop advisory.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

api = [auth.router, dashboard.router, sensors.router, analysis.router, crops.router,
       fertilizer.router, irrigation.router, history.router, devices.router, recommendation.router]
for router in api:
    app.include_router(router, prefix="/api")


@app.get("/api/health", tags=["health"])
def health():
    database = "healthy"
    detail = None
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        database = "unavailable"
        detail = str(exc.__class__.__name__)
    return {
        "status": "ok" if database == "healthy" else "degraded",
        "application": settings.app_name,
        "database": database,
        "database_detail": detail,
    }
