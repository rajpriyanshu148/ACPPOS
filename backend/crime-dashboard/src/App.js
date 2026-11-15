import React, { useState, useEffect, useCallback } from 'react';
import './index.css';
import Navbar from './components/Navbar';
import KpiCards from './components/KpiCards';
import CrimeMap from './components/CrimeMap';
import AnalyticsPanel from './components/AnalyticsPanel';
import AIInsightPanel from './components/AIInsightPanel';
import PatrolRoutePanel from './components/PatrolRoutePanel';
import ModelMetricsPanel from './components/ModelMetricsPanel';
import FilterPanel from './components/FilterPanel';
import DataQualityPanel from './components/DataQualityPanel';
import MultiCityPanel from './components/MultiCityPanel';
import TimePredictionPanel from './components/TimePredictionPanel';
import MobileNav from './components/MobileNav';
import { DistrictRiskRadialChart, ActualVsPredictedScatter } from './components/OverviewCharts';
import { AIConfidenceChart, CrimeHeatmapChart } from './components/InsightsCharts';

import {
  fetchHotspots, fetchStats, fetchPatrolRoute,
  fetchCrimeByHour, fetchMonthlyTrend, fetchCategories,
  fetchAIInsights, fetchModelMetrics,
  fetchCrimeByDay, fetchDistrictRisk, fetchPredictionAccuracy,
  fetchAIConfidence, fetchCrimeHeatmap,
} from './api/apiService';

// ── Loader Overlay ─────────────────────────────────────────────────────────────
const LoaderOverlay = ({ progress }) => (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 9999,
    background: 'linear-gradient(135deg,#020817,#0a1628)',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: '24px',
  }}>
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none',
      backgroundImage: 'linear-gradient(rgba(0,212,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.04) 1px,transparent 1px)',
      backgroundSize: '40px 40px',
    }} />
    <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
      <div style={{
        width: '80px', height: '80px', borderRadius: '20px',
        background: 'linear-gradient(135deg,rgba(0,212,255,0.15),rgba(123,47,255,0.15))',
        border: '2px solid rgba(0,212,255,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '36px', margin: '0 auto 20px',
        boxShadow: '0 0 40px rgba(0,212,255,0.3)',
        animation: 'pulse-neon 2s infinite',
      }}>⚡</div>
      <div style={{
        fontFamily: 'Orbitron,sans-serif', fontSize: '28px', fontWeight: 800,
        color: '#00d4ff', textShadow: '0 0 20px rgba(0,212,255,0.8)', letterSpacing: '6px',
      }}>ACPPOS</div>
      <div style={{
        fontSize: '11px', color: '#7ab8d4', letterSpacing: '3px',
        textTransform: 'uppercase', marginTop: '8px',
      }}>AI Crime Prediction &amp; Patrol Optimization</div>
    </div>
    <div style={{ width: '320px', position: 'relative', zIndex: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ fontSize: '10px', color: '#7ab8d4', letterSpacing: '1px' }}>Initializing Intelligence Systems…</span>
        <span style={{ fontSize: '10px', color: '#00d4ff', fontFamily: 'JetBrains Mono,monospace' }}>
          {Math.min(Math.round(progress), 100)}%
        </span>
      </div>
      <div style={{ height: '4px', background: 'rgba(0,212,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: '2px',
          width: `${Math.min(progress, 100)}%`,
          background: 'linear-gradient(90deg,#00d4ff,#7b2fff)',
          boxShadow: '0 0 10px rgba(0,212,255,0.6)',
          transition: 'width 0.3s ease',
        }} />
      </div>
    </div>
    <div style={{
      fontSize: '10px', color: '#3d6b80',
      fontFamily: 'JetBrains Mono,monospace', letterSpacing: '1px',
      position: 'relative', zIndex: 1,
    }}>
      {progress < 30 ? 'Loading NCRB hotspot data…' :
       progress < 60 ? 'Connecting to AI prediction engine…' :
       progress < 85 ? 'Rendering geospatial intelligence…' :
       'Starting patrol optimization module…'}
    </div>
  </div>
);

// ── Section Divider ────────────────────────────────────────────────────────────
const SectionDivider = ({ label }) => (
  <div style={{ padding: '8px 24px', display: 'flex', alignItems: 'center', gap: '14px' }}>
    <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg,rgba(0,212,255,0.3),transparent)' }} />
    <span style={{
      fontSize: '9px', color: '#3d6b80',
      textTransform: 'uppercase', letterSpacing: '2px',
      fontWeight: 600, whiteSpace: 'nowrap',
    }}>{label}</span>
    <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg,transparent,rgba(0,212,255,0.3))' }} />
  </div>
);

// ── Hotspot Table ──────────────────────────────────────────────────────────────
const RISK_COLORS = { Critical: '#ff3366', High: '#ff8c00', Moderate: '#ffd700', Low: '#00ff88' };

const HotspotTable = ({ hotspots = [] }) => (
  <div style={{ padding: '0 24px 20px' }}>
    <div style={{ background: 'rgba(10,22,40,0.85)', backdropFilter: 'blur(20px)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: '16px', overflow: 'hidden' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr', padding: '12px 20px', background: 'rgba(0,212,255,0.05)', borderBottom: '1px solid rgba(0,212,255,0.15)', fontSize: '9px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 600 }}>
        <span>District / Zone</span><span>Latitude</span><span>Longitude</span><span>Risk Score</span><span>Category</span>
      </div>
      {hotspots.slice(0, 12).map((h, i) => {
        const color = RISK_COLORS[h.Risk_Category] || '#00d4ff';
        const lat = h.grid_lat ?? h.Latitude ?? 0;
        const lon = h.grid_lon ?? h.Longitude ?? 0;
        return (
          <div key={`row-${i}`} style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr', padding: '11px 20px', borderBottom: i < Math.min(hotspots.length, 12) - 1 ? '1px solid rgba(0,212,255,0.06)' : 'none', fontSize: '12px', transition: 'background 0.2s', cursor: 'default' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,212,255,0.04)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
            <span style={{ color: '#e0f4ff', fontWeight: 500 }}>{String(h.police_district || h.District || 'Unknown').substring(0, 55)}</span>
            <span style={{ color: '#7ab8d4', fontFamily: 'JetBrains Mono,monospace', fontSize: '11px' }}>{parseFloat(lat).toFixed(4)}</span>
            <span style={{ color: '#7ab8d4', fontFamily: 'JetBrains Mono,monospace', fontSize: '11px' }}>{parseFloat(lon).toFixed(4)}</span>
            <span style={{ color, fontWeight: 700, fontFamily: 'JetBrains Mono,monospace' }}>{parseFloat(h.Risk_Score || 0).toFixed(3)}</span>
            <span style={{ color, background: `${color}18`, border: `1px solid ${color}33`, borderRadius: '4px', padding: '2px 8px', fontSize: '10px', fontWeight: 700, display: 'inline-block' }}>{h.Risk_Category || 'Unknown'}</span>
          </div>
        );
      })}
      {hotspots.length === 0 && (
        <div style={{ padding: '24px', textAlign: 'center', color: '#3d6b80', fontSize: '12px' }}>
          No hotspot data loaded. Start the backend server or check API connection.
        </div>
      )}
    </div>
  </div>
);

// ── Tab Renderers ──────────────────────────────────────────────────────────────

// Overview: Map + Insights | District Risk + Prediction Accuracy | Hotspot Table
const OverviewTab = ({ hotspots, patrolRoute, insights, districtData, predictionData }) => (
  <div>
    <SectionDivider label="Intelligence Overview" />
    <div style={{ padding: '0 24px', display: 'grid', gridTemplateColumns: '1fr 380px', gap: '16px', height: '580px', marginBottom: '16px' }}>
      <CrimeMap hotspots={hotspots} patrolRoute={patrolRoute} />
      <div style={{ background: 'rgba(10,22,40,0.85)', backdropFilter: 'blur(20px)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: '16px', overflowY: 'auto', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#00d4ff,transparent)', pointerEvents: 'none' }} />
        <AIInsightPanel insights={insights} />
      </div>
    </div>

    <SectionDivider label="Predictive Intelligence" />
    <div style={{ padding: '0 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px', minHeight: '300px' }}>
      <DistrictRiskRadialChart data={districtData} />
      <ActualVsPredictedScatter data={predictionData} />
    </div>

    <SectionDivider label="Hotspot Intelligence Table" />
    <HotspotTable hotspots={hotspots} />
  </div>
);

// Crime Map: Full-screen interactive map only
const CrimeMapTab = ({ hotspots, patrolRoute }) => (
  <div style={{ padding: '0 24px 20px', height: 'calc(100vh - 200px)', minHeight: '500px' }}>
    <CrimeMap hotspots={hotspots} patrolRoute={patrolRoute} />
  </div>
);

// Analytics: 4 unique charts (Hour, Monthly, Category, Day-of-Week)
const AnalyticsTab = ({ hourData, monthlyData, categoryData, dayData }) => (
  <div>
    <SectionDivider label="Visual Intelligence Analytics" />
    <AnalyticsPanel hourData={hourData} monthlyData={monthlyData} categoryData={categoryData} dayData={dayData} />
  </div>
);

// Patrol Routes: Fully interactive self-contained Mumbai A* optimizer
const PatrolTab = () => (
  <div>
    <SectionDivider label="A* Patrol Route Optimization — Mumbai" />
    <PatrolRoutePanel />
  </div>
);

// AI Insights: Insight feed | AI Confidence trend + Crime Heatmap
const InsightsTab = ({ insights, confidenceData, heatmapData }) => (
  <div>
    <SectionDivider label="AI Intelligence Feed" />
    <div style={{ padding: '0 24px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      {/* Left: Insight Feed */}
      <div style={{ background: 'rgba(10,22,40,0.85)', backdropFilter: 'blur(20px)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: '16px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#00d4ff,transparent)', pointerEvents: 'none' }} />
        <AIInsightPanel insights={insights} />
      </div>
      {/* Right: Two new unique charts */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <AIConfidenceChart data={confidenceData} />
        <CrimeHeatmapChart data={heatmapData} />
      </div>
    </div>
  </div>
);

// Model Metrics: Performance metrics + Data quality
const MetricsTab = ({ modelMetrics }) => (
  <div>
    <SectionDivider label="XGBoost Model Performance" />
    <ModelMetricsPanel metrics={modelMetrics} />
    <SectionDivider label="Dataset Intelligence" />
    <DataQualityPanel />
  </div>
);

// ── Main App ───────────────────────────────────────────────────────────────────
function App() {
  const [loading, setLoading]     = useState(true);
  const [progress, setProgress]   = useState(0);
  const [activeTab, setActiveTab] = useState('Overview');

  // Core data
  const [allHotspots, setAllHotspots]       = useState([]);
  const [hotspots, setHotspots]             = useState([]);
  const [stats, setStats]                   = useState(null);
  const [filteredStats, setFilteredStats]   = useState(null); // reactive KPI stats
  const [patrolRoute, setPatrolRoute]       = useState([]);
  const [hourData, setHourData]             = useState([]);
  const [monthlyData, setMonthlyData]       = useState([]);
  const [categoryData, setCategoryData]     = useState([]);
  const [insights, setInsights]             = useState([]);
  const [modelMetrics, setModelMetrics]     = useState({});

  // New unique data
  const [dayData, setDayData]               = useState([]);
  const [allDistrictData, setAllDistrictData] = useState([]);
  const [districtData, setDistrictData]     = useState([]);
  const [predictionData, setPredictionData] = useState([]);
  const [confidenceData, setConfidenceData] = useState([]);
  const [heatmapData, setHeatmapData]       = useState([]);

  // Helper: compute KPI stats from a filtered hotspot list
  const computeStats = useCallback((hs, baseStats) => ({
    total_crimes:     hs.length,
    critical_zones:   hs.filter(h => h.Risk_Category === 'Critical').length,
    high_risk_zones:  hs.filter(h => h.Risk_Category === 'High').length,
    active_districts: new Set(hs.map(h => (h.police_district || '').split('–')[0].trim())).size,
    growth_rate:      baseStats?.growth_rate || '+12.5%',
  }), []);

  // Boot progress animation
  useEffect(() => {
    const ticker = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(ticker); return 100; }
        return Math.min(p + Math.random() * 14, 100);
      });
    }, 100);
    return () => clearInterval(ticker);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      const t = setTimeout(() => setLoading(false), 300);
      return () => clearTimeout(t);
    }
  }, [progress]);

  // Fetch all data once
  const loadData = useCallback(async () => {
    try {
      const [h, s, r, hr, mn, cat, ins, mm, day, dist, pred, conf, heat] = await Promise.all([
        fetchHotspots(),
        fetchStats(),
        fetchPatrolRoute(),
        fetchCrimeByHour(),
        fetchMonthlyTrend(),
        fetchCategories(),
        fetchAIInsights(),
        fetchModelMetrics(),
        fetchCrimeByDay(),
        fetchDistrictRisk(),
        fetchPredictionAccuracy(),
        fetchAIConfidence(),
        fetchCrimeHeatmap(),
      ]);
      const hs   = Array.isArray(h)    ? h    : [];
      const dist2 = Array.isArray(dist)  ? dist : [];
      setAllHotspots(hs);
      setHotspots(hs);
      setStats(s);
      setFilteredStats(s);  // initial: unfiltered
      setPatrolRoute(Array.isArray(r)   ? r   : []);
      setHourData(Array.isArray(hr)  ? hr  : []);
      setMonthlyData(Array.isArray(mn) ? mn  : []);
      setCategoryData(Array.isArray(cat)? cat : []);
      setInsights(Array.isArray(ins) ? ins : []);
      setModelMetrics(mm || {});
      setDayData(Array.isArray(day) ? day : []);
      setAllDistrictData(dist2);
      setDistrictData(dist2);
      setPredictionData(Array.isArray(pred) ? pred : []);
      setConfidenceData(Array.isArray(conf) ? conf : []);
      setHeatmapData(Array.isArray(heat) ? heat : []);
    } catch (err) {
      console.error('Data load error:', err);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Filter handler — updates map, KPIs, district chart reactively ────────────
  const handleFilterChange = useCallback((filters) => {

    let filtered = [...allHotspots];

    // 1. Filter by Risk Level
    if (filters.riskLevel && filters.riskLevel !== 'All Levels') {
      filtered = filtered.filter(h => h.Risk_Category === filters.riskLevel);
    }

    // 2. Filter by City (match district name)
    if (filters.city) {
      filtered = filtered.filter(h =>
        (h.police_district || '').toLowerCase().includes(filters.city.toLowerCase())
      );
    }

    // 3. Filter by State (partial match on district)
    if (filters.state) {
      const stateMap = {
        'Maharashtra': ['Mumbai', 'Pune', 'Nagpur'],
        'Delhi': ['Delhi', 'Paharganj'],
        'Karnataka': ['Bengaluru', 'Bengaluru'],
        'West Bengal': ['Kolkata', 'Howrah'],
        'Tamil Nadu': ['Chennai'],
        'Telangana': ['Hyderabad'],
        'Uttar Pradesh': ['Lucknow'],
        'Rajasthan': ['Jaipur'],
        'Gujarat': ['Ahmedabad', 'Surat'],
        'Maharashtra/Pune': ['Pune'],
      };
      const cities = stateMap[filters.state];
      if (cities) {
        filtered = filtered.filter(h =>
          cities.some(c => (h.police_district || '').toLowerCase().includes(c.toLowerCase()))
        );
      }
    }

    // 4. Update map hotspots
    setHotspots(filtered);

    // 5. Update KPI cards from filtered set
    setFilteredStats(computeStats(filtered, stats));

    // 6. Update district risk chart — filter to matching districts
    if (filters.riskLevel && filters.riskLevel !== 'All Levels') {
      const riskMap = { Critical: 85, High: 70, Moderate: 50, Low: 30 };
      const threshold = riskMap[filters.riskLevel] || 0;
      setDistrictData(allDistrictData.filter(d => d.risk >= threshold - 20));
    } else {
      setDistrictData(allDistrictData);
    }
  }, [allHotspots, allDistrictData, stats, computeStats]);

  // Tab render
  const renderTab = () => {
    switch (activeTab) {
      case 'Overview':
        return <OverviewTab hotspots={hotspots} patrolRoute={patrolRoute} insights={insights} districtData={districtData} predictionData={predictionData} />;
      case 'Crime Map':
        return <CrimeMapTab hotspots={hotspots} patrolRoute={patrolRoute} />;
      case 'Analytics':
        return <AnalyticsTab hourData={hourData} monthlyData={monthlyData} categoryData={categoryData} dayData={dayData} />;
      case 'Patrol Routes':
        return <PatrolTab />;
      case 'AI Insights':
        return <InsightsTab insights={insights} confidenceData={confidenceData} heatmapData={heatmapData} />;
      case 'Model Metrics':
        return <MetricsTab modelMetrics={modelMetrics} />;
      case '⏱ Time Predict':
        return (
          <div>
            <SectionDivider label="Time-of-Day Crime Prediction — All India" />
            <TimePredictionPanel />
          </div>
        );
      case '🌆 Multi-City':
        return (
          <div>
            <SectionDivider label="Multi-City Crime Intelligence Hub" />
            <MultiCityPanel />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {loading && <LoaderOverlay progress={progress} />}

      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg,#020817 0%,#0a1628 50%,#060d1f 100%)',
        opacity: loading ? 0 : 1,
        transition: 'opacity 0.5s ease',
      }}>
        {/* Background grid */}
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
          backgroundImage: 'linear-gradient(rgba(0,212,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.025) 1px,transparent 1px)',
          backgroundSize: '40px 40px',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
          <FilterPanel onFilterChange={handleFilterChange} />
          <KpiCards stats={filteredStats || stats} />
          <div style={{ borderBottom: '1px solid rgba(0,212,255,0.08)', margin: '0 24px' }} />
          <div style={{ paddingBottom: '40px' }}>
            {renderTab()}
          </div>
          <div style={{ textAlign: 'center', padding: '16px 24px', fontSize: '10px', color: '#3d6b80', borderTop: '1px solid rgba(0,212,255,0.08)', letterSpacing: '1px' }}>
            ACPPOS v1.0 &nbsp;|&nbsp; AI-Driven Crime Prediction &amp; Patrol Optimization System &nbsp;|&nbsp;
            <span style={{ color: '#00d4ff' }}>Made by Priyanshu Singh &amp; Team</span> &nbsp;|&nbsp; XGBoost · DBSCAN · A* &nbsp;|&nbsp;
            <span style={{ color: '#00d4ff' }}>NCRB · LAPD · Chicago PD</span>
          </div>
          <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>
      </div>
    </>
  );
}

export default App;
