<div align="center">

<!-- Animated Banner -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:020817,50:00d4ff,100:7b2fff&height=200&section=header&text=ACPPOS&fontSize=80&fontColor=ffffff&fontAlignY=38&desc=AI-Driven%20Crime%20Prediction%20%26%20Patrol%20Optimization%20System&descSize=18&descAlignY=58&descColor=00d4ff&animation=fadeIn" width="100%"/>

<br/>

<!-- Badges Row 1 -->
<img src="https://img.shields.io/badge/Status-Live%20%F0%9F%9F%A2-00ff88?style=for-the-badge&labelColor=020817"/>
<img src="https://img.shields.io/badge/Version-1.0.0-00d4ff?style=for-the-badge&labelColor=020817"/>
<img src="https://img.shields.io/badge/Made%20by-Priyanshu%20Singh%20%26%20Team-7b2fff?style=for-the-badge&labelColor=020817"/>
<img src="https://img.shields.io/badge/Deployed%20on-Vercel-ffffff?style=for-the-badge&logo=vercel&labelColor=020817"/>

<br/><br/>

<!-- Badges Row 2 -->
<img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white"/>
<img src="https://img.shields.io/badge/FastAPI-0.104-009688?style=for-the-badge&logo=fastapi&logoColor=white"/>
<img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black"/>
<img src="https://img.shields.io/badge/XGBoost-ML-FF6600?style=for-the-badge&logo=xgboost&logoColor=white"/>
<img src="https://img.shields.io/badge/Leaflet-Map-199900?style=for-the-badge&logo=leaflet&logoColor=white"/>

<br/><br/>

<!-- Live Demo Button -->
<a href="https://build-lilac-tau.vercel.app" target="_blank">
  <img src="https://img.shields.io/badge/%F0%9F%9A%80%20VIEW%20LIVE%20DEMO-build--lilac--tau.vercel.app-00d4ff?style=for-the-badge&labelColor=020817&color=00d4ff"/>
</a>

<br/><br/>

</div>

---

<div align="center">

## ⚡ What is ACPPOS?

</div>

> **ACPPOS** is a futuristic **AI-powered crime intelligence command center** that predicts crime risk zones, identifies spatial hotspots using machine learning, and generates optimized police patrol routes — all visualized in a glassmorphic, neon-themed real-time dashboard.

<br/>

---

## 🖥️ Live Dashboard Preview

<div align="center">

| Overview Tab | Crime Map | Patrol Optimizer |
|:---:|:---:|:---:|
| Radial risk gauge + Scatter correlation | Interactive Leaflet map with hotspot clusters | Mumbai A\* route optimizer |
| AI Insight feed | Zone Intelligence panel | 15 real Mumbai zones |

</div>

<br/>

---

## ✨ Key Features

<table>
<tr>
<td width="50%">

### 🧠 AI & Machine Learning
- **XGBoost** classifier for crime risk prediction
- **DBSCAN** clustering for spatial hotspot detection
- **A\* Algorithm** for optimal patrol route planning
- Risk-weighted nearest-neighbour heuristic
- Per-district confidence scores & deltas

</td>
<td width="50%">

### 🗺️ Geospatial Intelligence
- Interactive **Leaflet.js** dark map (CARTO tiles)
- Real-time hotspot markers (Critical → Low)
- Animated patrol route polylines
- ⊕ Recenter button with smooth `flyTo` animation
- Layer toggles: Hotspots · Patrol · Stations

</td>
</tr>
<tr>
<td width="50%">

### 📊 Analytics & Visualization
- **Radial gauge** — district risk scores (circular)
- **Scatter correlation** — actual vs predicted incidents
- **Crime Heatmap** — hour × day intensity grid
- **AI Confidence trend** — weekly model accuracy
- **Crime by Day** — patrol units vs incidents

</td>
<td width="50%">

### 🚔 Interactive Patrol Optimizer
- **15 real Mumbai zones** with GPS coordinates
- Toggle zones on/off, quick-select by risk level
- Live map updates as you build your route
- Animated waypoint sequence (700ms per stop)
- Stats: distance, patrol time, avg risk score

</td>
</tr>
<tr>
<td width="50%">

### 🔍 Smart Filtering
- Country → State → City cascaded dropdowns
- **40+ cities** available instantly (no pre-selection needed)
- Auto-applies on every change (no "Apply" click)
- Reactive KPI cards + map + charts update together
- Active filter chips with color-coded badges

</td>
<td width="50%">

### 🎨 Premium UI/UX
- **Glassmorphism** with `backdrop-filter: blur(20px)`
- **NCRB flip logo** — 3D CSS card, auto-flips every 4s
- Neon cyan/purple color system with glow effects
- Orbitron + JetBrains Mono typography
- Smooth micro-animations on every interaction

</td>
</tr>
</table>

<br/>

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        ACPPOS v1.0                          │
├──────────────────────┬──────────────────────────────────────┤
│     FRONTEND         │           BACKEND                    │
│  React 18 + Leaflet  │       FastAPI + Python               │
│  Recharts + CSS3     │                                      │
│                      │  ┌─────────────────────────────┐    │
│  ┌───────────────┐   │  │   ML Pipeline                │    │
│  │  Dashboard    │◄──┼──│   ┌──────────┐ ┌──────────┐ │    │
│  │  Tabs:        │   │  │   │ XGBoost  │ │  DBSCAN  │ │    │
│  │  • Overview   │   │  │   │ Classifier│ │ Clustering│    │
│  │  • Crime Map  │   │  │   └──────────┘ └──────────┘ │    │
│  │  • Analytics  │   │  │   ┌──────────┐ ┌──────────┐ │    │
│  │  • Patrol     │   │  │   │  A* Path │ │ Scikit-  │ │    │
│  │  • AI Insights│   │  │   │ Optimizer│ │  learn   │ │    │
│  │  • Model Stats│   │  │   └──────────┘ └──────────┘ │    │
│  └───────────────┘   │  └─────────────────────────────┘    │
│                      │                                      │
│  ┌───────────────┐   │  ┌─────────────────────────────┐    │
│  │  API Service  │──►│  │  Data Sources               │    │
│  │  + Mock Data  │   │  │  NCRB · LAPD · Chicago PD   │    │
│  │  Fallback     │   │  │  2010–2023 crime records     │    │
│  └───────────────┘   │  └─────────────────────────────┘    │
└──────────────────────┴──────────────────────────────────────┘
```

<br/>

---

## 🛠️ Tech Stack

<div align="center">

### Backend
| Technology | Purpose |
|:---:|:---:|
| ![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white) | REST API server |
| ![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white) | Core language |
| ![XGBoost](https://img.shields.io/badge/XGBoost-FF6600?style=flat-square) | Crime risk prediction |
| ![Scikit-learn](https://img.shields.io/badge/Scikit--learn-F7931E?style=flat-square&logo=scikit-learn&logoColor=white) | ML preprocessing |
| ![Pandas](https://img.shields.io/badge/Pandas-150458?style=flat-square&logo=pandas&logoColor=white) | Data manipulation |
| DBSCAN | Spatial hotspot clustering |
| A\* Algorithm | Patrol route optimization |
| Joblib | Model serialization |

### Frontend
| Technology | Purpose |
|:---:|:---:|
| ![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black) | UI framework |
| ![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white) | Interactive maps |
| Recharts | Data visualization |
| CSS3 Glassmorphism | Premium UI styling |
| Vercel | Production deployment |

</div>

<br/>

---

## 📂 Project Structure

```
Crime_Prediction_Project/
│
├── 📁 backend/
│   ├── 📁 crime-dashboard/          # React frontend
│   │   ├── 📁 src/
│   │   │   ├── 📁 components/
│   │   │   │   ├── Navbar.js        # Flip-animated NCRB logo + nav
│   │   │   │   ├── CrimeMap.js      # Leaflet map + recenter button
│   │   │   │   ├── FilterPanel.js   # Smart cascaded filters
│   │   │   │   ├── KpiCards.js      # Reactive metric cards
│   │   │   │   ├── PatrolRoutePanel.js  # Interactive A* optimizer
│   │   │   │   ├── OverviewCharts.js    # Radial + Scatter charts
│   │   │   │   ├── AnalyticsPanel.js    # Analytics charts
│   │   │   │   ├── InsightsCharts.js    # AI Confidence + Heatmap
│   │   │   │   ├── AIInsightPanel.js    # AI insight feed
│   │   │   │   └── ModelMetricsPanel.js # XGBoost metrics
│   │   │   ├── 📁 api/
│   │   │   │   └── apiService.js    # API + mock data fallback
│   │   │   └── App.js               # Root + tab routing
│   │   └── package.json
│   │
│   ├── main.py                      # FastAPI entrypoint
│   ├── model.py                     # XGBoost model loader
│   ├── hotspot_engine.py            # DBSCAN hotspot detection
│   ├── patrol_route.py              # A* patrol optimizer
│   └── requirements.txt
│
├── 📁 data/                         # NCRB / LAPD / Chicago datasets
├── 📁 notebooks/                    # EDA & model training notebooks
└── README.md
```

<br/>

---

## 🚀 Getting Started

### Prerequisites
```bash
Python 3.10+    Node.js 18+    npm 9+
```

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/rajpriyanshu148/ACPPOS.git
cd ACPPOS
```

### 2️⃣ Start the Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3️⃣ Start the Frontend
```bash
cd backend/crime-dashboard
npm install
npm start
# Opens at http://localhost:3000
```

### 4️⃣ Or view the live deployment
```
🌐 https://build-lilac-tau.vercel.app
```

<br/>

---

## 🤖 ML Models

### Crime Risk Prediction — XGBoost
```
Input Features:  Hour, Day, Month, District, Crime Type, Weather
Output:          Risk Score (0.0 – 1.0) + Risk Category
Accuracy:        ~87.3% on test set
```

### Hotspot Detection — DBSCAN
```
eps = 0.008 (≈ 800m radius)
min_samples = 5
Output: Spatial clusters labeled Critical / High / Moderate / Low
```

### Patrol Route — A* Algorithm
```
Heuristic:  Haversine distance
Edge Cost:  distance_km ÷ (1 + risk × 2)
Output:     Risk-prioritized closed patrol tour
```

<br/>

---

## 📊 Dashboard Tabs

| Tab | Unique Charts / Features |
|-----|--------------------------|
| 🏠 **Overview** | Radial risk gauge · Actual vs Predicted scatter · AI Insight feed · Hotspot table |
| 🗺️ **Crime Map** | Leaflet dark map · Cluster markers · Patrol polyline · Layer toggles · ⊕ Recenter |
| 📈 **Analytics** | Crime by Hour · Monthly Trend · Crime Category · Incidents vs Patrol Units |
| 🚔 **Patrol Routes** | Interactive Mumbai A\* Optimizer · 15 zones · Live map · Animated sequence |
| 🧠 **AI Insights** | AI Confidence trend · Crime × Time heatmap · District insight feed |
| 📉 **Model Metrics** | XGBoost performance · Feature importance · Confusion metrics |

<br/>

---

## 👨‍💻 Team

<div align="center">

| Role | Name |
|------|------|
| 🧑‍💻 **Project Lead & Full Stack Developer** | **Priyanshu Singh** |
| 🤖 **ML Engineer** | Team |
| 🎨 **UI/UX Designer** | Team |
| 📊 **Data Analyst** | Team |

<br/>

**MCA Final Year Project · 2025–2026**

</div>

<br/>

---

## 📄 License

```
MIT License — Feel free to use, modify and distribute with attribution.
© 2026 Priyanshu Singh & Team
```

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:7b2fff,50:00d4ff,100:020817&height=120&section=footer&animation=fadeIn" width="100%"/>

**Built with ❤️ by Priyanshu Singh & Team**

[![Live Demo](https://img.shields.io/badge/🚀%20Live%20Demo-build--lilac--tau.vercel.app-00d4ff?style=for-the-badge&labelColor=020817)](https://build-lilac-tau.vercel.app)

</div>
