from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.sensor import SensorValues


class AnalysisRequest(SensorValues):
    pass


class Contribution(BaseModel):
    name: str
    value: float


class AnalysisResponse(BaseModel):
    id: int | None = None
    quality: str
    qualityScore: int
    confidence: float
    crop: str
    cropConfidence: float
    analysedAt: datetime
    summary: str
    contributions: list[Contribution]
    probabilities: dict[str, float] = Field(default_factory=dict)


class AnalysisRecord(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    ph: float
    moisture: float
    humidity: float
    temperature: float
    nitrogen: float
    phosphorus: float
    potassium: float
    quality: str
    crop: str
    confidence: float | None
    crop_confidence: float | None
    summary: str
    analysed_at: datetime
