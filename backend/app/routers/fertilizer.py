from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import FertilizerRecommendation, SoilAnalysis, User
from app.dependencies.auth import get_current_user, get_user_farm
from app.services.recommendation_service import fertilizer_recommendations


router = APIRouter(prefix="/fertilizer", tags=["fertilizer recommendations"])


@router.get("/plan")
@router.get("/recommendations")
def plan(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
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
        db.query(FertilizerRecommendation)
        .filter(FertilizerRecommendation.analysis_id == analysis.id)
        .order_by(FertilizerRecommendation.id)
        .all()
    )
    if rows:
        return [
            {
                "nutrient": row.nutrient,
                "product": row.product,
                "dose": row.dose,
                "timing": row.timing,
                "status": row.status,
            }
            for row in rows
        ]
    return fertilizer_recommendations(analysis.quality)
