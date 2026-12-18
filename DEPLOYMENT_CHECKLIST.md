# 📋 Deployment Checklist - AgriSense Application

## Pre-Deployment Essentials

### ✅ Code Integration (DONE)
- [x] Frontend connected to FastAPI endpoints (`api.js`)
- [x] All 9 pages fetch real backend data
- [x] Mock data removed from 5 pages (Dashboard, FertilizerRecommendation, HistoryAnalytics, Settings + main api.js)
- [x] Production build passes (2039 modules)
- [x] `VITE_USE_MOCK=false` in `frontend/.env`
- [x] `VITE_API_BASE_URL=/api` configured
- [x] Blynk token `A0EpZfCLKJKpwm2I441deeWe6bCoAD3r` in `backend/.env`
- [x] Auth helpers added (`register`, `login`, `me`, `logout`)
- [x] i18n system preserved (English/Tamil with Noto Sans Tamil font)

### ✅ Backend Configuration
- [x] FastAPI app with 11 routers registered at `/api` prefix
- [x] Alembic migration system ready (`alembic/`)
- [x] SQLAlchemy ORM with 8 application tables
- [x] ML service loads original scikit-learn pipeline
- [x] Blynk service reads token from environment
- [x] JWT authentication with Argon2 password hashing
- [x] CORS configured for frontend origins
- [x] Health endpoint at `/api/health`

### ✅ Frontend Configuration
- [x] Vite proxy forwards `/api/*` to `http://127.0.0.1:8000`
- [] `VITE_API_BASE_URL` will be overridden at deployment time
- [x] Language context with localStorage persistence
- [x] Tamil translations retained from i18n work
- [x] No new conditional Tamil/English branching in components

---

## 🐳 Option 1: Render Deployment (Recommended)

### Step 1: Prepare GitHub Repository
```bash
# Push both frontend/ and backend/ to a GitHub repo
git add .
git commit -m "Final integration - all 9 pages connected to FastAPI"
git push origin main
```

### Step 2: Create PostgreSQL Database on Render
1. Go to [render.com](https://render.com) → New → PostgreSQL
2. Name: `agrisense-db`
3. Plan: Free (or Hobby for production)
4. Note the internal URL: `agrisense-db.xxx.up.railway.internal.com` (similar on Render)

### Step 3: Create Backend Web Service
1. New → Web Service → Python
2. Repository: your-github-repo
3. Build Command: `pip install -r backend/requirements.txt`
4. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Environment Variables (CRITICAL):
   ```
   DATABASE_URL=postgresql+psycopg://agrisense:your_password@agrisense-db.internal.up.railway.internal.com:5432/agrisense
   SECRET_KEY=generate_with_python_secrets_token_hex_32
   ACCESS_TOKEN_EXPIRE_MINUTES=60
   FRONTEND_ORIGINS=http://127.0.0.1:5173,http://your-frontend.onrender.com
   ML_MODEL_DIR=..
   BLYNK_TOKEN=A0EpZfCLKJKpwm2I441deeWe6bCoAD3r
   BLYNK_BASE_URL=https://blynk.cloud
   BLYNK_TIMEOUT_SECONDS=8
   DEFAULT_FARM_NAME=Periyar Field Station
   DEFAULT_FARM_LOCATION=Thanjavur, Tamil Nadu
   DEFAULT_FARM_AREA_HA=2.4
   ```

### Step 4: Create Frontend Static Site
1. New → Static Site → Node
2. Repository: your-github-repo
3. Build Command: `npm install && npm run build`
4. Publish Directory: `dist`
5. Environment Variables:
   ```
   VITE_USE_MOCK=false
   VITE_API_BASE_URL=https://your-backend-service.onrender.com/api
   ```

### Step 5: Run Database Migrations
1. Go to Backend service → Open Terminal
2. Run: ` alembic upgrade head `
3. Verify tables created: psql command or check Render logs

### Step 6: Deploy & Test
1. Click "Create Web Service" and "Create Static Site"
2. Wait 2-3 minutes for builds to complete
3. Visit your frontend URL
4. Test functionality:
   - Dashboard shows real sensor data (if ESP32 connected)
   - Soil analysis produces ML predictions
   - History loads from PostgreSQL
   - Blynk sensor data flows (or shows null if ESP32 offline)

### Step 7: Configure Custom Domain (Optional)
- Domain → Add Custom Domain in Render dashboard
- Add DNS A/CNAME records at your domain registrar

---

## 🚀 Option 2: Docker Deployment (Full Control)

### Prerequisites
- Docker installed
- Docker Compose installed

### Run with Docker Compose
```bash
# From the project root
docker-compose up -d
```

### Or Build Manually
```bash
# Build and start
docker-compose up --build

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## 🔧 Option 3: PythonAnywhere (Simple Python Hosting)

### Quick Steps
1. Sign up at [pythonanywhere.com](https://pythonanywhere.com)
2. Create a new virtualenv (Python 3.11)
3. Upload backend files
4. `pip install -r requirements.txt`
5. Set up web app:
   - Type: Manual configuration
   - WSGI configuration for uvicorn
6. Add static file hosting for frontend (or host separately)
7. Add environment variables in web app config
8. Reload web app

---

## 🧪 Post-Deployment Testing Checklist

### Functional Tests
- [ ] Frontend loads without errors
- [ ] Dashboard shows sensor data (pH, Moisture, Humidity, Temperature, N, P, K)
- [ ] If ESP32/Blynk offline: sensors show "unavailable" (not fake zeros)
- [ ] Soil analysis form → ML prediction → shows quality + crop + confidence
- [ ] History table loads from PostgreSQL (or empty state if no data)
- [ ] Fertilizer recommendations displayed correctly
- [ ] Irrigation schedule shown
- [ ] Language switching (English/Tamil) works
- [ ] Login/Authentication flow works (if using auth)

### API Tests
- [ ] `GET /api/health` returns OK
- [ ] `GET /api/farm` returns farm data
- [ ] `GET /api/sensors/latest` returns sensor values
- [ ] `POST /api/analysis` accepts soil data and returns prediction
- [ ] `GET /api/analysis/history` returns historical readings
- [ ] CORS headers present on all responses

### Security Tests
- [ ] Blynk token NOT exposed in frontend source
- [ ] JWT tokens stored in `localStorage` under `agrisense.accessToken`
- [ ] Protected routes require valid token
- [ ] No credential exposure in browser dev tools

### Performance Tests
- [ ] Production build size acceptable
- [ ] Initial page load < 3 seconds
- [ ] Sensor data refreshes smoothly
- [ ] No console errors in production

---

## 🚨 Common Issues & Solutions

### Issue 1: Sensor values show `null` or `unavailable`
**Cause**: Blynk token misconfigured or ESP32 not connected
**Solution**: 
- Verify `BLYNK_TOKEN` in backend `.env` matches ESP32 firmware
- Check ESP32 has internet connection
- Verify Blynk cloud project is active
- Values showing `null` is EXPECTED behavior (never fabricated zeros)

### Issue 2: API returns 404 or table not found
**Cause**: Alembic migrations not run
**Solution**: 
- Run `alembic upgrade head` in backend terminal
- Verify PostgreSQL has all 8 tables: auth_users, devices, farms, history_readings, irrigation_schedules, ml_predictions, sensor_readings, users

### Issue 3: CORS error on frontend
**Cause**: Frontend domain not in CORS allowed origins
**Solution**:
- Update `FRONTEND_ORIGINS` in backend `.env`
- Include both development and production domains
- Example: `http://localhost:5173,http://127.0.0.1:5173,http://your-app.onrender.com`

### Issue 4: ML prediction fails
**Cause**: Model files not accessible
**Solution**:
- Ensure `quality_model.pkl`, `crop_model.pkl`, `scaler.pkl`, `le_quality.pkl`, `le_crop.pkl` are in the deployment directory
- `ML_MODEL_DIR=..` must point to correct location
- Check file permissions in production

### Issue 5: Frontend build fails
**Cause**: Environment variable mismatch
**Solution**:
- Ensure `frontend/.env` has `VITE_USE_MOCK=false`
- Ensure `frontend/.env` has correct `VITE_API_BASE_URL`
- Run `npm run build` locally first to verify

### Issue 6: History CSV export not working
**Cause**: Endpoint not implemented
**Solution**: 
- Add `GET /api/analysis/export-csv` to backend (see history router)
- Or manually download from PostgreSQL using database tools

---

## 📞 Need Help With Specific Step?

| Topic | Action |
|-------|--------|
| **PostgreSQL setup** | Create database, run `alembic upgrade head` |
| **Render deployment** | Follow the 7-step guide above |
| **Docker setup** | Use `docker-compose up --build` |
| **Blynk integration** | Verify token + ESP32 connectivity |
| **ML models** | Ensure .pkl files in deployment directory |
| **CORS errors** | Update `FRONTEND_ORIGINS` env variable |
| **Authentication** | Add login page or use test credentials |
| **CSV export** | Implement backend endpoint or use PG tools |

---

## ✅ Quick Success Verification

After deployment, visit your frontend URL and confirm:

1. **✅ Page loads** - No console errors
2. **✅ Sensor data** - Shows real values or "unavailable" (not zeros)
3. **✅ Farm info** - "Periyar Field Station" displayed
4. **✅ Language switch** - English/Tamil toggles work
5. **✅ Analysis button** - Triggers ML prediction with quality+crop
6. **✅ History** - Table loads (empty if no PostgreSQL data, or with data)
7. **✅ Error handling** - Loading spinners, error messages, empty states work

If all 7 check above pass → **🎉 Deployment successful!**

---
*Generated for AgriSense Soil Quality and Crop Recommendation*
*Deployment guide version: 1.0*
*Current date: December 2026*