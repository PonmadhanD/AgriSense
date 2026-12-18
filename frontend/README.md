# AgriSense — Frontend

A React dashboard for the IoT-assisted soil health and crop advisory system.
This folder is a **new, self-contained frontend**. It does not modify or import
anything from `../app.py`, the `.pkl` models, the CSV files or the notebooks.

> Status: **layout and page designs only.** No backend or database is wired up.
> Every screen reads from a mock adapter so it can be reviewed immediately.

## Stack

| Layer | Choice |
|---|---|
| Framework | React 18 |
| Build tool | Vite 6 |
| Styling | Tailwind CSS 3 |
| Charts | Recharts 2 |
| Icons | Lucide React |
| Routing | React Router 6 |

## Getting started

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>.

Production build:

```bash
npm run build      # emits dist/
npm run preview    # serves dist/ on :4173
```

Node 18+ is required.

## Languages

The interface ships in English and Tamil. The top-bar selector — and the
“Preferred language” field in Settings — switch the whole app. The choice is
stored under `agrisense.language` in `localStorage` and restored on reload, and
`document.documentElement.lang` plus the document title follow it.

All copy lives in `src/i18n/translations.js`:

- `en` and `ta` share the same nested keys, resolved with `t('nav.dashboard')`.
- `ta.data` maps API/mock values (alerts, sensor hints, device names, product
  names) by their English value, resolved with `td(value)`.
- `localize.js` handles crop, quality, season and water labels, units, and chart
  day labels.

To add a string, add the key to both `en` and `ta`. Components never branch on
the selected language.

## Folder structure

```
frontend/
├── index.html                 Font links, root element
├── package.json               Scripts and dependencies
├── vite.config.js             React plugin, /api dev proxy, chunk splitting
├── tailwind.config.js         Colour, type, radius and shadow tokens
├── postcss.config.js          Tailwind + autoprefixer
├── .env.example               Mock/live switch and API base URL
└── src/
    ├── main.jsx               Mounts <App/> inside router + language provider
    ├── App.jsx                Route table + scroll reset
    ├── index.css              Tailwind layers, focus rings, reduced motion
    │
    ├── layout/
    │   ├── AppShell.jsx       Sidebar + top bar + <Outlet/>
    │   ├── Sidebar.jsx        Grouped nav, device status, user block
    │   ├── Topbar.jsx         Farm context, search, live pill, language, notifications
    │   └── navItems.js        Single source of truth for routes and label keys
    │
    ├── i18n/
    │   ├── translations.js    English + Tamil catalogue (UI copy and data values)
    │   ├── LanguageProvider.jsx Context, localStorage persistence, document lang
    │   └── localize.js        Crop/quality/season labels, units, chart day labels
    │
    ├── components/
    │   ├── ui/                Generic, page-agnostic primitives
    │   │   ├── Card.jsx       Surface + CardHeader
    │   │   ├── Button.jsx     Variants and sizes
    │   │   ├── Badge.jsx      Semantic tones
    │   │   ├── StatCard.jsx   KPI tile
    │   │   ├── Progress.jsx   Labelled meter
    │   │   ├── Field.jsx      Input, Select, Textarea, Toggle
    │   │   ├── PageHeader.jsx Page title, description, actions
    │   │   ├── EmptyState.jsx Dashed empty panel
    │   │   ├── Skeleton.jsx   Loading placeholder
    │   │   ├── LanguageSwitcher.jsx English / தமிழ் selector
    │   │   └── index.js       Barrel export
    │   └── domain/            Agriculture-specific visualisations
    │       ├── SensorBand.jsx Reading plotted against its target band
    │       ├── SensorTile.jsx Single sensor card
    │       ├── QualityMeter.jsx Low / Medium / High segmented meter
    │       ├── TrendChart.jsx Area chart wrapper
    │       ├── NutrientChart.jsx Actual vs target bars
    │       ├── DataTable.jsx  Configurable table
    │       ├── ChartTooltip.jsx Shared tooltip
    │       ├── VideoCard.jsx  Manure tutorial card
    │       └── VideoPlayer.jsx Lazy YouTube embed
    │
    ├── pages/                 One file per route
    │   ├── Dashboard.jsx
    │   ├── LiveMonitoring.jsx
    │   ├── SoilAnalysis.jsx
    │   ├── CropRecommendation.jsx
    │   ├── FertilizerRecommendation.jsx
    │   ├── Irrigation.jsx
    │   ├── HistoryAnalytics.jsx
    │   ├── DeviceManagement.jsx
    │   └── Settings.jsx
    │
    ├── data/
    │   ├── mock.js            Preview dataset (deterministic)
    │   └── organicVideos.js   Manure tutorial catalogue
    └── lib/
        ├── api.js             The only place that talks to a backend
        ├── useAsync.js        Loading / error state hook
        ├── format.js          Range maths, status classification, dates
        ├── icons.js           Sensor key → Lucide icon
        └── cx.js              Class-name joiner
```

## Connecting FastAPI later

All network access is centralised in `src/lib/api.js`. Components never call
`fetch` directly, so no page needs to change.

1. Set the environment:

   ```bash
   VITE_USE_MOCK=false
   VITE_API_BASE_URL=/api
   ```

2. Run FastAPI on `:8000`. Vite already proxies `/api/*` there in development
   (see `vite.config.js`), so no CORS configuration is needed locally.

3. Implement these endpoints:

   | Method | Path | Returns |
   |---|---|---|
   | GET | `/api/farm` | Farm profile |
   | GET | `/api/sensors/latest` | Array of 7 sensor readings |
   | GET | `/api/sensors/trend` | 14-day trend points |
   | GET | `/api/dashboard/kpis` | KPI summary |
   | GET | `/api/analysis/latest` | Current verdict |
   | GET | `/api/analysis/history` | Recorded analyses |
   | POST | `/api/analysis` | Run a prediction |
   | GET | `/api/crops/recommendations` | Ranked crops |
   | GET | `/api/fertilizer/plan` | Nutrient plan |
   | GET | `/api/irrigation/schedule` | Delivery windows |
   | GET | `/api/irrigation/usage` | Daily water volumes |
   | GET | `/api/devices` | Node list |
   | GET | `/api/devices/pins` | Virtual pin map |

   `POST /api/analysis` accepts the seven numeric features and returns
   `{ quality, qualityScore, confidence, crop, cropConfidence, analysedAt, summary, contributions }`.

4. Keep the Blynk token on the server. The browser bundle contains no device
   credentials and never calls Blynk directly — FastAPI owns that integration.

## Design system

- **Colour:** a single green ramp (`brand.50`–`900`) on a near-white canvas,
  with three semantic tones — `good`, `warn`, `bad` — reserved for soil status.
  Colour only ever encodes meaning.
- **Type:** Manrope for UI, JetBrains Mono for all numerals (tabular), Noto Sans
  Tamil for Tamil labels.
- **Structure:** hairline borders and one soft shadow. No gradient heroes, no
  uniform card kit, no emoji.
- **Accessibility:** visible focus rings, `aria-label`s on icon buttons,
  `prefers-reduced-motion` honoured, semantic landmarks, 4.5:1 body contrast.

## What is intentionally not here

No authentication, no database and no Blynk client. Those belong to the FastAPI
layer and are out of scope for this design pass. The only value persisted in the
browser is the selected language.
