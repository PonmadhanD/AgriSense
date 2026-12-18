from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import SoilAnalysis, User
from app.dependencies.auth import get_current_user, get_user_farm
from app.schemas.analysis import AnalysisRequest
from app.services.blynk_service import blynk_service
from app.services.ml_service import ModelUnavailableError, PredictionError, model_service
from app.services.recommendation_service import (
    assess_soil_quality,
    persist_crop_rows,
    persist_fertilizer_rows,
)


router = APIRouter(prefix="/analysis", tags=["analysis"])


def _serialize(row: SoilAnalysis) -> dict:
    return {
        "id": row.id,
        "date": row.analysed_at.isoformat(),
        "analysedAt": row.analysed_at.isoformat(),
        "ph": float(row.ph),
        "moisture": float(row.moisture),
        "humidity": float(row.humidity),
        "temperature": float(row.temperature),
        "n": float(row.nitrogen),
        "p": float(row.phosphorus),
        "k": float(row.potassium),
        "quality": row.quality,
        "crop": row.crop,
        "confidence": row.confidence,
        "cropConfidence": row.crop_confidence,
        "summary": row.summary,
    }


@router.post("")
def analyze(
    payload: AnalysisRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    farm = get_user_farm(user)
    try:
        prediction = model_service.predict(payload.model_dump())
    except ModelUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except PredictionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    advisory = assess_soil_quality(prediction["quality"])
    now = datetime.now(timezone.utc)
    row = SoilAnalysis(
        farm_id=farm.id,
        ph=payload.ph,
        moisture=payload.moisture,
        humidity=payload.humidity,
        temperature=payload.temperature,
        nitrogen=payload.nitrogen,
        phosphorus=payload.phosphorus,
        potassium=payload.potassium,
        quality=prediction["quality"],
        crop=prediction["crop"],
        confidence=prediction["confidence"],
        crop_confidence=prediction["crop_confidence"],
        summary=advisory["summary"],
        analysed_at=now,
    )
    try:
        db.add(row)
        db.flush()
        persist_fertilizer_rows(db, row.id, prediction["quality"])
        persist_crop_rows(db, row.id, prediction)
        db.commit()
        db.refresh(row)
    except Exception:
        db.rollback()
        raise

    # Best-effort write-back only after successful prediction and persistence.
    blynk_service.write_recommendation(prediction["crop"], prediction["quality"])
    quality_probabilities = prediction["quality_probabilities"]
    crop_probabilities = prediction["crop_probabilities"]
    return {
        "id": row.id,
        "quality": prediction["quality"],
        # The trained classifier predicts a class, not an agronomic score.
        "qualityScore": None,
        "confidence": prediction["confidence"] or 0,
        "crop": prediction["crop"],
        "cropConfidence": prediction["crop_confidence"] or 0,
        "analysedAt": now.isoformat(),
        "summary": advisory["summary"],
        # These artifacts do not expose feature attribution, so don't fabricate it.
        "contributions": [],
        "probabilities": {
            "quality": quality_probabilities,
            "crop": crop_probabilities,
        },
    }


@router.get("/latest")
def latest_analysis(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_user_farm(user)
    row = (
        db.query(SoilAnalysis)
        .filter(SoilAnalysis.farm_id == farm.id)
        .order_by(SoilAnalysis.analysed_at.desc())
        .first()
    )
    if row is None:
        return None
    return _serialize(row)


@router.get("/history")
def analysis_history(
    limit: int = 200,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    farm = get_user_farm(user)
    rows = (
        db.query(SoilAnalysis)
        .filter(SoilAnalysis.farm_id == farm.id)
        .order_by(SoilAnalysis.analysed_at.desc())
        .limit(min(max(limit, 1), 1000))
        .all()
    )
    return [_serialize(row) for row in rows]
