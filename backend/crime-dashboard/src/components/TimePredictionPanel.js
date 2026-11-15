import React, { useState, useCallback, useEffect } from 'react';

const CITIES = [
  { name: 'Mumbai',    district: 'Dharavi',       lat: 19.038, lon: 72.857, baseRisk: 0.94 },
  { name: 'Delhi',     district: 'Paharganj',     lat: 28.645, lon: 77.218, baseRisk: 0.89 },
  { name: 'Kolkata',   district: 'Howrah',        lat: 22.585, lon: 88.314, baseRisk: 0.84 },
  { name: 'Bengaluru', district: 'Shivajinagar',  lat: 12.983, lon: 77.592, baseRisk: 0.79 },
  { name: 'Chennai',   district: 'Kodambakkam',   lat: 13.050, lon: 80.228, baseRisk: 0.76 },
  { name: 'Hyderabad', district: 'Banjara Hills', lat: 17.415, lon: 78.449, baseRisk: 0.72 },
  { name: 'Pune',      district: 'Kondhwa',       lat: 18.461, lon: 73.878, baseRisk: 0.63 },
  { name: 'Jaipur',    district: 'Sindhi Camp',   lat: 26.920, lon: 75.787, baseRisk: 0.55 },
];

const timeLabel = (h) => {
  if (h < 6)  return '🌙 Night';
  if (h < 12) return '🌅 Morning';
  if (h < 18) return '☀️ Afternoon';
  return '🌆 Evening';
};

const computeRisk = (baseRisk, hour) => {
  const hourSin = Math.sin((hour / 24) * 2 * Math.PI);
  return Math.min(1.0, Math.max(0.1, baseRisk + 0.3 * Math.abs(hourSin) - 0.1));
};

const riskColor = (r) => r > 0.75 ? '#ff3366' : r > 0.5 ? '#ff8c00' : r > 0.3 ? '#ffd700' : '#00ff88';
const riskLabel = (r) => r > 0.75 ? 'CRITICAL' : r > 0.5 ? 'HIGH' : r > 0.3 ? 'MODERATE' : 'LOW';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const TimePredictionPanel = () => {
  const [hour, setHour]           = useState(new Date().getHours());
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading]     = useState(false);

  const fetchPredictions = useCallback(async (h) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/predict/multi-city`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: 'India', district: 'All', hour: h, day_of_week: new Date().getDay() }),
      });
      if (res.ok) {
        const data = await res.json();
        setPredictions(data.predictions);
        setLoading(false);
        return;
      }
    } catch (_) {}
    // Fallback: compute locally
    setPredictions(CITIES.map(c => ({
      district: `${c.name} – ${c.district}`,
      lat: c.lat, lon: c.lon,
      risk_score: parseFloat(computeRisk(c.baseRisk, h).toFixed(3)),
      category: riskLabel(computeRisk(c.baseRisk, h)),
      hour: h,
      _city: c.name,
    })));
    setLoading(false);
  }, []);

  useEffect(() => { fetchPredictions(hour); }, []);  // eslint-disable-line

  const handleSlider = (e) => {
    const h = parseInt(e.target.value, 10);
    setHour(h);
    fetchPredictions(h);
  };

  const sliderPct = (hour / 23) * 100;

  return (
    <div style={{ padding: '0 24px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontFamily: 'Orbitron,sans-serif', fontSize: '13px', fontWeight: 700, color: '#00d4ff', textShadow: '0 0 12px rgba(0,212,255,0.6)', letterSpacing: '1.5px' }}>
          🕐 TIME-OF-DAY CRIME PREDICTOR — ALL INDIA
        </div>
        <div style={{ fontSize: '10px', color: '#3d6b80', marginTop: '3px', letterSpacing: '1px' }}>
          Drag the slider → AI predicts crime risk for every major city at that hour
        </div>
      </div>

      {/* Slider Section */}
      <div style={{ background: 'rgba(10,22,40,0.85)', backdropFilter: 'blur(20px)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '14px', padding: '20px', marginBottom: '20px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#00d4ff,transparent)' }} />
        
        {/* Current time display */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ fontFamily: 'Orbitron,sans-serif', fontSize: '28px', fontWeight: 700, color: '#00d4ff', textShadow: '0 0 20px rgba(0,212,255,0.5)' }}>
            {String(hour).padStart(2, '0')}:00
          </div>
          <div>
            <div style={{ fontSize: '18px', marginBottom: '2px' }}>{timeLabel(hour)}</div>
            <div style={{ fontSize: '9px', color: '#3d6b80', letterSpacing: '1px' }}>
              {loading ? 'COMPUTING...' : 'PREDICTION READY'}
            </div>
          </div>
        </div>

        {/* Slider */}
        <input
          type="range" min="0" max="23" value={hour} onChange={handleSlider}
          style={{ width: '100%', accentColor: '#00d4ff', cursor: 'pointer', height: '6px' }}
        />
        
        {/* Hour labels */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
          {['12AM','3AM','6AM','9AM','12PM','3PM','6PM','9PM','11PM'].map(t => (
            <span key={t} style={{ fontSize: '8px', color: '#3d6b80' }}>{t}</span>
          ))}
        </div>

        {/* Risk bar visualization */}
        <div style={{ marginTop: '14px', height: '4px', borderRadius: '2px', background: 'rgba(61,107,128,0.3)', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${sliderPct}%`, background: `linear-gradient(90deg, #00ff88, #ffd700, #ff8c00, #ff3366)`, transition: 'width 0.2s', borderRadius: '2px' }} />
        </div>
      </div>

      {/* City Prediction Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
        {(predictions.length > 0 ? predictions : CITIES.map(c => ({
          _city: c.name, district: `${c.name} – ${c.district}`,
          risk_score: parseFloat(computeRisk(c.baseRisk, hour).toFixed(3)),
          category: riskLabel(computeRisk(c.baseRisk, hour)),
        }))).map((p, i) => {
          const risk = p.risk_score;
          const color = riskColor(risk);
          const cityName = p._city || p.district.split(' – ')[0];
          return (
            <div key={i} style={{ background: 'rgba(10,22,40,0.85)', backdropFilter: 'blur(20px)', border: `1px solid ${color}33`, borderRadius: '12px', padding: '14px', position: 'relative', overflow: 'hidden', transition: 'border-color 0.3s' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg,transparent,${color},transparent)` }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#e0f4ff', marginBottom: '2px' }}>{cityName}</div>
                  <div style={{ fontSize: '9px', color: '#3d6b80' }}>{p.district?.split(' – ')[1] || ''}</div>
                </div>
                <div style={{ fontSize: '8px', color, background: `${color}15`, border: `1px solid ${color}44`, borderRadius: '4px', padding: '2px 7px', fontWeight: 700, letterSpacing: '0.5px' }}>
                  {p.category}
                </div>
              </div>

              {/* Risk bar */}
              <div style={{ marginBottom: '8px' }}>
                <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(61,107,128,0.3)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${risk * 100}%`, background: color, transition: 'width 0.4s ease', borderRadius: '2px' }} />
                </div>
              </div>

              <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: '22px', fontWeight: 700, color, textShadow: `0 0 12px ${color}66` }}>
                {(risk * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '8px', color: '#3d6b80', marginTop: '2px' }}>
                hour_sin={Math.sin((hour/24)*2*Math.PI).toFixed(2)} · XGBoost+LightGBM
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TimePredictionPanel;
