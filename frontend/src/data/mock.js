/**
 * Mock dataset used for frontend previews.
 *
 * Values are deliberately consistent with the trained models in the parent
 * project: a "Medium" soil (pH ~6.4, moisture ~58, N/P/K in the 180–350 band)
 * recommends Rice. When the FastAPI service is connected, these exports are
 * replaced by the payloads described in `src/lib/api.js`.
 */

export const farm = {
  name: 'Periyar Field Station',
  farmer: 'Arun Kumar',
  initials: 'AK',
  location: 'Thanjavur, Tamil Nadu',
  area: '2.4 ha',
  primaryCrop: 'Rice',
  season: 'Kharif 2026',
}

export const sensors = [
  {
    key: 'ph',
    label: 'Soil pH',
    short: 'pH',
    value: 6.4,
    unit: '',
    decimals: 1,
    min: 3.5,
    max: 8.5,
    optimal: [6.0, 7.0],
    icon: 'FlaskConical',
    hint: 'Slightly acidic, within the ideal band for paddy.',
  },
  {
    key: 'moisture',
    label: 'Soil Moisture',
    short: 'Moisture',
    value: 58,
    unit: '%',
    decimals: 0,
    min: 0,
    max: 100,
    optimal: [45, 70],
    icon: 'Droplets',
    hint: 'Adequate. Next irrigation window in 6 hours.',
  },
  {
    key: 'humidity',
    label: 'Humidity',
    short: 'Humidity',
    value: 64,
    unit: '%',
    decimals: 0,
    min: 0,
    max: 100,
    optimal: [50, 75],
    icon: 'CloudSun',
    hint: 'Comfortable for the current growth stage.',
  },
  {
    key: 'temperature',
    label: 'Temperature',
    short: 'Temp',
    value: 29.4,
    unit: '°C',
    decimals: 1,
    min: 10,
    max: 50,
    optimal: [22, 32],
    icon: 'Thermometer',
    hint: 'Within range. Watch afternoon peaks above 34°C.',
  },
  {
    key: 'nitrogen',
    label: 'Nitrogen (N)',
    short: 'N',
    value: 268,
    unit: 'mg/kg',
    decimals: 0,
    min: 0,
    max: 500,
    optimal: [180, 350],
    icon: 'Leaf',
    hint: 'Moderate. A split dose is scheduled this week.',
  },
  {
    key: 'phosphorus',
    label: 'Phosphorus (P)',
    short: 'P',
    value: 241,
    unit: 'mg/kg',
    decimals: 0,
    min: 0,
    max: 500,
    optimal: [180, 350],
    icon: 'Atom',
    hint: 'Moderate. No corrective application needed.',
  },
  {
    key: 'potassium',
    label: 'Potassium (K)',
    short: 'K',
    value: 302,
    unit: 'mg/kg',
    decimals: 0,
    min: 0,
    max: 500,
    optimal: [180, 350],
    icon: 'Beaker',
    hint: 'Moderate to good. Maintain current practice.',
  },
]

export const trend = [
  { day: '08 Nov', moisture: 62, temperature: 28.1, humidity: 66, ph: 6.3 },
  { day: '09 Nov', moisture: 58, temperature: 28.6, humidity: 64, ph: 6.35 },
  { day: '10 Nov', moisture: 55, temperature: 29.2, humidity: 63, ph: 6.4 },
  { day: '11 Nov', moisture: 60, temperature: 30.1, humidity: 61, ph: 6.38 },
  { day: '12 Nov', moisture: 64, temperature: 29.4, humidity: 62, ph: 6.42 },
  { day: '13 Nov', moisture: 59, temperature: 28.8, humidity: 65, ph: 6.4 },
  { day: '14 Nov', moisture: 52, temperature: 27.9, humidity: 68, ph: 6.36 },
  { day: '15 Nov', moisture: 48, temperature: 27.4, humidity: 70, ph: 6.33 },
  { day: '16 Nov', moisture: 55, temperature: 28.2, humidity: 67, ph: 6.37 },
  { day: '17 Nov', moisture: 61, temperature: 29.0, humidity: 64, ph: 6.41 },
  { day: '18 Nov', moisture: 66, temperature: 29.8, humidity: 62, ph: 6.44 },
  { day: '19 Nov', moisture: 63, temperature: 30.2, humidity: 60, ph: 6.42 },
  { day: '20 Nov', moisture: 58, temperature: 29.6, humidity: 63, ph: 6.39 },
  { day: '21 Nov', moisture: 58, temperature: 29.4, humidity: 64, ph: 6.4 },
]

export const nutrientBalance = [
  { name: 'Nitrogen', actual: 268, ideal: 265 },
  { name: 'Phosphorus', actual: 241, ideal: 265 },
  { name: 'Potassium', actual: 302, ideal: 265 },
]

export const qualityTrend = [
  { week: 'W31', score: 66 },
  { week: 'W32', score: 68 },
  { week: 'W33', score: 67 },
  { week: 'W34', score: 70 },
  { week: 'W35', score: 69 },
  { week: 'W36', score: 72 },
  { week: 'W37', score: 71 },
  { week: 'W38', score: 74 },
  { week: 'W39', score: 73 },
  { week: 'W40', score: 75 },
  { week: 'W41', score: 74 },
  { week: 'W42', score: 76 },
]

export const currentAnalysis = {
  quality: 'Medium',
  qualityScore: 74,
  confidence: 0.91,
  crop: 'Rice',
  cropTamil: 'நெல்',
  cropConfidence: 0.89,
  analysedAt: '2026-11-21T09:37:54',
  summary:
    'Soil fertility is moderate. Nutrient levels are balanced for paddy; maintain the current schedule and avoid excess nitrogen.',
}

export const history = [
  { id: 'AN-1042', date: '2026-11-21T09:37:54', ph: 6.4, moisture: 58, humidity: 64, temperature: 29.4, n: 268, p: 241, k: 302, quality: 'Medium', crop: 'Rice' },
  { id: 'AN-1041', date: '2026-11-19T08:12:10', ph: 6.42, moisture: 63, humidity: 60, temperature: 30.2, n: 274, p: 238, k: 298, quality: 'Medium', crop: 'Rice' },
  { id: 'AN-1040', date: '2026-11-17T07:55:41', ph: 6.41, moisture: 61, humidity: 64, temperature: 29.0, n: 271, p: 244, k: 305, quality: 'Medium', crop: 'Rice' },
  { id: 'AN-1039', date: '2026-11-15T09:02:33', ph: 6.33, moisture: 48, humidity: 70, temperature: 27.4, n: 262, p: 232, k: 291, quality: 'Medium', crop: 'Rice' },
  { id: 'AN-1038', date: '2026-11-12T08:41:19', ph: 6.42, moisture: 64, humidity: 62, temperature: 29.4, n: 279, p: 249, k: 311, quality: 'Medium', crop: 'Rice' },
  { id: 'AN-1037', date: '2026-11-09T08:20:07', ph: 6.35, moisture: 58, humidity: 64, temperature: 28.6, n: 265, p: 236, k: 296, quality: 'Medium', crop: 'Rice' },
  { id: 'AN-1036', date: '2026-11-06T07:58:52', ph: 5.72, moisture: 41, humidity: 55, temperature: 33.8, n: 168, p: 172, k: 158, quality: 'Low', crop: 'Millets' },
  { id: 'AN-1035', date: '2026-11-03T09:11:44', ph: 7.31, moisture: 78, humidity: 82, temperature: 26.1, n: 382, p: 401, k: 374, quality: 'High', crop: 'Vegetables' },
  { id: 'AN-1034', date: '2026-10-31T08:33:26', ph: 5.48, moisture: 37, humidity: 49, temperature: 35.2, n: 152, p: 149, k: 141, quality: 'Low', crop: 'Millets' },
  { id: 'AN-1033', date: '2026-10-28T09:04:58', ph: 6.28, moisture: 55, humidity: 66, temperature: 28.9, n: 254, p: 251, k: 288, quality: 'Medium', crop: 'Rice' },
]

export const devices = [
  {
    id: 'ESP32-A1',
    name: 'Field Node A',
    location: 'North plot · 1.2 ha',
    status: 'online',
    signal: 82,
    battery: 91,
    firmware: 'v2.4.1',
    lastSeen: '12 seconds ago',
    pins: 8,
    uptime: '99.4%',
  },
  {
    id: 'ESP32-B2',
    name: 'Field Node B',
    location: 'South plot · 1.2 ha',
    status: 'online',
    signal: 64,
    battery: 73,
    firmware: 'v2.4.1',
    lastSeen: '28 seconds ago',
    pins: 8,
    uptime: '97.8%',
  },
  {
    id: 'ESP32-C3',
    name: 'Greenhouse Node',
    location: 'Nursery · 0.2 ha',
    status: 'offline',
    signal: 0,
    battery: 12,
    firmware: 'v2.3.8',
    lastSeen: '3 hours ago',
    pins: 6,
    uptime: '81.2%',
  },
]

export const pinMap = [
  { pin: 'V0', parameter: 'Soil pH', value: '6.4', unit: '', status: 'good' },
  { pin: 'V1', parameter: 'Soil Moisture', value: '58', unit: '%', status: 'good' },
  { pin: 'V2', parameter: 'Humidity', value: '64', unit: '%', status: 'good' },
  { pin: 'V3', parameter: 'Temperature', value: '29.4', unit: '°C', status: 'good' },
  { pin: 'V4', parameter: 'Nitrogen', value: '268', unit: 'mg/kg', status: 'good' },
  { pin: 'V5', parameter: 'Phosphorus', value: '241', unit: 'mg/kg', status: 'warn' },
  { pin: 'V6', parameter: 'Potassium', value: '302', unit: 'mg/kg', status: 'good' },
  { pin: 'V8', parameter: 'Advisory write-back', value: 'Rice — Medium', unit: '', status: 'good' },
]

export const crops = [
  {
    name: 'Rice',
    tamil: 'நெல்',
    suitability: 94,
    recommended: true,
    season: 'Kharif',
    water: 'High',
    duration: '120 days',
    yield: '4.2 t/ha',
    note: 'Best match for the current moisture and nutrient profile.',
  },
  {
    name: 'Millets',
    tamil: 'சிறுதானியம்',
    suitability: 71,
    recommended: false,
    season: 'Rabi',
    water: 'Low',
    duration: '90 days',
    yield: '1.8 t/ha',
    note: 'Viable fallback if moisture drops below 45% for two weeks.',
  },
  {
    name: 'Vegetables',
    tamil: 'காய்கறிகள்',
    suitability: 58,
    recommended: false,
    season: 'Year-round',
    water: 'Medium',
    duration: '75 days',
    yield: '9.6 t/ha',
    note: 'Needs higher potassium than the current soil provides.',
  },
]

export const fertilizerPlan = [
  { nutrient: 'Nitrogen', product: 'Urea (46-0-0)', dose: '48 kg/ha', timing: 'Split — week 3 and week 6', status: 'warn' },
  { nutrient: 'Phosphorus', product: 'DAP (18-46-0)', dose: '32 kg/ha', timing: 'Basal, at transplant', status: 'good' },
  { nutrient: 'Potassium', product: 'Muriate of Potash (0-0-60)', dose: '28 kg/ha', timing: 'Single dose, week 4', status: 'good' },
  { nutrient: 'Organic matter', product: 'Vermicompost', dose: '2.5 t/ha', timing: 'Before land preparation', status: 'good' },
]

export const organicOptions = [
  { name: 'Green Manure', tamil: 'பசுந்தாள் உரம்', benefit: 'Fixes atmospheric nitrogen in situ.' },
  { name: 'Vermicompost', tamil: 'மண்புழு உரம்', benefit: 'Improves biological activity and water retention.' },
  { name: 'Farmyard Manure', tamil: 'தொழு உரம்', benefit: 'Builds organic carbon over the season.' },
  { name: 'Panchagavya', tamil: 'பஞ்சகவ்யம்', benefit: 'Supports natural crop management.' },
  { name: 'Bio-fertilizer', tamil: 'உயிர் உரம்', benefit: 'Improves nutrient availability near the root zone.' },
]

export const irrigationSchedule = [
  { day: 'Today', window: '17:30 – 18:15', duration: '45 min', volume: '1,240 L', status: 'scheduled' },
  { day: 'Tomorrow', window: '06:30 – 07:00', duration: '30 min', volume: '820 L', status: 'planned' },
  { day: 'Wed 25 Nov', window: '17:45 – 18:30', duration: '45 min', volume: '1,240 L', status: 'planned' },
  { day: 'Fri 27 Nov', window: '06:30 – 07:10', duration: '40 min', volume: '1,100 L', status: 'planned' },
]

export const waterUsage = [
  { day: 'Mon', used: 1180, target: 1200 },
  { day: 'Tue', used: 820, target: 900 },
  { day: 'Wed', used: 1260, target: 1200 },
  { day: 'Thu', used: 640, target: 800 },
  { day: 'Fri', used: 1100, target: 1100 },
  { day: 'Sat', used: 900, target: 1000 },
  { day: 'Sun', used: 1240, target: 1200 },
]

export const activity = [
  { id: 1, type: 'analysis', title: 'Soil analysis completed', detail: 'Medium · Rice recommended', time: '2 hours ago', tone: 'good' },
  { id: 2, type: 'device', title: 'Field Node A reconnected', detail: 'Signal restored to 82%', time: '5 hours ago', tone: 'good' },
  { id: 3, type: 'irrigation', title: 'Irrigation cycle completed', detail: '1,240 L delivered to North plot', time: 'Yesterday', tone: 'neutral' },
  { id: 4, type: 'alert', title: 'Moisture below target', detail: 'Dropped to 48% on 15 Nov', time: '6 days ago', tone: 'warn' },
  { id: 5, type: 'device', title: 'Greenhouse Node offline', detail: 'No heartbeat for 3 hours', time: '3 hours ago', tone: 'bad' },
]

export const kpis = {
  soilQuality: 'Medium',
  qualityScore: 74,
  recommendedCrop: 'Rice',
  cropConfidence: 89,
  activeDevices: 2,
  totalDevices: 3,
  openAlerts: 1,
  readingsToday: 1284,
}

export const alerts = [
  {
    id: 'al-1',
    severity: 'bad',
    title: 'Greenhouse Node offline',
    detail: 'No heartbeat since 06:12. Battery at 12%.',
  },
  {
    id: 'al-2',
    severity: 'warn',
    title: 'Phosphorus trending low',
    detail: '241 mg/kg, down 9% over 14 days.',
  },
]
