# AgriSense FastAPI backend

Independent FastAPI service for the React frontend, PostgreSQL, the existing
scikit-learn artifacts, and ESP32 sensor values relayed by Blynk Cloud. The
legacy `app.py`, model files, notebooks, CSV files, and ESP32 firmware are not
modified by this backend.

## Prerequisites

- Python 3.11–3.13 (use Python 3.12 for the pinned model artifact runtime)
- PostgreSQL 14+
- The existing five model files in the project root (or a configured model dir)
- Blynk Cloud token configured in the backend environment for live hardware

## Setup

From the repository root:

```powershell
py -m venv backend\.venv
backend\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r backend\requirements.txt
Copy-Item backend\.env.example backend\.env
```

Edit `backend/.env`. Set a private PostgreSQL URL, a long random `SECRET_KEY`,
and the Blynk token. `ML_MODEL_DIR=..` points to this repository's model files
when the process is launched from the backend directory. Use an absolute path
if the artifacts are stored elsewhere. Never put secrets in the React `.env`.

Create the database and apply the migration:

```sql
CREATE DATABASE agrisense;
```

```powershell
cd backend
alembic upgrade head
uvicorn app.main:app --reload
```

Interactive API docs are at <http://127.0.0.1:8000/docs>; health is
<http://127.0.0.1:8000/api/health>. The health response reports database
availability independently from application availability. Startup does not
silently create tables; schema changes are managed with Alembic.

## Authentication

Register a user, then log in to obtain a JWT:

```http
POST /api/auth/register
Content-Type: application/json

{"email":"farmer@example.com","full_name":"Farmer Name","password":"a-long-password"}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":"farmer@example.com","password":"a-long-password"}
```

Use `Authorization: Bearer <access_token>` for all farm-scoped API routes.
Registration creates a farm profile and device registry entries only; it does
not fabricate sensor readings. The frontend API seam reads an optional
`agrisense.accessToken` from localStorage and provides `auth.register`,
`auth.login`, `auth.me`, and `auth.logout` helpers. The existing UI has no login
screen; login can be called by an auth screen or client integration before
switching to the live API adapter.

## React integration

The frontend already uses these API paths and shapes in `src/lib/api.js`:

| Frontend call | Backend endpoint |
|---|---|
| `getFarm` | `GET /api/farm` |
| `getSensors` | `GET /api/sensors/latest` |
| `getTrend` | `GET /api/sensors/trend` |
| `getKpis` | `GET /api/dashboard/kpis` |
| `getAnalysis` | `GET /api/analysis/latest` |
| `getHistory` | `GET /api/analysis/history` |
| `getDevices` | `GET /api/devices` |
| `getPinMap` | `GET /api/devices/pins` |
| `getCrops` | `GET /api/crops/recommendations` |
| `getFertilizerPlan` | `GET /api/fertilizer/plan` |
| `getIrrigation` | `GET /api/irrigation/schedule` |
| `getWaterUsage` | `GET /api/irrigation/usage` |
| `getAlerts` | `GET /api/alerts` |
| `analyseSoil` | `POST /api/analysis` |

Set frontend `VITE_USE_MOCK=false` and `VITE_API_BASE_URL=/api`. Vite's existing
development proxy forwards `/api` to FastAPI. Farm data routes require a JWT;
obtain one using the auth helpers before using the live adapter.

Additional endpoints: `GET /api/health`, `/api/dashboard`, `/api/sensors/history`,
`/api/fertilizer/recommendations`, `/api/irrigation/recommendations`,
`/api/history`, `/api/devices/status`, and `/api/recommendations/sustainable`.

## ML and sensor safety

- Loads `quality_model.pkl`, `crop_model.pkl`, `scaler.pkl`, `le_quality.pkl`,
  and `le_crop.pkl` from `ML_MODEL_DIR`.
- Preserves the trained seven-feature order and uses the persisted scaler and
  label encoders. Models are loaded once per process; no retraining occurs.
- Prediction probabilities are returned only when supported by the model.
- Existing Tamil soil-quality and sustainable recommendation copy is retained
  from `app.py` without editing that legacy file.
- The Blynk token is sent only from backend to Blynk. Per-pin errors are
  represented as unavailable/null, not zero. Partial readings are stored for
  history, but prediction requires all seven readings.
- The analysis endpoint accepts validated numeric input as the existing UI
  does, persists prediction/recommendation records, then attempts a best-effort
  recommendation write to V8. The token and Blynk response are never returned.
- Blynk status is inferred from successful reads, not invented signal,
  battery, firmware, or uptime metrics.
- No CSV files are imported, rewritten, or treated as a live database.

The original artifacts were saved by scikit-learn 1.6.1. The requirement pins
that version to minimize pickle compatibility risk. Model outputs are not a
claim of real-world agricultural accuracy.

## Migrations and tests

```powershell
cd backend
alembic upgrade head
pytest -q
```

Use `alembic revision --autogenerate -m "describe schema change"` for future
schema revisions, and inspect the generated migration before applying it.
Tests use temporary SQLite and stub Blynk HTTP responses; they do not query live
hardware or change the source CSV/history files.
