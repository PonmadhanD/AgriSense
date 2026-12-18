from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import SensorReading, SoilAnalysis, User
from app.dependencies.auth import get_current_user, get_user_farm
from app.routers.common import latest_reading
from datetime import datetime, timezone


router = APIRouter(tags=["dashboard"])


@router.get("/dashboard/kpis")
@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    farm = get_user_farm(user)
    analysis = (
        db.query(SoilAnalysis)
        .filter(SoilAnalysis.farm_id == farm.id)
        .order_by(SoilAnalysis.analysed_at.desc())
        .first()
    )
    reading = latest_reading(db, farm)
    today_count = (
        db.query(func.count(SensorReading.id))
        .filter(
            SensorReading.farm_id == farm.id,
            func.date(SensorReading.recorded_at) == datetime.now(timezone.utc).date(),
        )
        .scalar()
        or 0
    )
    return {
        "soilQuality": analysis.quality if analysis else None,
        "qualityScore": None,
        "recommendedCrop": analysis.crop if analysis else None,
        "cropConfidence": round((analysis.crop_confidence or 0) * 100) if analysis else None,
        "activeDevices": sum(1 for device in farm.devices if device.status == "online"),
        "totalDevices": len(farm.devices),
        "openAlerts": 0,
        "readingsToday": today_count,
        "latestReadingAt": reading.recorded_at.isoformat() if reading else None,
    }


@router.get("/farm")
def farm_profile(user: User = Depends(get_current_user)):
    farm = get_user_farm(user)
    return {
        "name": farm.name,
        "farmer": user.full_name,
        "initials": "".join(part[0] for part in user.full_name.split()[:2]).upper(),
        "location": farm.location,
        "area": f"{float(farm.area_ha):g} ha",
        "primaryCrop": farm.primary_crop,
        "season": farm.season,
    }


@router.get("/alerts")
def alerts(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_user_farm(user)
    reading = latest_reading(db, farm)
    if reading is None:
        return [{
            "id": "sensor-unavailable",
            "severity": "warn",
            "title": "Sensor readings unavailable",
            "detail": "No successful sensor readings have been recorded from Blynk yet.",
        }]
    unavailable = [name for name, value in (reading.available or {}).items() if not value]
    rows = []
    for name in unavailable:
        rows.append({
            "id": f"sensor-{name}",
            "severity": "warn",
            "title": f"{name.title()} reading unavailable",
            "detail": "Blynk did not provide a valid value for this sensor.",
        })
    return rows
