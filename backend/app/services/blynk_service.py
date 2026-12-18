from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from typing import Any

import requests

from app.core.config import settings


PIN_FIELDS = {
    "V0": ("ph", "Soil pH", 0, 14, ""),
    "V1": ("moisture", "Soil Moisture", 0, 100, "%"),
    "V2": ("humidity", "Humidity", 0, 100, "%"),
    "V3": ("temperature", "Temperature", -20, 80, "°C"),
    "V4": ("nitrogen", "Nitrogen (N)", 0, 10000, "mg/kg"),
    "V5": ("phosphorus", "Phosphorus (P)", 0, 10000, "mg/kg"),
    "V6": ("potassium", "Potassium (K)", 0, 10000, "mg/kg"),
}


class BlynkError(RuntimeError):
    pass


class BlynkService:
    def __init__(
        self,
        token: str | None = None,
        base_url: str | None = None,
        timeout: float | None = None,
        http: Any = requests,
    ):
        self.token = token if token is not None else settings.blynk_token
        self.base_url = (base_url or settings.blynk_base_url).rstrip("/")
        self.timeout = timeout or settings.blynk_timeout_seconds
        self.http = http
        self.latest_success_at: datetime | None = None

    def _get_number(self, pin: str) -> float:
        if not self.token:
            raise BlynkError("Blynk is not configured")
        try:
            response = self.http.get(
                f"{self.base_url}/external/api/get",
                params={"token": self.token, pin: ""},
                timeout=self.timeout,
            )
            response.raise_for_status()
            value = float(response.text.strip())
        except (requests.RequestException, TypeError, ValueError) as exc:
            raise BlynkError(f"Could not read {pin} from Blynk") from exc
        _, _, minimum, maximum, _ = PIN_FIELDS[pin]
        if not minimum <= value <= maximum:
            raise BlynkError(f"Blynk reading for {pin} is outside the valid range")
        return value

    def read_all(self) -> dict:
        values: dict[str, float | None] = {field: None for field, *_ in PIN_FIELDS.values()}
        errors: dict[str, str] = {}
        available: dict[str, bool] = {field: False for field, *_ in PIN_FIELDS.values()}
        with ThreadPoolExecutor(max_workers=len(PIN_FIELDS)) as executor:
            futures = {
                executor.submit(self._get_number, pin): (pin, field)
                for pin, (field, *_rest) in PIN_FIELDS.items()
            }
            for future in as_completed(futures):
                pin, field = futures[future]
                try:
                    values[field] = future.result()
                    available[field] = True
                except BlynkError as exc:
                    errors[pin] = str(exc)
        successful = any(available.values())
        if successful:
            self.latest_success_at = datetime.now(timezone.utc)
        return {
            "values": values,
            "available": available,
            "errors": errors,
            "recorded_at": self.latest_success_at if successful else None,
            "last_successful_at": self.latest_success_at,
            "complete": all(available.values()),
        }

    def write_recommendation(self, crop: str, quality: str) -> bool:
        if not self.token:
            return False
        try:
            response = self.http.get(
                f"{self.base_url}/external/api/update",
                params={"token": self.token, "V8": f"{crop} - {quality}"},
                timeout=self.timeout,
            )
            response.raise_for_status()
            return True
        except requests.RequestException:
            return False


blynk_service = BlynkService()
