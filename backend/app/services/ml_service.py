from functools import lru_cache
from pathlib import Path
from threading import Lock
from typing import Any

import joblib
import numpy as np
import pandas as pd

from app.core.config import settings


FEATURE_NAMES = ["pH", "Moisture", "Humidity", "Temperature", "Nitrogen", "Phosphorus", "Potassium"]
FEATURE_KEYS = ["ph", "moisture", "humidity", "temperature", "nitrogen", "phosphorus", "potassium"]
ARTIFACTS = {
    "quality_model": "quality_model.pkl",
    "crop_model": "crop_model.pkl",
    "scaler": "scaler.pkl",
    "quality_encoder": "le_quality.pkl",
    "crop_encoder": "le_crop.pkl",
}


class ModelUnavailableError(RuntimeError):
    pass


class PredictionError(RuntimeError):
    pass


class ModelService:
    """Loads the original trained artifacts without retraining or altering them."""

    def __init__(self, model_dir: Path | None = None, artifacts: dict[str, Any] | None = None):
        self.model_dir = model_dir or settings.ml_model_dir
        self._artifacts = artifacts
        self._load_lock = Lock()

    def load(self) -> dict[str, Any]:
        if self._artifacts is not None:
            return self._artifacts
        with self._load_lock:
            if self._artifacts is None:
                missing = [filename for filename in ARTIFACTS.values() if not (self.model_dir / filename).is_file()]
                if missing:
                    raise ModelUnavailableError(
                        f"Required model artifacts missing from {self.model_dir}: {', '.join(missing)}"
                    )
                try:
                    self._artifacts = {
                        key: joblib.load(self.model_dir / filename)
                        for key, filename in ARTIFACTS.items()
                    }
                except Exception as exc:
                    raise ModelUnavailableError(f"Could not load model artifacts: {exc}") from exc
        return self._artifacts

    @staticmethod
    def _decode(encoder: Any, encoded: Any) -> str:
        try:
            return str(encoder.inverse_transform(np.asarray(encoded).reshape(-1))[0])
        except Exception as exc:
            raise PredictionError(f"Could not decode model class: {exc}") from exc

    @staticmethod
    def _probabilities(model: Any, encoder: Any, scaled: np.ndarray) -> dict[str, float]:
        if not hasattr(model, "predict_proba"):
            return {}
        probabilities = model.predict_proba(scaled)[0]
        model_classes = getattr(model, "classes_", range(len(probabilities)))
        result: dict[str, float] = {}
        for encoded_class, probability in zip(model_classes, probabilities):
            label = ModelService._decode(encoder, [encoded_class])
            result[label] = float(probability)
        return result

    def predict(self, values: dict[str, float]) -> dict[str, Any]:
        missing = [key for key in FEATURE_KEYS if key not in values or values[key] is None]
        if missing:
            raise PredictionError(f"Prediction requires all sensor features; missing: {', '.join(missing)}")
        try:
            row = pd.DataFrame([[float(values[key]) for key in FEATURE_KEYS]], columns=FEATURE_NAMES)
            artifacts = self.load()
            scaled = artifacts["scaler"].transform(row)
            quality_model = artifacts["quality_model"]
            crop_model = artifacts["crop_model"]
            quality_encoder = artifacts["quality_encoder"]
            crop_encoder = artifacts["crop_encoder"]
            quality_encoded = quality_model.predict(scaled)
            crop_encoded = crop_model.predict(scaled)
            quality = self._decode(quality_encoder, quality_encoded)
            crop = self._decode(crop_encoder, crop_encoded)
            quality_probabilities = self._probabilities(quality_model, quality_encoder, scaled)
            crop_probabilities = self._probabilities(crop_model, crop_encoder, scaled)
            return {
                "quality": quality,
                "crop": crop,
                "confidence": quality_probabilities.get(quality),
                "crop_confidence": crop_probabilities.get(crop),
                "quality_probabilities": quality_probabilities,
                "crop_probabilities": crop_probabilities,
            }
        except (ModelUnavailableError, PredictionError):
            raise
        except Exception as exc:
            raise PredictionError(f"Model prediction failed: {exc}") from exc


model_service = ModelService()
