from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import SoilAnalysis, User
from app.dependencies.auth import get_current_user, get_user_farm
from app.services.recommendation_service import assess_soil_quality


router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.get("/sustainable")
def sustainable(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    farm = get_user_farm(user)
    analysis = (
        db.query(SoilAnalysis)
        .filter(SoilAnalysis.farm_id == farm.id)
        .order_by(SoilAnalysis.analysed_at.desc())
        .first()
    )
    if analysis is None:
        return {
            "status": "unavailable",
            "message": "Run a soil analysis to receive sustainable recommendations.",
            "recommendations": {"sdg2": [], "sdg12": []},
        }
    return {
        "status": "available",
        "recommendations": assess_soil_quality(analysis.quality)["sustainable"],
    }
