// API service layer for ACPPOS backend
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const WS_URL = process.env.REACT_APP_WS_URL || (BASE_URL.replace(/^http/, 'ws') + '/ws/crime-stream');

// ── WebSocket Live Crime Stream ──────────────────────────────────────────────
export const subscribeCrimeStream = (onMessage, onError) => {
  try {
    const ws = new WebSocket(WS_URL);
    ws.onopen = () => console.log('📡 Connected to ACPPOS Live Crime Stream');
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (onMessage) onMessage(data);
      } catch (e) {
        console.error('Error parsing stream data', e);
      }
    };
    ws.onerror = (err) => {
      console.warn('WebSocket stream error', err);
      if (onError) onError(err);
    };
    return ws;
  } catch (err) {
    console.warn('Failed to initialize WebSocket', err);
    return null;
  }
};

// ── helpers ──────────────────────────────────────────────────────────────────
const req = async (path) => {
  try {
    const res = await fetch(`${BASE_URL}${path}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`API ${path} unavailable – using mock data`, err.message);
    return null;
  }
};

// ── mock data (fallback when backend is offline) ──────────────────────────────
export const MOCK_HOTSPOTS = [
  { police_district: 'Mumbai – Dharavi',        grid_lat: 19.038, grid_lon: 72.857, Risk_Score: 0.94, Risk_Category: 'Critical', Hotspot_ID: 0 },
  { police_district: 'Delhi – Paharganj',       grid_lat: 28.645, grid_lon: 77.218, Risk_Score: 0.89, Risk_Category: 'Critical', Hotspot_ID: 1 },
  { police_district: 'Kolkata – Howrah',        grid_lat: 22.585, grid_lon: 88.314, Risk_Score: 0.84, Risk_Category: 'Critical', Hotspot_ID: 2 },
  { police_district: 'Bengaluru – Shivajinagar',grid_lat: 12.983, grid_lon: 77.592, Risk_Score: 0.79, Risk_Category: 'High',     Hotspot_ID: 3 },
  { police_district: 'Chennai – Kodambakkam',   grid_lat: 13.050, grid_lon: 80.228, Risk_Score: 0.76, Risk_Category: 'High',     Hotspot_ID: 4 },
  { police_district: 'Hyderabad – Banjara Hills',grid_lat:17.415, grid_lon: 78.449, Risk_Score: 0.72, Risk_Category: 'High',     Hotspot_ID: 5 },
  { police_district: 'Ahmedabad – Kalupur',     grid_lat: 23.026, grid_lon: 72.597, Risk_Score: 0.68, Risk_Category: 'High',     Hotspot_ID: 6 },
  { police_district: 'Pune – Kondhwa',          grid_lat: 18.461, grid_lon: 73.878, Risk_Score: 0.63, Risk_Category: 'High',     Hotspot_ID: 7 },
  { police_district: 'Jaipur – Sindhi Camp',    grid_lat: 26.920, grid_lon: 75.787, Risk_Score: 0.55, Risk_Category: 'Moderate', Hotspot_ID: 8 },
  { police_district: 'Lucknow – Chowk',         grid_lat: 26.872, grid_lon: 80.912, Risk_Score: 0.49, Risk_Category: 'Moderate', Hotspot_ID: 9 },
  { police_district: 'Surat – Udhna',           grid_lat: 21.167, grid_lon: 72.854, Risk_Score: 0.42, Risk_Category: 'Moderate', Hotspot_ID:10 },
  { police_district: 'Patna – Phulwarisharif',  grid_lat: 25.571, grid_lon: 85.101, Risk_Score: 0.38, Risk_Category: 'Moderate', Hotspot_ID:11 },
  { police_district: 'Nagpur – Sitabuldi',      grid_lat: 21.144, grid_lon: 79.088, Risk_Score: 0.31, Risk_Category: 'Low',      Hotspot_ID:12 },
  { police_district: 'Bhopal – Old City',       grid_lat: 23.259, grid_lon: 77.413, Risk_Score: 0.28, Risk_Category: 'Low',      Hotspot_ID:13 },
  { police_district: 'Chandigarh – Sector 17',  grid_lat: 30.740, grid_lon: 76.779, Risk_Score: 0.22, Risk_Category: 'Low',      Hotspot_ID:14 },
];

export const MOCK_STATS = {
  total_crimes: 15,
  critical_zones: 3,
  high_risk_zones: 5,
  active_districts: 15,
  growth_rate: '12.5%',
};

// ── CHART 1: Crime by Hour (Analytics tab only) ───────────────────────────────
export const MOCK_CRIME_BY_HOUR = Array.from({ length: 24 }, (_, h) => ({
  hour: `${h.toString().padStart(2, '0')}:00`,
  crimes: Math.round(30 + 60 * Math.sin(((h - 20) * Math.PI) / 12) ** 2 + Math.random() * 10),
}));

// ── CHART 2: Monthly Trend (Analytics tab only) ───────────────────────────────
export const MOCK_MONTHLY_TREND = [
  { month: 'Jan', crimes: 420, severe: 95 },
  { month: 'Feb', crimes: 380, severe: 82 },
  { month: 'Mar', crimes: 450, severe: 110 },
  { month: 'Apr', crimes: 510, severe: 128 },
  { month: 'May', crimes: 490, severe: 119 },
  { month: 'Jun', crimes: 560, severe: 145 },
  { month: 'Jul', crimes: 620, severe: 162 },
  { month: 'Aug', crimes: 580, severe: 148 },
  { month: 'Sep', crimes: 530, severe: 134 },
  { month: 'Oct', crimes: 470, severe: 115 },
  { month: 'Nov', crimes: 440, severe: 108 },
  { month: 'Dec', crimes: 510, severe: 132 },
];

export const MOCK_CRIME_CATEGORIES = [
  { name: 'Kidnapping & Abduction', value: 38, color: '#ff3366' },
  { name: 'Theft & Robbery',        value: 24, color: '#ff8c00' },
  { name: 'Assault',                value: 18, color: '#ffd700' },
  { name: 'Fraud',                  value: 12, color: '#00d4ff' },
  { name: 'Other IPC',              value:  8, color: '#7b2fff' },
];

// ── CHART 3: Crime by Day of Week (Analytics tab – new) ───────────────────────
export const MOCK_CRIME_BY_DAY = [
  { day: 'Mon', crimes: 340, patrol: 18 },
  { day: 'Tue', crimes: 295, patrol: 16 },
  { day: 'Wed', crimes: 310, patrol: 17 },
  { day: 'Thu', crimes: 370, patrol: 19 },
  { day: 'Fri', crimes: 520, patrol: 24 },
  { day: 'Sat', crimes: 680, patrol: 30 },
  { day: 'Sun', crimes: 610, patrol: 28 },
];

// ── CHART 4: District Risk Comparison (Overview quick section – new) ──────────
export const MOCK_DISTRICT_RISK = [
  { district: 'Mumbai',    risk: 94, predicted: 96 },
  { district: 'Delhi',     risk: 89, predicted: 91 },
  { district: 'Kolkata',   risk: 84, predicted: 80 },
  { district: 'Bengaluru', risk: 79, predicted: 82 },
  { district: 'Chennai',   risk: 76, predicted: 74 },
  { district: 'Hyderabad', risk: 72, predicted: 75 },
  { district: 'Ahmedabad', risk: 68, predicted: 65 },
  { district: 'Pune',      risk: 63, predicted: 67 },
];

// ── CHART 5: Prediction vs Actual (Overview quick section – new) ──────────────
export const MOCK_PREDICTION_ACCURACY = [
  { week: 'W1', actual: 420, predicted: 410, error: 2.4 },
  { week: 'W2', actual: 380, predicted: 395, error: 3.9 },
  { week: 'W3', actual: 510, predicted: 498, error: 2.4 },
  { week: 'W4', actual: 470, predicted: 463, error: 1.5 },
  { week: 'W5', actual: 560, predicted: 572, error: 2.1 },
  { week: 'W6', actual: 620, predicted: 608, error: 1.9 },
  { week: 'W7', actual: 580, predicted: 591, error: 1.9 },
  { week: 'W8', actual: 530, predicted: 521, error: 1.7 },
];

// ── CHART 6: Patrol Efficiency (Patrol tab – new) ─────────────────────────────
export const MOCK_PATROL_EFFICIENCY = [
  { zone: 'Zone A', responseTime: 4.2, coverage: 92, incidents: 14 },
  { zone: 'Zone B', responseTime: 6.8, coverage: 78, incidents: 9  },
  { zone: 'Zone C', responseTime: 5.1, coverage: 85, incidents: 11 },
  { zone: 'Zone D', responseTime: 8.4, coverage: 64, incidents: 6  },
  { zone: 'Zone E', responseTime: 3.9, coverage: 95, incidents: 16 },
];

// ── CHART 7: AI Confidence over time (AI Insights tab – new) ─────────────────
export const MOCK_AI_CONFIDENCE = [
  { date: 'May 14', confidence: 82, alerts: 5 },
  { date: 'May 15', confidence: 85, alerts: 7 },
  { date: 'May 16', confidence: 79, alerts: 9 },
  { date: 'May 17', confidence: 88, alerts: 4 },
  { date: 'May 18', confidence: 91, alerts: 3 },
  { date: 'May 19', confidence: 87, alerts: 6 },
  { date: 'May 20', confidence: 93, alerts: 2 },
  { date: 'May 21', confidence: 94, alerts: 2 },
];

// ── CHART 8: Crime Type × Time heatmap data (AI Insights tab – new) ──────────
export const MOCK_CRIME_HEATMAP = [
  { type: 'Theft',       morning: 45, afternoon: 62, evening: 89, night: 71 },
  { type: 'Assault',     morning: 12, afternoon: 28, evening: 64, night: 88 },
  { type: 'Kidnapping',  morning: 8,  afternoon: 19, evening: 41, night: 56 },
  { type: 'Fraud',       morning: 55, afternoon: 78, evening: 42, night: 18 },
  { type: 'Robbery',     morning: 22, afternoon: 35, evening: 76, night: 92 },
];

export const MOCK_AI_INSIGHTS = [
  { id:  1, type: 'alert',      icon: '⚠️', text: 'Vehicle theft surged 18% in Mumbai – Dharavi: 14 incidents in 6 hrs', time: '2 min ago',  district: 'Mumbai',    riskDelta: +18 },
  { id:  2, type: 'hotspot',    icon: '🔥', text: 'Delhi – Paharganj crossing Critical threshold (Risk: 0.89 → 0.94)', time: '5 min ago',  district: 'Delhi',     riskDelta: +6  },
  { id:  3, type: 'pattern',    icon: '📊', text: 'Night crimes (8PM–11PM) are 72% of total — reinforce evening patrols', time: '12 min ago', district: 'All',       riskDelta: 0   },
  { id:  4, type: 'patrol',     icon: '🚔', text: 'A* rerouting saved 22 min response time in Chennai – Kodambakkam', time: '18 min ago', district: 'Chennai',   riskDelta: -22 },
  { id:  5, type: 'prediction', icon: '🤖', text: 'XGBoost forecasts 23% abduction spike in next 48h — deploy preemptive units', time: '25 min ago', district: 'Delhi', riskDelta: +23 },
  { id:  6, type: 'alert',      icon: '⚠️', text: 'Bengaluru – Shivajinagar DBSCAN cluster radius grew by 1.2 km overnight', time: '31 min ago', district: 'Bengaluru', riskDelta: +12 },
  { id:  7, type: 'pattern',    icon: '📊', text: 'Saturday–Sunday crime rate 34% above weekday baseline across all zones', time: '45 min ago', district: 'All',       riskDelta: 0   },
  { id:  8, type: 'prediction', icon: '🤖', text: 'Fraud cases in Hyderabad predicted ↑29% — financial district on watch', time: '1 hr ago',  district: 'Hyderabad', riskDelta: +29 },
  { id:  9, type: 'patrol',     icon: '🚔', text: 'Kolkata patrol coverage reached 94% of high-risk grid cells this shift', time: '1.5 hr ago', district: 'Kolkata',  riskDelta: -8  },
  { id: 10, type: 'hotspot',    icon: '🔥', text: 'New DBSCAN cluster forming near Pune – Kondhwa junction (eps=0.3)', time: '2 hr ago',  district: 'Pune',      riskDelta: +15 },
];

export const MOCK_PATROL_ROUTE = [
  { name: 'Police HQ',      lat: 19.076, lon: 72.877, type: 'station',  priority: 'base',     risk: 0    },
  { name: 'Zone A – Dharavi', lat: 19.038, lon: 72.857, type: 'hotspot', priority: 'critical', risk: 0.94 },
  { name: 'Zone B – Kurla',   lat: 19.070, lon: 72.879, type: 'hotspot', priority: 'high',     risk: 0.79 },
  { name: 'Zone C – Bandra',  lat: 19.054, lon: 72.840, type: 'hotspot', priority: 'high',     risk: 0.72 },
  { name: 'Zone D – Dadar',   lat: 19.018, lon: 72.843, type: 'hotspot', priority: 'moderate', risk: 0.55 },
];

export const MOCK_MODEL_METRICS = {
  accuracy: 0.876, precision: 0.842, recall: 0.891,
  f1: 0.866, auc_roc: 0.934,
  training_samples: 245000, test_samples: 61250,
};

// ── API functions ─────────────────────────────────────────────────────────────
export const fetchHotspots = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.riskLevel && filters.riskLevel !== 'All Levels') params.set('risk_level', filters.riskLevel);
  const data = await req(`/map-data?${params}`);
  if (data && Array.isArray(data) && data.length > 0) return data;
  return MOCK_HOTSPOTS;
};

export const fetchStats = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.country) params.set('country', filters.country);
  if (filters.state)   params.set('state', filters.state);
  if (filters.riskLevel && filters.riskLevel !== 'All Levels') params.set('risk_level', filters.riskLevel);
  const data = await req(`/dashboard-stats?${params}`);
  return data || MOCK_STATS;
};

export const fetchPatrolRoute = async () => {
  const data = await req('/get-patrol-route');
  if (data && Array.isArray(data) && data.length > 0) {
    return data.map(p => ({ ...p, lat: p.lat ?? p.route_lat, lon: p.lon ?? p.route_lon, name: p.name || 'Waypoint', type: p.type || 'hotspot', priority: p.priority || 'moderate' }));
  }
  return MOCK_PATROL_ROUTE;
};

export const fetchCrimeByHour      = async () => (await req('/analytics/crime-by-hour'))      || MOCK_CRIME_BY_HOUR;
export const fetchMonthlyTrend     = async () => (await req('/analytics/monthly-trend'))      || MOCK_MONTHLY_TREND;
export const fetchCategories       = async () => (await req('/analytics/crime-categories'))   || MOCK_CRIME_CATEGORIES;
export const fetchAIInsights       = async () => (await req('/analytics/ai-insights'))        || MOCK_AI_INSIGHTS;
export const fetchModelMetrics     = async () => (await req('/analytics/model-metrics'))      || MOCK_MODEL_METRICS;
export const fetchCrimeByDay       = async () => (await req('/analytics/crime-by-day'))       || MOCK_CRIME_BY_DAY;
export const fetchDistrictRisk     = async () => (await req('/analytics/district-risk'))      || MOCK_DISTRICT_RISK;
export const fetchPredictionAccuracy = async () => (await req('/analytics/prediction-accuracy')) || MOCK_PREDICTION_ACCURACY;
export const fetchPatrolEfficiency = async () => (await req('/analytics/patrol-efficiency'))  || MOCK_PATROL_EFFICIENCY;
export const fetchAIConfidence     = async () => (await req('/analytics/ai-confidence'))      || MOCK_AI_CONFIDENCE;
export const fetchCrimeHeatmap     = async () => (await req('/analytics/crime-heatmap'))      || MOCK_CRIME_HEATMAP;
