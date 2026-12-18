from datetime import datetime, time, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.connection import get_db
from app.database.models import IrrigationRecord, User
from app.dependencies.auth import get_current_user, get_user_farm
from app.routers.common import latest_reading
from app.services.recommendation_service import irrigation_recommendations


router = APIRouter(prefix="/irrigation", tags=["irrigation"])


@router.get("/schedule")
def schedule(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_user_farm(user)
    rows = (
        db.query(IrrigationRecord)
        .filter(IrrigationRecord.farm_id == farm.id)
        .order_by(IrrigationRecord.scheduled_at)
        .all()
    )
    return [
        {
            "id": row.id,
            "day": row.scheduled_at.astimezone(timezone.utc).strftime("%a %d %b"),
            "window": row.scheduled_at.astimezone(timezone.utc).strftime("%H:%M"),
            "duration": f"{row.duration_minutes} min",
            "volume": f"{float(row.volume_liters):,.0f} L" if row.volume_liters is not None else "—",
            "status": row.status,
        }
        for row in rows
    ]


@router.get("/usage")
def usage(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    # Usage is derived from completed irrigation records; no synthetic values.
    farm = get_user_farm(user)
    rows = (
        db.query(IrrigationRecord)
        .filter(
            IrrigationRecord.farm_id == farm.id,
            IrrigationRecord.status == "completed",
        )
        .order_by(IrrigationRecord.scheduled_at)
        .all()
    )
    return [
        {
            "day": row.scheduled_at.astimezone(timezone.utc).strftime("%a"),
            "used": float(row.volume_liters) if row.volume_liters is not None else None,
            "target": None,
        }
        for row in rows
    ]


@router.get("/recommendations")
def recommendation(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_user_farm(user)
    reading = latest_reading(db, farm, refresh=True)
    moisture = float(reading.moisture) if reading and reading.moisture is not None else None
    return irrigation_recommendations(moisture)
