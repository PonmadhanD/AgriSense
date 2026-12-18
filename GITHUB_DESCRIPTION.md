# AgriSense - Smart Soil & Crop Recommendation System

A full-stack IoT-based smart agriculture platform combining real-time sensor data, machine learning predictions, and farmer-friendly recommendations to optimize soil health and crop yield.

## 🌟 Features

- **Real-time Sensor Monitoring**: pH, moisture, humidity, temp, N/P/K via ESP32→Blynk→FastAPI
- **ML Predictions**: Scikit-learn pipeline for soil quality & crop recommendations
- **9 Integrated Pages**: Dashboard, Live Monitoring, Soil Analysis, Crop Rec, Fertilizer Rec, Irrigation Mgmt, History & Analytics, Device Management, Settings
- **English/Tamil Support**: Full UI localization with Noto Sans Tamil font + localStorage persistence
- **JWT Authentication**: Register/login/me/logout with token management in localStorage
- **History & CSV Export**: PostgreSQL-backed data with date filters and export
- **Error Handling**: Loading spinners, empty states, retry buttons, connection status
- **Mock/Live Mode**: `VITE_USE_MOCK=false` for production data

## 🛠️ Tech Stack

**Frontend**: React 18 + Vite 6, React Router, Tailwind CSS, Lucide React, custom useAsync hook, i18n en/ta  
**Backend**: FastAPI, SQLAlchemy 2.0, Alembic, PostgreSQL, Pydantic, JWT/Argon2, scikit-learn ML pipeline, Blynk IoT  
**Infra**: Alembic migrations (8 tables), Pydantic Settings, CORS, health endpoints

## 📁 Structure

```
agrisense/
├── frontend/           # React Vite SPA • 15 API endpoints • 9 pages • i18n
├── backend/            # FastAPI • 11 routers • SQLAlchemy ORM • Alembic • Blynk service • ML service
├── ML models/          # .pkl artifacts (quality, crop, scaler, encoders)
├── app.py              # Original Streamlit version
└── requirements.txt
```

## 🚀 One-Click Deploy

**Render.com** (recommended):
1. Push to GitHub
2. Create PostgreSQL + Web Service + Static Site
3. Set env vars (Blynk token already included!)
4. Run `alembic upgrade head`
5. Deploy & visit URL

Docker: `docker-compose up --build`  
PythonAnywhere: Manual config (included)

## ✅ Pre-verified

- Production build: 2039 modules ✓
- All 9 pages connected to real APIs ✓
- Mock data removed from all pages ✓
- Blynk token integrated from Streamlit project ✓
- 9/9 backend tests passing ✓
- i18n Tamil/English preserved ✓

## 🎯 Use Cases

Small-scale farmers, ag research, IoT enthusiasts, extension officers, ag-tech students

## 📜 License

See LICENSE for details.

---

*Full-stack integration: React → FastAPI • IoT → ML • Tamil localization • Production-ready*