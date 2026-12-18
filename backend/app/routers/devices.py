from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import Device, SoilAnalysis, User
from app.dependencies.auth import get_current_user, get_user_farm
from app.routers.common import latest_reading, persist_blynk_result
from app.services.blynk_service import PIN_FIELDS, blynk_service


router = APIRouter(prefix="/devices", tags=["devices"])


@router.get("")
def devices(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_user_farm(user)
    poll = blynk_service.read_all() if blynk_service.token else None
    reading = persist_blynk_result(db, farm, poll) if poll else latest_reading(db, farm)
    reachable = bool(poll and any(poll["available"].values()))
    rows = db.query(Device).filter(Device.farm_id == farm.id).all()
    result = []
    for device in rows:
        status = "online" if reachable else "offline" if blynk_service.token else "unknown"
        device.status = status
        if reachable and reading:
            device.last_seen_at = reading.recorded_at
        result.append({
            "id": device.device_code,
            "name": device.name,
            "location": device.location,
            "status": status,
            "signal": None,
            "battery": None,
            "firmware": "unknown",
            "lastSeen": device.last_seen_at.isoformat() if device.last_seen_at else "—",
            "pins": 8,
            "uptime": "—",
        })
    db.commit()
    return result


@router.get("/status")
def status(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_user_farm(user)
    poll = blynk_service.read_all() if blynk_service.token else None
    reading = persist_blynk_result(db, farm, poll) if poll else latest_reading(db, farm)
    available = poll["available"] if poll else reading.available if reading else {
        value[0]: False for value in PIN_FIELDS.values()
    }
    return {
        "configured": bool(blynk_service.token),
        "online": bool(poll and any(poll["available"].values())),
        "lastSuccessfulReadingAt": reading.recorded_at.isoformat() if reading else None,
        "availableSensors": available,
    }


@router.get("/pins")
def pins(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_user_farm(user)
    reading = latest_reading(db, farm)
    analysis = (
        db.query(SoilAnalysis)
        .filter(SoilAnalysis.farm_id == farm.id)
        .order_by(SoilAnalysis.analysed_at.desc())
        .first()
    )
    values = {}
    available = {}
    if reading:
        values = {
            "ph": reading.ph,
            "moisture": reading.moisture,
            "humidity": reading.humidity,
            "temperature": reading.temperature,
            "nitrogen": reading.nitrogen,
            "phosphorus": reading.phosphorus,
            "potassium": reading.potassium,
        }
        available = reading.available or {}
    result = []
    for pin, (field, label, _minimum, _maximum, unit) in PIN_FIELDS.items():
        value = values.get(field)
        result.append({
            "pin": pin,
            "parameter": label,
            "value": None if value is None else str(float(value)),
            "unit": unit,
            "status": "good" if available.get(field, False) else "unknown",
        })
    result.append({
        "pin": "V8",
        "parameter": "Advisory write-back",
        "value": f"{analysis.crop} — {analysis.quality}" if analysis else None,
        "unit": "",
        "status": "good" if analysis else "unknown",
    })
    return result
