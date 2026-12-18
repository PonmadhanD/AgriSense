from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class SensorValues(BaseModel):
    ph: float = Field(ge=0, le=14)
    moisture: float = Field(ge=0, le=100)
    humidity: float = Field(ge=0, le=100)
    temperature: float = Field(ge=-20, le=80)
    nitrogen: float = Field(ge=0, le=10000)
    phosphorus: float = Field(ge=0, le=10000)
    potassium: float = Field(ge=0, le=10000)


class SensorReadingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    ph: float | None
    moisture: float | None
    humidity: float | None
    temperature: float | None
    nitrogen: float | None
    phosphorus: float | None
    potassium: float | None
    available: dict
    recorded_at: datetime
