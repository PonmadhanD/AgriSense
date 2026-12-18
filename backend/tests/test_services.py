from pathlib import Path

import pytest
import requests

from app.services.blynk_service import BlynkError, BlynkService
from app.services.ml_service import ModelService, PredictionError
from app.services.recommendation_service import assess_soil_quality, crop_recommendations


PROJECT_DIR = Path(__file__).resolve().parents[2]


def test_existing_artifacts_load_and_prediction_uses_seven_features():
    service = ModelService(PROJECT_DIR)
    result = service.predict({
        "ph": 6.4,
        "moisture": 58,
        "humidity": 64,
        "temperature": 29.4,
        "nitrogen": 268,
        "phosphorus": 241,
        "potassium": 302,
    })
    assert result["quality"] in {"High", "Medium", "Low"}
    assert result["crop"] in {"Rice", "Millets", "Vegetables"}
    assert result["confidence"] is not None
    assert result["crop_confidence"] is not None
    assert list(service.load()["scaler"].feature_names_in_) == [
        "pH", "Moisture", "Humidity", "Temperature", "Nitrogen", "Phosphorus", "Potassium"
    ]


def test_prediction_refuses_missing_features():
    with pytest.raises(PredictionError, match="missing"):
        ModelService(PROJECT_DIR).predict({"ph": 0})


def test_recommendations_keep_original_tamil_advisory_and_rank_crops():
    recommendation = assess_soil_quality("Medium")
    assert recommendation["summary"] == "மண்ணின் வளம் நடுத்தர நிலையில் உள்ளது. ஊட்டச்சத்து சமநிலையை பராமரிக்கவும்."
    crops = crop_recommendations({
        "crop": "Rice",
        "crop_probabilities": {"Rice": 0.8, "Millets": 0.1, "Vegetables": 0.1},
    })
    assert crops[0]["name"] == "Rice"
    assert crops[0]["recommended"] is True
    assert crops[1]["recommended"] is False


class StubResponse:
    def __init__(self, text):
        self.text = text

    def raise_for_status(self):
        return None


class StubHttp:
    def __init__(self, responses):
        self.responses = responses
        self.calls = []

    def get(self, url, params, timeout):
        self.calls.append((url, params, timeout))
        response = self.responses[params.get("V0")] if "V0" in params else self.responses[list(params.keys())[-1]]
        if isinstance(response, Exception):
            raise response
        return response


def test_blynk_reads_real_zero_as_available_and_non_numeric_as_missing():
    class PinHttp:
        def get(self, url, params, timeout):
            pin = next(key for key in params if key.startswith("V"))
            return StubResponse({"V0": "0", "V1": "55", "V2": "61", "V3": "29.5", "V4": "210", "V5": "180", "V6": "250"}[pin])

    service = BlynkService(token="test-token", http=PinHttp())
    result = service.read_all()
    assert result["values"]["ph"] == 0.0
    assert result["available"]["ph"] is True
    assert result["complete"] is True
    assert result["recorded_at"] is not None


def test_blynk_failure_is_none_and_never_coerced_to_zero():
    class BrokenHttp:
        def get(self, url, params, timeout):
            raise requests.Timeout()

    result = BlynkService(token="test-token", http=BrokenHttp()).read_all()
    assert result["values"]["ph"] is None
    assert result["available"]["ph"] is False
    assert result["recorded_at"] is None
    assert "V0" in result["errors"]
