import React, { useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet';

const CITIES_DATA = {
  Mumbai:    { center: [19.076, 72.877], zoom: 12, color: '#ff3366',
    zones: [
      { name: 'Dharavi',      lat: 19.038, lon: 72.857, risk: 0.94, priority: 'critical' },
      { name: 'Govandi',      lat: 19.062, lon: 72.915, risk: 0.91, priority: 'critical' },
      { name: 'Kurla',        lat: 19.073, lon: 72.883, risk: 0.88, priority: 'critical' },
      { name: 'Bandra East',  lat: 19.061, lon: 72.868, risk: 0.76, priority: 'high'     },
      { name: 'Worli',        lat: 19.014, lon: 72.818, risk: 0.72, priority: 'high'     },
    ]},
  Delhi:     { center: [28.650, 77.230], zoom: 12, color: '#ff8c00',
    zones: [
      { name: 'Paharganj',    lat: 28.645, lon: 77.218, risk: 0.89, priority: 'critical' },
      { name: 'Shahdara',     lat: 28.675, lon: 77.288, risk: 0.84, priority: 'critical' },
      { name: 'Rohini',       lat: 28.735, lon: 77.065, risk: 0.76, priority: 'high'     },
      { name: 'Dwarka',       lat: 28.588, lon: 77.059, risk: 0.68, priority: 'high'     },
      { name: 'Saket',        lat: 28.521, lon: 77.213, risk: 0.55, priority: 'moderate' },
    ]},
  Bengaluru: { center: [12.971, 77.594], zoom: 12, color: '#7b2fff',
    zones: [
      { name: 'Shivajinagar', lat: 12.983, lon: 77.592, risk: 0.79, priority: 'high'     },
      { name: 'Kammanahalli', lat: 13.011, lon: 77.647, risk: 0.72, priority: 'high'     },
      { name: 'HSR Layout',   lat: 12.908, lon: 77.637, risk: 0.61, priority: 'high'     },
      { name: 'Yelahanka',    lat: 13.100, lon: 77.597, risk: 0.48, priority: 'moderate' },
    ]},
  Chennai:   { center: [13.067, 80.237], zoom: 12, color: '#00ff88',
    zones: [
      { name: 'Kodambakkam',  lat: 13.050, lon: 80.228, risk: 0.76, priority: 'high'     },
      { name: 'Perambur',     lat: 13.119, lon: 80.235, risk: 0.68, priority: 'high'     },
      { name: 'Ambattur',     lat: 13.098, lon: 80.167, risk: 0.55, priority: 'moderate' },
    ]},
  Kolkata:   { center: [22.572, 88.363], zoom: 12, color: '#ffd700',
    zones: [
      { name: 'Howrah',       lat: 22.585, lon: 88.314, risk: 0.84, priority: 'critical' },
      { name: 'Beliaghata',   lat: 22.573, lon: 88.395, risk: 0.73, priority: 'high'     },
      { name: 'Entally',      lat: 22.552, lon: 88.372, risk: 0.65, priority: 'high'     },
    ]},
  Hyderabad: { center: [17.385, 78.486], zoom: 12, color: '#00d4ff',
    zones: [
      { name: 'Banjara Hills',lat: 17.415, lon: 78.449, risk: 0.72, priority: 'high'     },
      { name: 'Malkajgiri',   lat: 17.459, lon: 78.531, risk: 0.65, priority: 'high'     },
      { name: 'Kukatpally',   lat: 17.494, lon: 78.395, risk: 0.52, priority: 'moderate' },
    ]},
  Pune:      { center: [18.521, 73.854], zoom: 12, color: '#ff8c00',
    zones: [
      { name: 'Kondhwa',      lat: 18.461, lon: 73.878, risk: 0.63, priority: 'high'     },
      { name: 'Hadapsar',     lat: 18.503, lon: 73.934, risk: 0.57, priority: 'high'     },
      { name: 'Wanowrie',     lat: 18.487, lon: 73.900, risk: 0.44, priority: 'moderate' },
    ]},
  Jaipur:    { center: [26.912, 75.787], zoom: 12, color: '#ffd700',
    zones: [
      { name: 'Sindhi Camp',  lat: 26.920, lon: 75.787, risk: 0.55, priority: 'moderate' },
      { name: 'Mansarovar',   lat: 26.853, lon: 75.753, risk: 0.42, priority: 'moderate' },
      { name: 'Vidhyadhar Nagar', lat: 26.961, lon: 75.823, risk: 0.33, priority: 'low' },
    ]},
};

const PRIORITY_COLOR = { critical: '#ff3366', high: '#ff8c00', moderate: '#ffd700', low: '#00ff88' };

const MultiCityPanel = () => {
  const [selectedCity, setSelectedCity] = useState('Mumbai');
  const city = CITIES_DATA[selectedCity];

  return (
    <div style={{ padding: '0 24px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontFamily: 'Orbitron,sans-serif', fontSize: '13px', fontWeight: 700, color: '#00d4ff', textShadow: '0 0 12px rgba(0,212,255,0.6)', letterSpacing: '1.5px' }}>
          🌆 MULTI-CITY CRIME INTELLIGENCE HUB
        </div>
        <div style={{ fontSize: '10px', color: '#3d6b80', marginTop: '3px', letterSpacing: '1px' }}>
          Pan-India hotspot visualization — select any city to explore crime zones
        </div>
      </div>

      {/* City Selector */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {Object.keys(CITIES_DATA).map(c => (
          <button key={c} onClick={() => setSelectedCity(c)}
            style={{ padding: '8px 16px', borderRadius: '8px', border: `1px solid ${selectedCity === c ? CITIES_DATA[c].color : 'rgba(61,107,128,0.3)'}`, background: selectedCity === c ? `${CITIES_DATA[c].color}22` : 'rgba(10,22,40,0.6)', color: selectedCity === c ? CITIES_DATA[c].color : '#7ab8d4', cursor: 'pointer', fontSize: '11px', fontWeight: selectedCity === c ? 700 : 400, transition: 'all 0.2s' }}>
            {c}
          </button>
        ))}
      </div>

      {/* Map + Zone List */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '16px', height: '480px' }}>
        {/* Map */}
        <div style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(0,212,255,0.2)' }}>
          <MapContainer key={selectedCity} center={city.center} zoom={city.zoom} zoomControl={false} style={{ width: '100%', height: '100%', background: '#020817' }}>
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
              attribution='Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
              maxZoom={16}
            />
            {city.zones.map((z, i) => {
              const col = PRIORITY_COLOR[z.priority];
              return (
                <CircleMarker key={i} center={[z.lat, z.lon]} radius={12 + z.risk * 10}
                  pathOptions={{ color: col, fillColor: col, fillOpacity: 0.5, weight: 2 }}>
                  <Tooltip direction="top" permanent={false}>
                    <span style={{ fontSize: '11px', color: col }}>{z.name} · {z.risk.toFixed(2)}</span>
                  </Tooltip>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>

        {/* Zone list */}
        <div style={{ background: 'rgba(10,22,40,0.85)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: '14px', padding: '16px', overflowY: 'auto', position: 'relative' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg,transparent,${city.color},transparent)` }} />
          <div style={{ fontSize: '10px', color: city.color, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '12px' }}>
            {selectedCity} Hotspots
          </div>
          {city.zones.map((z, i) => {
            const col = PRIORITY_COLOR[z.priority];
            return (
              <div key={i} style={{ padding: '10px', borderRadius: '8px', marginBottom: '8px', border: `1px solid ${col}33`, background: `${col}0a` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#e0f4ff' }}>{z.name}</div>
                  <div style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: '13px', color: col, fontWeight: 700 }}>{(z.risk*100).toFixed(0)}%</div>
                </div>
                <div style={{ marginTop: '6px', height: '3px', borderRadius: '2px', background: 'rgba(61,107,128,0.3)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${z.risk*100}%`, background: col, borderRadius: '2px' }} />
                </div>
                <div style={{ fontSize: '8px', color: col, marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{z.priority}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MultiCityPanel;
