# ACPPOS — AI-Driven Crime Prediction & Patrol Optimization System

> **MCA Final Year Hackathon Project** — Police Intelligence Command Center

![Tech Stack](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.11-009688?style=flat&logo=fastapi)
![XGBoost](https://img.shields.io/badge/XGBoost-Trained-FF6600?style=flat)
![Leaflet](https://img.shields.io/badge/React--Leaflet-Map-3B9B46?style=flat)

## Live Demo

> Deployed on Vercel — [Link appears after deployment]

## Features

| Module | Description |
|--------|-------------|
| 🗺️ **Crime Intelligence Map** | Interactive dark Leaflet map with animated hotspot markers, layer toggles, patrol routes |
| 📊 **Visual Analytics** | 4 Recharts panels — hourly, monthly trend, category donut, severe crime bar |
| 🚔 **A\* Patrol Optimizer** | Animated waypoint sequence with route distance & response time |
| 🤖 **AI Insight Feed** | Live intelligence alerts generated from ML model output |
| 🎯 **Model Metrics** | XGBoost accuracy/precision/recall/F1/AUC-ROC with radar chart |
| 🔍 **Smart Filters** | Country → State → City cascading filter with live map update |
| 📋 **Data Quality Panel** | Dataset source status + preprocessing check results |

## Tech Stack

**Backend:** FastAPI · Python · XGBoost · Scikit-learn · DBSCAN · Joblib · Pandas  
**Frontend:** React 19 · react-leaflet · Recharts · Glassmorphism CSS  
**Datasets:** India NCRB · Los Angeles LAPD · Chicago PD  
**AI Pipeline:** SMOTE · IQR outlier removal · Cyclical encoding · StandardScaler

## Quick Start

### 1. Install frontend dependencies
```bash
cd backend/crime-dashboard
npm install --legacy-peer-deps
```

### 2. Start backend
```bash
cd backend
uvicorn main:app --reload --port 8000
```

### 3. Start frontend
```bash
cd backend/crime-dashboard
npm start
```

Open: **http://localhost:3000**

> The dashboard works fully without the backend using rich mock data.

## Deploy to Vercel

```bash
cd backend/crime-dashboard
npm run build
npx vercel --prod
```

## Project Structure

```
Crime_Prediction_Project/
├── backend/
│   ├── main.py                    # FastAPI backend (8 endpoints)
│   └── crime-dashboard/
│       └── src/
│           ├── App.js             # Main app + tab routing
│           ├── api/apiService.js  # API + mock data layer
│           └── components/
│               ├── Navbar.js
│               ├── KpiCards.js
│               ├── CrimeMap.js         # react-leaflet map
│               ├── AnalyticsPanel.js   # Recharts
│               ├── AIInsightPanel.js
│               ├── PatrolRoutePanel.js # A* visualization
│               ├── ModelMetricsPanel.js
│               ├── FilterPanel.js
│               └── DataQualityPanel.js
├── datasets/
│   └── indian_police_hotspots.csv
├── [1-7]_*.py                     # Data pipeline scripts
└── launch.ps1                     # One-click launch script
```
