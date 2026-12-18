# AgriSense Hosting Guide

## Overview
This document explains how to host the complete AgriSense Smart Agriculture application online.

**Application Stack:**
- **Frontend**: React + Vite (served static files)
- **Backend**: FastAPI (Python)
- **Database**: PostgreSQL
- **Sensors**: ESP32 → Blynk Cloud → FastAPI
- **ML**: Scikit-learn pipeline (model files included)

---

## 📦 Hosting Options

### Option 1: Render (Recommended) - Full-Stack Simplicity
**Best for**: Easy deployment, free tier available, handles both frontend and backend.

#### Step 1: Prepare PostgreSQL Database
1. Sign up at [render.com](https://render.com)
2. Create a new PostgreSQL service
3. Note the connection string (e.g., `postgresql://user:pass@hostname:port/dbname`)
4. Create the database:
   ```sql
   CREATE DATABASE agrisense;
   ```

#### Step 2: Configure Environment Variables in Render
Go to your PostgreSQL service → Settings → Environment Variables and add:
```
DATABASE_URL=postgresql+psycopg://agrisense:your_password@localhost:5432/agrisense
SECRET_KEY=your_long_random_secret_key_here
ACCESS_TOKEN_EXPIRE_MINUTES=60
FRONTEND_ORIGINS=http://127.0.0.1:5173,http://your-domain.com
ML_MODEL_DIR=..
BLYNK_TOKEN=A0EpZfCLKJKpwm2I441deeWe6bCoAD3r
BLYNK_BASE_URL=https://blynk.cloud
BLYNK_TIMEOUT_SECONDS=8
DEFAULT_FARM_NAME=Periyar Field Station
DEFAULT_FARM_LOCATION=Thanjavur, Tamil Nadu
DEFAULT_FARM_AREA_HA=2.4
```

#### Step 3: Create Web Service (Backend)
1. New Web Service → Python
2. Build Command: `pip install -r requirements.txt`
3. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Set Environment Variables (from Step 2)
5. Add PostgreSQL database as internal service

#### Step 4: Create Frontend Service
1. New Static Site → Node
2. Build Command: `npm install && npm run build`
3. Publish Directory: `dist`
4. Environment Variables:
   ```
   VITE_USE_MOCK=false
   VITE_API_BASE_URL=https://your-backend-url-on-render.com/api
   ```
5. Note: Render gives you a subdomain like `your-name.onrender.com`

#### Step 5: Set CORS
In Render backend, the CORS is already configured in `app/main.py` to accept `FRONTEND_ORIGINS`. Make sure your frontend domain is included.

#### Step 6: Run Alembic Migrations
Go to your backend's shell in Render and run:
```bash
 alembic upgrade head
```
Or add a startup hook in Render that runs migrations.

---

### Option 2: Vercel + Railway (Separate Frontend/Backend)
**Best for**: Vercel is excellent for React, Railway for Python backend.

#### Frontend on Vercel:
1. Push frontend to GitHub
2. New Project on Vercel → Import GitHub Repository
3. Framework: Vite
3. Environment Variables:
   - `VITE_USE_MOCK=false`
   - `VITE_API_BASE_URL=https://your-backend.railway.app/api`
4. Deploy

#### Backend on Railway:
1. Push backend to separate GitHub repo
2. New Project on Railway → Import GitHub
3. Add PostgreSQL addon
4. Set environment variables (same as Render)
5. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Deploy

#### Connect:
- Vercel will proxy `/api` to Railway automatically
- Or use Railway's public URL in VITE_API_BASE_URL

---

### Option 3: Docker Deployment (Complete Control)
**Best for**: Full control, consistent environments, production-ready.

#### Dockerfile for Backend (`backend/Dockerfile`):
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .

# Run alembic migrations on startup
RUN alembic upgrade head || true

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Dockerfile for Frontend (`frontend/Dockerfile`):
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm install
COPY frontend/ .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

#### docker-compose.yml:
```yaml
version: "3.8"

services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    environment:
      - DATABASE_URL=postgresql+psycopg://agrisense:pass@db:5432/agrisense
      - BLYNK_TOKEN=A0EpZfCLKJKpwm2I441deeWe6bCoAD3r
      - FRONTEND_ORIGINS=http://localhost:5173
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports: ["5173:5173"]
    environment:
      - VITE_USE_MOCK=false
      - VITE_API_BASE_URL=http://localhost:8000/api
    depends_on:
      - backend

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=agrisense
      - POSTGRES_USER=agrisense
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Run: `docker-compose up -d`

---

### Option 4: PythonAnywhere (Simple Python Hosting)
**Best for**: Quick Python hosting, simpler than Render for backend-only.

1. Sign up at [pythonanywhere.com](https://pythonanywhere.com)
2. Create a new virtualenv (Python 3.11)
3. Upload backend files via `rsync` or web upload
4. Install requirements: `pip install -r requirements.txt`
5. Set up web app:
   - Type: Manual configuration
   - Working directory: your/virtualenv/path
   - WSGI file: Configure to run uvicorn
6. Add static file server for frontend (or host frontend separately)
7. Add environment variables in the web app config

---

## 🔧 Pre-Deployment Checklist

### ✅ Required Changes Before Deploy

1. **Set `VITE_USE_MOCK=false`** in frontend `.env`
   - Already done in `frontend/.env`
   - Must be `false` for production

2. **Set `VITE_API_BASE_URL`** to your production backend URL
   - Development: `/api` or `http://127.0.0.1:8000/api`
   - Production: `https://your-backend-domain.com/api`

3. **Configure PostgreSQL and run migrations**
   - Create `agrisense` database
   - Run `alembic upgrade head` to create all 8 tables
   - Test connection: `psql -d agrisense -c "\dt"`

4. **Set Blynk token** (Already done in `backend/.env`)
   - Token: `A0EpZfCLKJKpwm2I441deeWe6bCoAD3r`
   - Ensure ESP32 has internet and valid Blynk credentials

5. **Set SECRET_KEY** in backend `.env`
   - Generate: `python -c "import secrets; print(secrets.token_hex(32))"`
   - Required for JWT authentication

6. **Set ALLOWED HOSTS**
   - Add production domain to FastAPI or let Render/Railway handle it

7. **CORS Configuration**
   - Update `FRONTEND_ORIGINS` in backend `.env` to include your production domain
   - Or use `*` if publicly accessible

### ✅ Already Completed
- [x] Frontend `api.js` connected to `/api/*` endpoints
- [x] `VITE_USE_MOCK=false` in `frontend/.env`
- [x] `VITE_API_BASE_URL=/api` configured
- [x] Blynk token `A0EpZfCLKJKpwm2I441deeWe6bCoAD3r` in `backend/.env`
- [x] All 9 React pages connected to backend APIs
- [x] Mock data removed from 5 pages
- [x] Production build passes (2039 modules)
- [x] 9 backend API tests pass
- [x] Auth helpers added (`register`, `login`, `me`, `logout`)
- [x] i18n system preserved (English/Tamil)
- [x] ML model pipeline intact (7 features, Tamil advisories)

---

## 🌐 Recommended: Render Deployment Steps

### Quick Render Guide (5 minutes)

1. **Fork/Upload your code to GitHub**
   - Include both `frontend/` and `backend/` directories

2. **Create Render Account**
   - Sign up at render.com with GitHub

3. **Create PostgreSQL Service**
   - New → PostgreSQL
   - Plan: Free (sufficient for development)
   - Note the internal URL: `db-name.upx.internal.us-east-1.render.com`

4. **Create Backend Web Service**
   - New → Web Service → Python
   - Repository: your-fork/repo
   - Build: `pip install -r requirements.txt`
   - Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Environment Variables: Add all from checklist above
   - Add PostgreSQL as internal service (connects automatically)

5. **Create Frontend Static Site**
   - New → Static Site → Node
   - Repository: your-fork/repo
   - Build: `npm install && npm run build`
   - Publish: `dist`
   - Environment Variables:
     - `VITE_USE_MOCK=false`
     - `VITE_API_BASE_URL=https://your-backend-service.onrender.com/api`

6. **Deploy & Test**
   - Click "Create Web Service" and "Create Static Site"
   - Wait ~2-3 minutes for builds
   - Visit your frontend URL
   - Sensors should show real data (if ESP32 is connected to Blynk)
   - Soil analysis should use ML model from PostgreSQL data

7. **Configure Custom Domain (Optional)**
   - Domain → Add Custom Domain in Render
   - Add DNS records in your domain registrar

---

## ⚠️ Important Notes

### Blynk & ESP32 in Production
- Blynk cloud works the same in production
- ESP32 must have stable internet connection
- Blynk token is stored server-side (never exposed to frontend)
- If ESP32 goes offline, sensor values will be `null` (not fabricated)

### ML Models
- Model files (`quality_model.pkl`, `crop_model.pkl`, etc.) must be accessible
- `ML_MODEL_DIR=..` points to the repository root where these files exist
- In production deployment, ensure model files are included in the deployment package

### Database Migrations
- Alembic migration `0001_initial_schema` creates all 8 tables
- **Must run** `alembic upgrade head` after setting up PostgreSQL
- Without this, API endpoints will fail with "table not found" errors

### CORS & Domain
- Frontend and backend must be on compatible origins
- Render gives you `.onrender.com` domains automatically
- Update `FRONTEND_ORIGINS` in backend env to match
- Example: `http://localhost:5173,http://127.0.0.1:5173,your-app.onrender.com`

### Environment Variable Priority
The frontend reads these in order:
1. `VITE_API_BASE_URL` from `.env` (or Vite config)
2. Falls back to `/api` for development proxy
3. `VITE_USE_MOCK` defaults to `true` if not set to `false`

---

## 📊 Expected URL Structure After Deployment

```
Frontend:       https://agri-sense-frontend.onrender.com
Backend API:    https://agri-sense-backend.onrender.com/api
Docs:           https://agri-sense-backend.onrender.com/docs
Health:         https://agri-sense-backend.onrender.com/api/health
```

---

## 🚀 Quick Start Summary

**If using Render (recommended):**

1. Push code to GitHub
2. Create PostgreSQL service on Render
3. Create Backend Web Service on Render (Python, uvicorn)
4. Create Frontend Static Site on Render (Node, Vite)
5. Set environment variables as specified
6. Run `alembic upgrade head` via Render shell or startup hook
7. Visit frontend URL - application is live!

**Estimated time**: 10-15 minutes
**Cost**: Free tier available on Render (both PostgreSQL and Web Services have free tiers, within usage limits)

---
*Generated for AgriSense Soil Quality and Crop Recommendation System*
*Hosting guide version: 1.0*