from pydantic import BaseModel


class CropRecommendationResponse(BaseModel):
    name: str
    tamil: str
    suitability: int
    recommended: bool
    season: str
    water: str
    duration: str
    yield_: str
    note: str


class FertilizerRecommendationResponse(BaseModel):
    nutrient: str
    product: str
    dose: str
    timing: str
    status: str
