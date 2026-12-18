from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import CropRecommendation, SoilAnalysis, User
from app.dependencies.auth import get_current_user, get_user_farm
from app.services.recommendation_service import crop_recommendations


router = APIRouter(prefix="/crops", tags=["crop recommendations"])


@router.get("/recommendations")
def recommendations(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_user_farm(user)
    analysis = (
        db.query(SoilAnalysis)
        .filter(SoilAnalysis.farm_id == farm.id)
        .order_by(SoilAnalysis.analysed_at.desc())
        .first()
    )
    if analysis is None:
        return []
    rows = (
        db.query(CropRecommendation)
        .filter(CropRecommendation.analysis_id == analysis.id)
        .order_by(CropRecommendation.rank)
        .all()
    )
    if rows:
        return [
            {
                "name": row.crop,
                "tamil": row.details.get("tamil", ""),
                "suitability": row.suitability,
                "recommended": row.rank == 1,
                "season": row.details.get("season", ""),
                "water": row.details.get("water", ""),
                "duration": row.details.get("duration", ""),
                "yield": row.details.get("yield", ""),
                "note": row.details.get("note", ""),
            }
            for row in rows
        ]
    from app.services.ml_service import model_service

    prediction = model_service.predict({
        "ph": float(analysis.ph),
        "moisture": float(analysis.moisture),
        "humidity": float(analysis.humidity),
        "temperature": float(analysis.temperature),
        "nitrogen": float(analysis.nitrogen),
        "phosphorus": float(analysis.phosphorus),
        "potassium": float(analysis.potassium),
    })
    return crop_recommendations(prediction)
