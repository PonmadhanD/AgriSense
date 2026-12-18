from datetime import datetime, timezone

from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import Farm, SensorReading, User
from app.dependencies.auth import get_current_user, get_user_farm
from app.services.blynk_service import PIN_FIELDS, blynk_service


def authenticated_context(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> tuple[Session, User, Farm]:
    return db, user, get_user_farm(user)


def persist_blynk_result(db: Session, farm: Farm, result: dict) -> SensorReading | None:
    if result["recorded_at"] is None:
        return None
    values = result["values"]
    reading = SensorReading(
        farm_id=farm.id,
        ph=values["ph"],
        moisture=values["moisture"],
        humidity=values["humidity"],
        temperature=values["temperature"],
        nitrogen=values["nitrogen"],
        phosphorus=values["phosphorus"],
        potassium=values["potassium"],
        available=result["available"],
        recorded_at=result["recorded_at"],
    )
    db.add(reading)
    db.commit()
    db.refresh(reading)
    return reading


def refresh_blynk_reading(db: Session, farm: Farm) -> SensorReading | None:
    return persist_blynk_result(db, farm, blynk_service.read_all())


def latest_reading(db: Session, farm: Farm, refresh: bool = False) -> SensorReading | None:
    if refresh and blynk_service.token:
        fresh = refresh_blynk_reading(db, farm)
        if fresh is not None:
            return fresh
    return (
        db.query(SensorReading)
        .filter(SensorReading.farm_id == farm.id)
        .order_by(SensorReading.recorded_at.desc())
        .first()
    )


def require_complete_reading(reading: SensorReading | None) -> dict[str, float]:
    if reading is None:
        raise HTTPException(status_code=503, detail="No sensor reading is available")
    data = {
        "ph": reading.ph,
        "moisture": reading.moisture,
        "humidity": reading.humidity,
        "temperature": reading.temperature,
        "nitrogen": reading.nitrogen,
        "phosphorus": reading.phosphorus,
        "potassium": reading.potassium,
    }
    missing = [key for key, value in data.items() if value is None]
    if missing:
        raise HTTPException(
            status_code=503,
            detail={"message": "Prediction withheld because required sensor values are unavailable", "missing": missing},
        )
    return {key: float(value) for key, value in data.items()}


def as_float(value):
    return None if value is None else float(value)


def timestamp_or_now(value: datetime | None) -> datetime:
    return value or datetime.now(timezone.utc)


def sensor_response(reading: SensorReading | None) -> list[dict]:
    if reading is None:
        values = {key: None for key, *_ in PIN_FIELDS.values()}
        available = {key: False for key in values}
        timestamp = None
    else:
        values = {
            "ph": as_float(reading.ph),
            "moisture": as_float(reading.moisture),
            "humidity": as_float(reading.humidity),
            "temperature": as_float(reading.temperature),
            "nitrogen": as_float(reading.nitrogen),
            "phosphorus": as_float(reading.phosphorus),
            "potassium": as_float(reading.potassium),
        }
        available = reading.available or {key: value is not None for key, value in values.items()}
        timestamp = reading.recorded_at.isoformat()
    rows = []
    for pin, (field, label, minimum, maximum, unit) in PIN_FIELDS.items():
        value = values[field]
        rows.append({
            "key": field,
            "label": label,
            "short": {"ph": "pH", "moisture": "Moisture", "humidity": "Humidity", "temperature": "Temp"}.get(field, field[0].upper()),
            "value": value,
            "unit": unit,
            "decimals": 1 if field in {"ph", "temperature"} else 0,
            "min": minimum,
            "max": maximum,
            "optimal": {
                "ph": [6.0, 7.0],
                "moisture": [45.0, 70.0],
                "humidity": [50.0, 75.0],
                "temperature": [22.0, 32.0],
                "nitrogen": [180.0, 350.0],
                "phosphorus": [180.0, 350.0],
                "potassium": [180.0, 350.0],
            }[field],
            "available": available.get(field, False),
            "recordedAt": timestamp,
            "hint": "Last successful Blynk reading." if value is not None else "Sensor reading unavailable.",
        })
    return rows
