from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import SoilAnalysis, User
from app.dependencies.auth import get_current_user, get_user_farm
from app.routers.analysis import _serialize


router = APIRouter(prefix="/history", tags=["history"])


@router.get("")
def history(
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
