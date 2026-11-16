import React, { useState, useCallback } from 'react';
import {
  MapContainer, TileLayer, CircleMarker, Polyline,
  Marker, Popup, Tooltip, useMap
} from 'react-leaflet';
import L from 'leaflet';

// ── Fix Leaflet default marker icon path (webpack asset path issue) ───────────
try {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
} catch (e) {}

const DEFAULT_CENTER = [20.5937, 78.9629];
const DEFAULT_ZOOM   = 5;

const RISK_CONFIG = {
  Critical: { color: '#ff3366', radius: 18 },
  High:     { color: '#ff8c00', radius: 14 },
  Moderate: { color: '#ffd700', radius: 11 },
  Low:      { color: '#00ff88', radius:  8 },
};

const LAYER_LABELS = {
  hotspots: { label: 'Hotspot Markers', color: '#ff3366' },
  patrol:   { label: 'Patrol Route',    color: '#00d4ff' },
  stations: { label: 'Police Stations', color: '#00ff88' },
};

const MOCK_STATIONS = [
  { name: 'Mumbai Central PS',        lat: 18.966, lon: 72.819 },
  { name: 'Delhi Connaught Place PS', lat: 28.633, lon: 77.219 },
  { name: 'Kolkata Park Street PS',   lat: 22.553, lon: 88.351 },
  { name: 'Bengaluru MG Road PS',     lat: 12.975, lon: 77.606 },
  { name: 'Chennai Anna Nagar PS',    lat: 13.085, lon: 80.215 },
];

const getStationIcon = () => L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 60 60">
    <polygon points="30,4 56,52 4,52" fill="rgba(0,212,255,0.25)" stroke="#00d4ff" stroke-width="3"/>
    <circle cx="30" cy="38" r="7" fill="#00d4ff"/>
  </svg>`,
  className: '',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

// ── Recenter Controller (must live INSIDE MapContainer) ───────────────────────
const RecenterController = ({ trigger }) => {
  const map = useMap();
  React.useEffect(() => {
    if (trigger > 0) {
      map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, {
        animate: true,
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }
  }, [trigger, map]);
  return null;
};

// ── Hotspot Popup ──────────────────────────────────────────────────────────────
const HotspotPopup = ({ h }) => {
  const cfg = RISK_CONFIG[h.Risk_Category] || RISK_CONFIG.Low;
  return (
    <div style={{ fontFamily: 'Inter,sans-serif', padding: '12px', minWidth: '220px' }}>
      <div style={{ fontSize: '10px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px' }}>
        Hotspot Intelligence
      </div>
      <div style={{ fontSize: '13px', fontWeight: 600, color: '#e0f4ff', marginBottom: '10px', lineHeight: 1.4 }}>
        {(h.police_district || h.District || 'Unknown District').substring(0, 60)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
        <div>
          <div style={{ fontSize: '9px', color: '#3d6b80', textTransform: 'uppercase', marginBottom: '2px' }}>Risk Score</div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: cfg.color, fontFamily: 'Orbitron,sans-serif', lineHeight: 1 }}>
            {parseFloat(h.Risk_Score || 0).toFixed(2)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '9px', color: '#3d6b80', textTransform: 'uppercase', marginBottom: '4px' }}>Category</div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: cfg.color, background: `${cfg.color}22`, border: `1px solid ${cfg.color}44`, borderRadius: '5px', padding: '2px 8px', display: 'inline-block' }}>
            {h.Risk_Category}
          </div>
        </div>
      </div>
      <div style={{ fontSize: '10px', color: '#7ab8d4', fontFamily: 'JetBrains Mono,monospace' }}>
        Cluster #{h.Hotspot_ID ?? '—'} &nbsp;|&nbsp;
        {parseFloat(h.grid_lat || 0).toFixed(3)}, {parseFloat(h.grid_lon || 0).toFixed(3)}
      </div>
    </div>
  );
};

// ── Layer Control Panel ────────────────────────────────────────────────────────
const LayerControlPanel = ({ layers, onToggle }) => (
  <div style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 1001, display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <div style={{ background: 'rgba(6,20,45,0.92)', backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '12px', padding: '12px', minWidth: '160px' }}>
      <div style={{ fontSize: '9px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px', fontWeight: 600 }}>Map Layers</div>
      {Object.entries(LAYER_LABELS).map(([key, { label, color }]) => (
        <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', cursor: 'pointer' }} onClick={() => onToggle(key)}>
          <div style={{ width: '28px', height: '14px', borderRadius: '7px', background: layers[key] ? color : 'rgba(61,107,128,0.4)', border: `1px solid ${layers[key] ? color : 'rgba(61,107,128,0.4)'}`, position: 'relative', transition: 'all 0.3s', flexShrink: 0 }}>
            <div style={{ position: 'absolute', top: '1px', left: layers[key] ? '14px' : '1px', width: '10px', height: '10px', borderRadius: '50%', background: '#fff', transition: 'left 0.3s' }} />
          </div>
          <span style={{ fontSize: '10px', color: '#e0f4ff' }}>{label}</span>
        </div>
      ))}
    </div>
    <div style={{ background: 'rgba(6,20,45,0.92)', backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '12px', padding: '12px' }}>
      <div style={{ fontSize: '9px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px', fontWeight: 600 }}>Risk Legend</div>
      {Object.entries(RISK_CONFIG).map(([cat, cfg]) => (
        <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: cfg.color, boxShadow: `0 0 6px ${cfg.color}`, flexShrink: 0 }} />
          <span style={{ fontSize: '10px', color: '#e0f4ff' }}>{cat}</span>
        </div>
      ))}
    </div>
  </div>
);

// ── Stats Panel ────────────────────────────────────────────────────────────────
const StatsPanel = ({ hotspots }) => {
  const counts = { Critical: 0, High: 0, Moderate: 0, Low: 0 };
  hotspots.forEach(h => { if (counts[h.Risk_Category] !== undefined) counts[h.Risk_Category]++; });
  return (
    <div style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 1001, background: 'rgba(6,20,45,0.92)', backdropFilter: 'blur(16px)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '12px', padding: '12px', minWidth: '140px' }}>
      <div style={{ fontSize: '9px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px', fontWeight: 600 }}>Zone Intelligence</div>
      {Object.entries(counts).map(([cat, count]) => (
        <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '10px' }}>
          <span style={{ color: '#7ab8d4' }}>{cat}</span>
          <span style={{ color: RISK_CONFIG[cat]?.color || '#fff', fontWeight: 700, fontFamily: 'JetBrains Mono,monospace' }}>{count}</span>
        </div>
      ))}
      <div style={{ borderTop: '1px solid rgba(0,212,255,0.15)', marginTop: '8px', paddingTop: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
          <span style={{ color: '#7ab8d4' }}>Total</span>
          <span style={{ color: '#00d4ff', fontWeight: 700, fontFamily: 'JetBrains Mono,monospace' }}>{hotspots.length}</span>
        </div>
      </div>
    </div>
  );
};

// ── Recenter Button (outside map, absolute positioned) ────────────────────────
const RecenterButton = ({ onClick, spinning }) => (
  <button
    onClick={onClick}
    title="Recenter map to India"
    style={{
      position: 'absolute',
      bottom: '20px',
      right: '12px',
      zIndex: 1001,
      width: '40px',
      height: '40px',
      borderRadius: '10px',
      background: 'rgba(6,20,45,0.92)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(0,212,255,0.4)',
      boxShadow: '0 0 16px rgba(0,212,255,0.25)',
      color: '#00d4ff',
      fontSize: '18px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.2s',
      outline: 'none',
    }}
    onMouseEnter={e => {
      e.currentTarget.style.background = 'rgba(0,212,255,0.15)';
      e.currentTarget.style.boxShadow = '0 0 24px rgba(0,212,255,0.5)';
      e.currentTarget.style.borderColor = 'rgba(0,212,255,0.8)';
    }}
    onMouseLeave={e => {
      e.currentTarget.style.background = 'rgba(6,20,45,0.92)';
      e.currentTarget.style.boxShadow = '0 0 16px rgba(0,212,255,0.25)';
      e.currentTarget.style.borderColor = 'rgba(0,212,255,0.4)';
    }}
  >
    <span style={{
      display: 'inline-block',
      transition: 'transform 0.8s ease',
      transform: spinning ? 'rotate(360deg)' : 'rotate(0deg)',
    }}>
      ⊕
    </span>
  </button>
);

// ── Error Boundary ─────────────────────────────────────────────────────────────
class MapErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#020817', color: '#7ab8d4', gap: '8px' }}>
          <div style={{ fontSize: '32px' }}>🗺️</div>
          <div style={{ fontSize: '13px' }}>Map initialization error</div>
          <div style={{ fontSize: '10px', color: '#3d6b80' }}>{this.state.error?.message || 'Check browser console'}</div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── Main CrimeMap ──────────────────────────────────────────────────────────────
const CrimeMap = ({ hotspots = [], patrolRoute = [] }) => {
  const [layers, setLayers]     = useState({ hotspots: true, patrol: true, stations: true });
  const [recenterTrigger, setRecenterTrigger] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const toggleLayer = useCallback((key) => setLayers(prev => ({ ...prev, [key]: !prev[key] })), []);

  const handleRecenter = useCallback(() => {
    // Increment trigger → RecenterController picks it up inside the map
    setRecenterTrigger(t => t + 1);
    setSpinning(true);
    setTimeout(() => setSpinning(false), 900);
  }, []);

  const patrolLatLngs = patrolRoute
    .map(p => {
      const lat = p.lat ?? p.route_lat;
      const lon = p.lon ?? p.route_lon;
      return (lat != null && lon != null && !isNaN(lat) && !isNaN(lon)) ? [parseFloat(lat), parseFloat(lon)] : null;
    })
    .filter(Boolean);

  const stationIcon = getStationIcon();

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: '16px', overflow: 'hidden', background: '#020817', border: '1px solid rgba(0,212,255,0.2)' }}>
      <MapErrorBoundary>
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={DEFAULT_ZOOM}
          zoomControl={false}
          attributionControl={true}
          style={{ width: '100%', height: '100%', background: '#020817' }}
        >
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            attribution='Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
            maxZoom={16}
          />

          {/* Recenter controller — lives inside map context */}
          <RecenterController trigger={recenterTrigger} />

          {/* Hotspot circles */}
          {layers.hotspots && hotspots.map((h, idx) => {
            const lat = h.grid_lat ?? h.Latitude;
            const lon = h.grid_lon ?? h.Longitude;
            if (lat == null || lon == null || isNaN(lat) || isNaN(lon)) return null;
            const cfg = RISK_CONFIG[h.Risk_Category] || RISK_CONFIG.Low;
            return (
              <CircleMarker key={`hs-${idx}`} center={[parseFloat(lat), parseFloat(lon)]} radius={cfg.radius} pathOptions={{ color: cfg.color, fillColor: cfg.color, fillOpacity: 0.75, weight: 2 }}>
                <Popup maxWidth={290}><HotspotPopup h={h} /></Popup>
                <Tooltip direction="top" offset={[0, -cfg.radius]}><span style={{ fontFamily: 'Inter,sans-serif', fontSize: '11px', color: cfg.color }}>{(h.police_district || h.District || 'Unknown').substring(0, 40)}</span></Tooltip>
              </CircleMarker>
            );
          })}

          {/* Outer dashed rings for Critical/High */}
          {layers.hotspots && hotspots.map((h, idx) => {
            const lat = h.grid_lat ?? h.Latitude;
            const lon = h.grid_lon ?? h.Longitude;
            if (lat == null || lon == null || isNaN(lat) || isNaN(lon)) return null;
            if (h.Risk_Category !== 'Critical' && h.Risk_Category !== 'High') return null;
            const cfg = RISK_CONFIG[h.Risk_Category];
            return <CircleMarker key={`ring-${idx}`} center={[parseFloat(lat), parseFloat(lon)]} radius={cfg.radius + 8} pathOptions={{ color: cfg.color, fillColor: 'transparent', fillOpacity: 0, weight: 1, opacity: 0.35, dashArray: '4 4' }} />;
          })}

          {/* Patrol polyline */}
          {layers.patrol && patrolLatLngs.length > 1 && <Polyline positions={patrolLatLngs} pathOptions={{ color: '#00d4ff', weight: 3, opacity: 0.9, dashArray: '10 5' }} />}

          {/* Patrol waypoints */}
          {layers.patrol && patrolRoute.map((p, i) => {
            const lat = p.lat ?? p.route_lat;
            const lon = p.lon ?? p.route_lon;
            if (lat == null || lon == null || isNaN(lat) || isNaN(lon)) return null;
            const dotColor = p.type === 'station' ? '#00d4ff' : p.priority === 'critical' ? '#ff3366' : '#00d4ff';
            return (
              <CircleMarker key={`patrol-${i}`} center={[parseFloat(lat), parseFloat(lon)]} radius={p.type === 'station' ? 10 : 7} pathOptions={{ color: '#fff', fillColor: dotColor, fillOpacity: 1, weight: 2 }}>
                <Tooltip direction="top"><span style={{ fontFamily: 'Inter,sans-serif', fontSize: '11px' }}>{p.name || `Waypoint ${i + 1}`}</span></Tooltip>
              </CircleMarker>
            );
          })}

          {/* Police stations */}
          {layers.stations && MOCK_STATIONS.map((s, i) => (
            <Marker key={`station-${i}`} position={[s.lat, s.lon]} icon={stationIcon}>
              <Tooltip direction="top"><span style={{ fontFamily: 'Inter,sans-serif', fontSize: '11px', color: '#00d4ff' }}>{s.name}</span></Tooltip>
            </Marker>
          ))}
        </MapContainer>
      </MapErrorBoundary>

      {/* Scanline overlay */}
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,212,255,0.012) 2px,rgba(0,212,255,0.012) 4px)', pointerEvents: 'none', zIndex: 500, borderRadius: '16px' }} />

      {/* UI overlays */}
      <LayerControlPanel layers={layers} onToggle={toggleLayer} />
      <StatsPanel hotspots={hotspots} />
      <RecenterButton onClick={handleRecenter} spinning={spinning} />
    </div>
  );
};

export default CrimeMap;
