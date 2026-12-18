from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password
from app.database.connection import get_db
from app.database.models import Farm, User
from app.dependencies.auth import get_current_user
from app.schemas.user import LoginRequest, TokenResponse, UserPublic, UserRegister


router = APIRouter(prefix="/auth", tags=["authentication"])


def _create_user(db: Session, email: str, full_name: str, password: str) -> User:
    normalized_email = email.strip().lower()
    if db.scalar(select(User).where(User.email == normalized_email)):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered")
    user = User(
        email=normalized_email,
        full_name=full_name.strip(),
        password_hash=hash_password(password),
    )
    farm = Farm(
        name=settings.default_farm_name,
        location=settings.default_farm_location,
        area_ha=settings.default_farm_area_ha,
        primary_crop="Rice",
        season="Kharif 2026",
    )
    user.farms.append(farm)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/register", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    return _create_user(db, payload.email, payload.full_name, payload.password)


def _login(db: Session, email: str, password: str) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == email.strip().lower()))
    if user is None or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")
    return TokenResponse(access_token=create_access_token(str(user.id)))


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    return _login(db, payload.email, payload.password)


@router.post("/token", response_model=TokenResponse, include_in_schema=False)
def oauth_login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    return _login(db, form.username, form.password)


@router.get("/me", response_model=UserPublic)
def me(user: User = Depends(get_current_user)):
    return user
