from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.connection import Base, get_db
from app.database import models  # noqa: F401
from app.main import app


@pytest.fixture()
def client() -> Generator[TestClient, None, None]:
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSession = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    Base.metadata.create_all(engine)

    def override_get_db():
        db: Session = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(engine)
    engine.dispose()


def register_and_login(client: TestClient) -> str:
    registered = client.post(
        "/api/auth/register",
        json={
            "email": "field@example.com",
            "full_name": "Field Farmer",
            "password": "strong-test-password",
        },
    )
    assert registered.status_code == 201
    login = client.post(
        "/api/auth/login",
        json={"email": "field@example.com", "password": "strong-test-password"},
    )
    assert login.status_code == 200
    return login.json()["access_token"]


def test_health_docs_and_protected_routes(client: TestClient):
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["application"] == "AgriSense API"
    assert client.get("/docs").status_code == 200
    assert client.get("/api/dashboard/kpis").status_code == 401


def test_auth_and_frontend_contract_routes(client: TestClient):
    token = register_and_login(client)
    headers = {"Authorization": f"Bearer {token}"}
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["email"] == "field@example.com"

    expected = {
        "/api/farm": dict,
        "/api/dashboard/kpis": dict,
        "/api/sensors/latest": list,
        "/api/sensors/trend": list,
        "/api/analysis/latest": (dict, type(None)),
        "/api/analysis/history": list,
        "/api/crops/recommendations": list,
        "/api/fertilizer/plan": list,
        "/api/irrigation/schedule": list,
        "/api/irrigation/usage": list,
        "/api/devices": list,
        "/api/devices/pins": list,
        "/api/alerts": list,
    }
    for path, expected_type in expected.items():
        response = client.get(path, headers=headers)
        assert response.status_code == 200, (path, response.text)
        assert isinstance(response.json(), expected_type), path


def test_analysis_persists_ml_result_and_returns_compatible_shape(client: TestClient):
    token = register_and_login(client)
    response = client.post(
        "/api/analysis",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "ph": 6.4,
            "moisture": 58,
            "humidity": 64,
            "temperature": 29.4,
            "nitrogen": 268,
            "phosphorus": 241,
            "potassium": 302,
        },
    )
    assert response.status_code == 200, response.text
    result = response.json()
    assert {"quality", "qualityScore", "confidence", "crop", "cropConfidence", "analysedAt", "summary", "contributions"} <= result.keys()
    assert result["quality"] in {"High", "Medium", "Low"}
    assert result["crop"] in {"Rice", "Millets", "Vegetables"}
    assert result["contributions"] == []
    history = client.get("/api/analysis/history", headers={"Authorization": f"Bearer {token}"})
    assert history.status_code == 200
    assert len(history.json()) == 1
    assert client.get("/api/crops/recommendations", headers={"Authorization": f"Bearer {token}"}).json()
    assert client.get("/api/fertilizer/plan", headers={"Authorization": f"Bearer {token}"}).json()


def test_analysis_rejects_out_of_range_features(client: TestClient):
    token = register_and_login(client)
    response = client.post(
        "/api/analysis",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "ph": 25,
            "moisture": 58,
            "humidity": 64,
            "temperature": 29.4,
            "nitrogen": 268,
            "phosphorus": 241,
            "potassium": 302,
        },
    )
    assert response.status_code == 422
