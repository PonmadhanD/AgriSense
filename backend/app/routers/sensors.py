from datetime import timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import SensorReading, User
from app.dependencies.auth import get_current_user, get_user_farm
from app.routers.common import as_float, latest_reading, refresh_blynk_reading, sensor_response


router = APIRouter(prefix="/sensors", tags=["sensors"])


@router.get("/latest")
def get_latest(
    refresh: bool = Query(default=True),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    farm = get_user_farm(user)
    return sensor_response(latest_reading(db, farm, refresh=refresh))


@router.get("/history")
@router.get("/trend", include_in_schema=False)
def get_history(
    limit: int = Query(default=100, ge=1, le=1000),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    farm = get_user_farm(user)
    rows = (
        db.query(SensorReading)
        .filter(SensorReading.farm_id == farm.id)
        .order_by(SensorReading.recorded_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "day": row.recorded_at.astimezone(timezone.utc).strftime("%d %b"),
            "timestamp": row.recorded_at.isoformat(),
            "ph": as_float(row.ph),
            "moisture": as_float(row.moisture),
            "humidity": as_float(row.humidity),
            "temperature": as_float(row.temperature),
            "nitrogen": as_float(row.nitrogen),
            "phosphorus": as_float(row.phosphorus),
            "potassium": as_float(row.potassium),
        }
        for row in reversed(rows)
    ]
