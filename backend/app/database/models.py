from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Index, Integer, JSON, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(320), unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(160))
    password_hash: Mapped[str] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    farms: Mapped[list["Farm"]] = relationship(back_populates="owner", cascade="all, delete-orphan")


class Farm(Base):
    __tablename__ = "farms"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(160))
    location: Mapped[str] = mapped_column(String(240))
    area_ha: Mapped[float] = mapped_column(Numeric(10, 3), default=2.4)
    primary_crop: Mapped[str] = mapped_column(String(80), default="Rice")
    season: Mapped[str] = mapped_column(String(80), default="Kharif 2026")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    owner: Mapped[User] = relationship(back_populates="farms")
    devices: Mapped[list["Device"]] = relationship(back_populates="farm", cascade="all, delete-orphan")
    readings: Mapped[list["SensorReading"]] = relationship(back_populates="farm", cascade="all, delete-orphan")
    analyses: Mapped[list["SoilAnalysis"]] = relationship(back_populates="farm", cascade="all, delete-orphan")


class Device(Base):
    __tablename__ = "devices"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    farm_id: Mapped[int] = mapped_column(ForeignKey("farms.id", ondelete="CASCADE"), index=True)
    device_code: Mapped[str] = mapped_column(String(80), index=True)
    name: Mapped[str] = mapped_column(String(120))
    location: Mapped[str] = mapped_column(String(160), default="")
    status: Mapped[str] = mapped_column(String(24), default="unknown")
    last_seen_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    metadata_json: Mapped[dict] = mapped_column("metadata", JSON, default=dict)
    farm: Mapped[Farm] = relationship(back_populates="devices")


class SensorReading(Base):
    __tablename__ = "sensor_readings"
    __table_args__ = (Index("ix_sensor_readings_farm_time", "farm_id", "recorded_at"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    farm_id: Mapped[int] = mapped_column(ForeignKey("farms.id", ondelete="CASCADE"), index=True)
    device_id: Mapped[int | None] = mapped_column(ForeignKey("devices.id", ondelete="SET NULL"), nullable=True)
    ph: Mapped[float | None] = mapped_column(Numeric(8, 3), nullable=True)
    moisture: Mapped[float | None] = mapped_column(Numeric(8, 3), nullable=True)
    humidity: Mapped[float | None] = mapped_column(Numeric(8, 3), nullable=True)
    temperature: Mapped[float | None] = mapped_column(Numeric(8, 3), nullable=True)
    nitrogen: Mapped[float | None] = mapped_column(Numeric(10, 3), nullable=True)
    phosphorus: Mapped[float | None] = mapped_column(Numeric(10, 3), nullable=True)
    potassium: Mapped[float | None] = mapped_column(Numeric(10, 3), nullable=True)
    available: Mapped[dict] = mapped_column(JSON, default=dict)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)
    farm: Mapped[Farm] = relationship(back_populates="readings")


class SoilAnalysis(Base):
    __tablename__ = "soil_analysis"
    __table_args__ = (Index("ix_soil_analysis_farm_time", "farm_id", "analysed_at"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    farm_id: Mapped[int] = mapped_column(ForeignKey("farms.id", ondelete="CASCADE"), index=True)
    reading_id: Mapped[int | None] = mapped_column(ForeignKey("sensor_readings.id", ondelete="SET NULL"), nullable=True)
    ph: Mapped[float] = mapped_column(Numeric(8, 3))
    moisture: Mapped[float] = mapped_column(Numeric(8, 3))
    humidity: Mapped[float] = mapped_column(Numeric(8, 3))
    temperature: Mapped[float] = mapped_column(Numeric(8, 3))
    nitrogen: Mapped[float] = mapped_column(Numeric(10, 3))
    phosphorus: Mapped[float] = mapped_column(Numeric(10, 3))
    potassium: Mapped[float] = mapped_column(Numeric(10, 3))
    quality: Mapped[str] = mapped_column(String(32))
    crop: Mapped[str] = mapped_column(String(80))
    confidence: Mapped[float | None] = mapped_column(Float, nullable=True)
    crop_confidence: Mapped[float | None] = mapped_column(Float, nullable=True)
    summary: Mapped[str] = mapped_column(Text, default="")
    analysed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)
    farm: Mapped[Farm] = relationship(back_populates="analyses")


class CropRecommendation(Base):
    __tablename__ = "crop_recommendations"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    analysis_id: Mapped[int] = mapped_column(ForeignKey("soil_analysis.id", ondelete="CASCADE"), index=True)
    crop: Mapped[str] = mapped_column(String(80))
    suitability: Mapped[float] = mapped_column(Float)
    rank: Mapped[int] = mapped_column(Integer)
    details: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class FertilizerRecommendation(Base):
    __tablename__ = "fertilizer_recommendations"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    analysis_id: Mapped[int] = mapped_column(ForeignKey("soil_analysis.id", ondelete="CASCADE"), index=True)
    nutrient: Mapped[str] = mapped_column(String(80))
    product: Mapped[str] = mapped_column(String(160))
    dose: Mapped[str] = mapped_column(String(80))
    timing: Mapped[str] = mapped_column(String(160))
    status: Mapped[str] = mapped_column(String(24), default="good")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class IrrigationRecord(Base):
    __tablename__ = "irrigation_records"
    __table_args__ = (Index("ix_irrigation_farm_time", "farm_id", "scheduled_at"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    farm_id: Mapped[int] = mapped_column(ForeignKey("farms.id", ondelete="CASCADE"), index=True)
    scheduled_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    duration_minutes: Mapped[int] = mapped_column(Integer)
    volume_liters: Mapped[float | None] = mapped_column(Numeric(10, 2), nullable=True)
    status: Mapped[str] = mapped_column(String(24), default="planned")
    notes: Mapped[str] = mapped_column(Text, default="")
