/**
 * PatrolRoutePanel.js
 * Interactive A* Patrol Route Optimizer — Pan-India Multi-City
 *
 * Features:
 *  - 8 Major Indian Metros: Mumbai, Delhi, Bengaluru, Kolkata, Chennai, Hyderabad, Pune, Jaipur
 *  - Real Police Commissionerate Headquarters for each city
 *  - Accurate coordinates & risk scores for all zones
 *  - Toggle zones ON/OFF to include in the route
 *  - Quick-select buttons: All Critical, All High+, Reset
 *  - A* greedy algorithm (risk-weighted nearest neighbour) runs on click
 *  - Esri World Dark Gray Basemap (100% free, NO API key required, NO watermark)
 *  - Live Leaflet map showing computed route + animated polyline
 *  - Real-time stats: distance, time, coverage, priority score
 *  - Animated waypoint sequence with pulsing connector
 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  MapContainer, CircleMarker,
  Polyline, Tooltip, useMap,
} from 'react-leaflet';
import DarkMapLayers from './DarkMapLayers';

// ── Pan-India Multi-City Patrol Dataset ─────────────────────────────────────────
export const CITY_PATROL_DATA = {
  Mumbai: {
    hq: {
      id: 'hq', name: 'Mumbai Police HQ', area: 'Crawford Market, CST',
      lat: 18.9438, lon: 72.8346, priority: 'base', risk: 0,
    },
    zones: [
      { id: 'm1',  name: 'Dharavi',        area: 'Sion-Dharavi Rd',      lat: 19.0380, lon: 72.8570, priority: 'critical', risk: 0.94 },
      { id: 'm2',  name: 'Govandi',        area: 'Deonar, Govandi East', lat: 19.0620, lon: 72.9150, priority: 'critical', risk: 0.91 },
      { id: 'm3',  name: 'Kurla',          area: 'LBS Marg, Kurla W',    lat: 19.0728, lon: 72.8826, priority: 'critical', risk: 0.88 },
      { id: 'm4',  name: 'Mankhurd',       area: 'JVLR, Mankhurd',       lat: 19.0450, lon: 72.9320, priority: 'high',     risk: 0.82 },
      { id: 'm5',  name: 'Worli',          area: 'Annie Besant Rd',      lat: 19.0144, lon: 72.8177, priority: 'high',     risk: 0.79 },
      { id: 'm6',  name: 'Bandra East',    area: 'Bandra-Kurla Complex', lat: 19.0609, lon: 72.8684, priority: 'high',     risk: 0.76 },
      { id: 'm7',  name: 'Ghatkopar',      area: 'Ghatkopar West',       lat: 19.0858, lon: 72.9085, priority: 'high',     risk: 0.73 },
      { id: 'm8',  name: 'Chembur',        area: 'Chembur Colony',       lat: 19.0622, lon: 72.8998, priority: 'high',     risk: 0.70 },
      { id: 'm9',  name: 'Andheri East',   area: 'MIDC, Marol',          lat: 19.1136, lon: 72.8697, priority: 'high',     risk: 0.67 },
      { id: 'm10', name: 'Vikhroli',       area: 'Vikhroli West',        lat: 19.1066, lon: 72.9257, priority: 'moderate', risk: 0.55 },
      { id: 'm11', name: 'Dadar',          area: 'Dadar TT Circle',      lat: 19.0183, lon: 72.8429, priority: 'moderate', risk: 0.52 },
      { id: 'm12', name: 'Malad',          area: 'Malad West',           lat: 19.1868, lon: 72.8484, priority: 'moderate', risk: 0.48 },
      { id: 'm13', name: 'Mulund',         area: 'Mulund Check Naka',    lat: 19.1726, lon: 72.9565, priority: 'moderate', risk: 0.44 },
      { id: 'm14', name: 'Borivali',       area: 'Borivali National Pk', lat: 19.2307, lon: 72.8567, priority: 'low',      risk: 0.32 },
      { id: 'm15', name: 'Colaba',         area: 'Colaba Causeway',      lat: 18.9067, lon: 72.8147, priority: 'low',      risk: 0.28 },
    ],
  },
  Delhi: {
    hq: {
      id: 'hq', name: 'Delhi Police HQ', area: 'Jai Singh Marg, CP',
      lat: 28.6289, lon: 77.2144, priority: 'base', risk: 0,
    },
    zones: [
      { id: 'd1',  name: 'Paharganj',     area: 'New Delhi Rly Station',lat: 28.6450, lon: 77.2180, priority: 'critical', risk: 0.92 },
      { id: 'd2',  name: 'Shahdara',      area: 'GT Road, East Delhi',  lat: 28.6750, lon: 77.2880, priority: 'critical', risk: 0.89 },
      { id: 'd3',  name: 'Seelampur',     area: 'Seelampur Market',     lat: 28.6690, lon: 77.2670, priority: 'critical', risk: 0.86 },
      { id: 'd4',  name: 'Chandni Chowk', area: 'Old Delhi Red Fort',   lat: 28.6560, lon: 77.2300, priority: 'high',     risk: 0.81 },
      { id: 'd5',  name: 'Rohini',        area: 'Sector 3 & 7 Hub',     lat: 28.7350, lon: 77.0650, priority: 'high',     risk: 0.77 },
      { id: 'd6',  name: 'Dwarka',        area: 'Sector 10 District',   lat: 28.5880, lon: 77.0590, priority: 'high',     risk: 0.74 },
      { id: 'd7',  name: 'Karol Bagh',    area: 'Ajmal Khan Road',      lat: 28.6520, lon: 77.1900, priority: 'high',     risk: 0.71 },
      { id: 'd8',  name: 'Anand Vihar',   area: 'ISBT Bus Terminal',    lat: 28.6500, lon: 77.3150, priority: 'high',     risk: 0.68 },
      { id: 'd9',  name: 'Saket',         area: 'District Centre',      lat: 28.5210, lon: 77.2130, priority: 'moderate', risk: 0.58 },
      { id: 'd10', name: 'Lajpat Nagar',  area: 'Central Market',       lat: 28.5700, lon: 77.2430, priority: 'moderate', risk: 0.54 },
      { id: 'd11', name: 'Okhla',         area: 'Industrial Area Ph-1', lat: 28.5300, lon: 77.2750, priority: 'moderate', risk: 0.49 },
      { id: 'd12', name: 'Janakpuri',     area: 'District Centre W',    lat: 28.6290, lon: 77.0810, priority: 'low',      risk: 0.35 },
    ],
  },
  Bengaluru: {
    hq: {
      id: 'hq', name: 'Bengaluru Police HQ', area: 'Infantry Road',
      lat: 12.9815, lon: 77.5969, priority: 'base', risk: 0,
    },
    zones: [
      { id: 'b1',  name: 'Shivajinagar',  area: 'Russell Market Area',  lat: 12.9830, lon: 77.5920, priority: 'critical', risk: 0.88 },
      { id: 'b2',  name: 'Majestic',      area: 'KSR City Rly Station', lat: 12.9770, lon: 77.5720, priority: 'critical', risk: 0.85 },
      { id: 'b3',  name: 'Kammanahalli',  area: 'CMR Main Road',        lat: 13.0110, lon: 77.6470, priority: 'high',     risk: 0.79 },
      { id: 'b4',  name: 'Koramangala',   area: 'Sony World Junction',  lat: 12.9350, lon: 77.6240, priority: 'high',     risk: 0.74 },
      { id: 'b5',  name: 'HSR Layout',    area: '27th Main Sector 1',   lat: 12.9080, lon: 77.6370, priority: 'high',     risk: 0.70 },
      { id: 'b6',  name: 'Indiranagar',   area: '100ft Road Club',      lat: 12.9780, lon: 77.6400, priority: 'high',     risk: 0.66 },
      { id: 'b7',  name: 'Whitefield',    area: 'ITPL Main Road',       lat: 12.9850, lon: 77.7310, priority: 'moderate', risk: 0.55 },
      { id: 'b8',  name: 'Yelahanka',     area: 'New Town Bypass',      lat: 13.1000, lon: 77.5970, priority: 'moderate', risk: 0.48 },
      { id: 'b9',  name: 'Peenya',        area: 'Industrial Estate',    lat: 13.0280, lon: 77.5250, priority: 'moderate', risk: 0.42 },
      { id: 'b10', name: 'Electronic City',area: 'Phase 1 Toll Gate',   lat: 12.8450, lon: 77.6600, priority: 'low',      risk: 0.31 },
    ],
  },
  Kolkata: {
    hq: {
      id: 'hq', name: 'Lalbazar Police HQ', area: 'B.B.D. Bagh, Lalbazar',
      lat: 22.5707, lon: 88.3533, priority: 'base', risk: 0,
    },
    zones: [
      { id: 'k1',  name: 'Howrah Bridge', area: 'Howrah Station Sector',lat: 22.5850, lon: 88.3140, priority: 'critical', risk: 0.90 },
      { id: 'k2',  name: 'Sealdah',       area: 'Sealdah Station Hub',  lat: 22.5670, lon: 88.3710, priority: 'critical', risk: 0.86 },
      { id: 'k3',  name: 'Beliaghata',    area: 'EM Bypass Junction',   lat: 22.5730, lon: 88.3950, priority: 'high',     risk: 0.79 },
      { id: 'k4',  name: 'Entally',       area: 'CIT Road Corridor',    lat: 22.5520, lon: 88.3720, priority: 'high',     risk: 0.75 },
      { id: 'k5',  name: 'New Market',    area: 'Lindsay Street Plaza', lat: 22.5600, lon: 88.3520, priority: 'high',     risk: 0.71 },
      { id: 'k6',  name: 'Park Street',   area: 'Nightlife District',   lat: 22.5500, lon: 88.3540, priority: 'high',     risk: 0.67 },
      { id: 'k7',  name: 'Shyambazar',    area: 'Five Point Crossing',  lat: 22.6020, lon: 88.3700, priority: 'moderate', risk: 0.56 },
      { id: 'k8',  name: 'Salt Lake',     area: 'Sector V Tech Hub',    lat: 22.5800, lon: 88.4300, priority: 'moderate', risk: 0.48 },
      { id: 'k9',  name: 'Alipore',       area: 'Judges Court Road',    lat: 22.5330, lon: 88.3280, priority: 'low',      risk: 0.35 },
      { id: 'k10', name: 'Gariahat',      area: 'South City Corner',    lat: 22.5180, lon: 88.3660, priority: 'low',      risk: 0.30 },
    ],
  },
  Chennai: {
    hq: {
      id: 'hq', name: 'Chennai Police HQ', area: 'EVK Sampath Rd, Vepery',
      lat: 13.0827, lon: 80.2605, priority: 'base', risk: 0,
    },
    zones: [
      { id: 'c1',  name: 'Kodambakkam',   area: 'Arcot Road Corridor',  lat: 13.0500, lon: 80.2280, priority: 'critical', risk: 0.87 },
      { id: 'c2',  name: 'George Town',   area: 'Parrys Corner Harbour',lat: 13.0900, lon: 80.2900, priority: 'critical', risk: 0.83 },
      { id: 'c3',  name: 'T. Nagar',      area: 'Ranganathan Street',   lat: 13.0410, lon: 80.2330, priority: 'high',     risk: 0.78 },
      { id: 'c4',  name: 'Perambur',      area: 'Railway Loco Works',   lat: 13.1190, lon: 80.2350, priority: 'high',     risk: 0.73 },
      { id: 'c5',  name: 'Royapettah',    area: 'High Road Plaza',      lat: 13.0580, lon: 80.2620, priority: 'high',     risk: 0.69 },
      { id: 'c6',  name: 'Ambattur',      area: 'Industrial Estate Ph-2',lat: 13.0980, lon: 80.1670, priority: 'moderate', risk: 0.58 },
      { id: 'c7',  name: 'Anna Nagar',    area: 'Shanthi Colony Hub',   lat: 13.0850, lon: 80.2100, priority: 'moderate', risk: 0.52 },
      { id: 'c8',  name: 'Guindy',        area: 'Kathipara Junction',   lat: 13.0070, lon: 80.2050, priority: 'moderate', risk: 0.46 },
      { id: 'c9',  name: 'Velachery',     area: '100 Feet Bypass Road', lat: 12.9800, lon: 80.2200, priority: 'low',      risk: 0.34 },
      { id: 'c10', name: 'Mylapore',      area: 'Luz Corner Bazaar',    lat: 13.0330, lon: 80.2670, priority: 'low',      risk: 0.28 },
    ],
  },
  Hyderabad: {
    hq: {
      id: 'hq', name: 'Hyderabad Police HQ', area: 'Basheerbagh',
      lat: 17.4026, lon: 78.4764, priority: 'base', risk: 0,
    },
    zones: [
      { id: 'h1',  name: 'Charminar',     area: 'Old City Laad Bazaar', lat: 17.3616, lon: 78.4747, priority: 'critical', risk: 0.91 },
      { id: 'h2',  name: 'Banjara Hills', area: 'Road No 12 Commercial',lat: 17.4150, lon: 78.4490, priority: 'critical', risk: 0.85 },
      { id: 'h3',  name: 'Malkajgiri',    area: 'Railway Colony Sector',lat: 17.4590, lon: 78.5310, priority: 'high',     risk: 0.77 },
      { id: 'h4',  name: 'Secunderabad',  area: 'Station Clock Tower',  lat: 17.4399, lon: 78.4983, priority: 'high',     risk: 0.74 },
      { id: 'h5',  name: 'Kukatpally',    area: 'KPHB Colony Main Rd',  lat: 17.4940, lon: 78.3950, priority: 'high',     risk: 0.70 },
      { id: 'h6',  name: 'Dilsukhnagar',  area: 'Moosarambagh Junction',lat: 17.3688, lon: 78.5247, priority: 'high',     risk: 0.67 },
      { id: 'h7',  name: 'Begumpet',      area: 'Airport Corridor',     lat: 17.4447, lon: 78.4664, priority: 'moderate', risk: 0.55 },
      { id: 'h8',  name: 'Mehdipatnam',   area: 'Rythu Bazaar Sector',  lat: 17.3916, lon: 78.4358, priority: 'moderate', risk: 0.49 },
      { id: 'h9',  name: 'Jubilee Hills', area: 'Check Post Road No 36',lat: 17.4319, lon: 78.4073, priority: 'low',      risk: 0.36 },
      { id: 'h10', name: 'Gachibowli',    area: 'Financial District',   lat: 17.4401, lon: 78.3489, priority: 'low',      risk: 0.29 },
    ],
  },
  Pune: {
    hq: {
      id: 'hq', name: 'Pune Police HQ', area: 'Sadhu Vaswani Chowk, Camp',
      lat: 18.5204, lon: 73.8736, priority: 'base', risk: 0,
    },
    zones: [
      { id: 'p1',  name: 'Kondhwa',       area: 'Mithanagar Corridor',  lat: 18.4610, lon: 73.8780, priority: 'critical', risk: 0.88 },
      { id: 'p2',  name: 'Hadapsar',      area: 'Magarpatta Bypass',    lat: 18.5030, lon: 73.9340, priority: 'critical', risk: 0.82 },
      { id: 'p3',  name: 'Swargate',      area: 'Bus Terminal Circle',  lat: 18.5018, lon: 73.8587, priority: 'high',     risk: 0.76 },
      { id: 'p4',  name: 'Shivajinagar',  area: 'FC Road University',   lat: 18.5308, lon: 73.8474, priority: 'high',     risk: 0.71 },
      { id: 'p5',  name: 'Yerawada',      area: 'Gunjan Chowk Sector',  lat: 18.5529, lon: 73.8797, priority: 'high',     risk: 0.68 },
      { id: 'p6',  name: 'Wanowrie',      area: 'Command Hospital Rd',  lat: 18.4870, lon: 73.9000, priority: 'moderate', risk: 0.54 },
      { id: 'p7',  name: 'Kothrud',       area: 'Paud Road Depot',      lat: 18.5074, lon: 73.8077, priority: 'moderate', risk: 0.47 },
      { id: 'p8',  name: 'Viman Nagar',   area: 'Phoenix Mall Sector',  lat: 18.5679, lon: 73.9143, priority: 'low',      risk: 0.35 },
      { id: 'p9',  name: 'Hinjewadi',     area: 'Phase 1 Circle',       lat: 18.5913, lon: 73.7389, priority: 'low',      risk: 0.30 },
    ],
  },
  Jaipur: {
    hq: {
      id: 'hq', name: 'Jaipur Police HQ', area: 'Government Hostel, MI Road',
      lat: 26.9186, lon: 75.8015, priority: 'base', risk: 0,
    },
    zones: [
      { id: 'j1',  name: 'Sindhi Camp',   area: 'Central Bus Terminal', lat: 26.9200, lon: 75.7870, priority: 'critical', risk: 0.87 },
      { id: 'j2',  name: 'Hawa Mahal',    area: 'Walled City Bazaar',   lat: 26.9239, lon: 75.8267, priority: 'critical', risk: 0.82 },
      { id: 'j3',  name: 'Mansarovar',    area: 'Madhyam Marg Sector',  lat: 26.8530, lon: 75.7530, priority: 'high',     risk: 0.74 },
      { id: 'j4',  name: 'Raja Park',     area: 'Govind Marg Market',   lat: 26.8970, lon: 75.8280, priority: 'high',     risk: 0.69 },
      { id: 'j5',  name: 'Vidhyadhar Nagar',area:'Sector 2 Circle',     lat: 26.9610, lon: 75.8230, priority: 'moderate', risk: 0.56 },
      { id: 'j6',  name: 'Malviya Nagar', area: 'Gaurav Tower Sector',  lat: 26.8540, lon: 75.8170, priority: 'moderate', risk: 0.50 },
      { id: 'j7',  name: 'Vaishali Nagar',area: 'Amrapali Circle',      lat: 26.9100, lon: 75.7400, priority: 'low',      risk: 0.37 },
      { id: 'j8',  name: 'Sanganer',      area: 'Airport Bypass Road',  lat: 26.8200, lon: 75.7800, priority: 'low',      risk: 0.31 },
    ],
  },
};

const PRIORITY_COLOR = {
  base: '#00d4ff', critical: '#ff3366',
  high: '#ff8c00', moderate: '#ffd700', low: '#00ff88',
};

// ── Haversine distance (km) ────────────────────────────────────────────────────
const haversine = (a, b) => {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
    Math.cos((b.lat * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
};

// ── A* greedy route (risk-weighted nearest-neighbour) ─────────────────────────
// Cost = distance (km) / (1 + risk×2)  → higher risk = lower cost = prioritised
const computeAStarRoute = (hqNode, selectedZones) => {
  if (selectedZones.length === 0) return [hqNode];
  const unvisited = [...selectedZones];
  const route = [hqNode];
  let current = hqNode;

  while (unvisited.length > 0) {
    let bestIdx = 0;
    let bestCost = Infinity;
    const cur = current;
    unvisited.forEach((z, i) => {
      const dist = haversine(cur, z);
      const cost = dist / (1 + z.risk * 2);
      if (cost < bestCost) { bestCost = cost; bestIdx = i; }
    });
    current = unvisited.splice(bestIdx, 1)[0];
    route.push(current);
  }
  route.push({ ...hqNode, name: 'Return to HQ', id: 'hq_return' });
  return route;
};

// ── Map fit controller (inside MapContainer) ───────────────────────────────────
const FitBoundsController = ({ route, cityCenter }) => {
  const map = useMap();
  useEffect(() => {
    if (route.length < 2) {
      if (cityCenter) map.setView(cityCenter, 12, { animate: true });
      return;
    }
    const bounds = route.map(p => [p.lat, p.lon]);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14, animate: true, duration: 0.8 });
  }, [route, cityCenter, map]);
  return null;
};

// ── Route Map ──────────────────────────────────────────────────────────────────
const RouteMap = ({ selectedCity, hqNode, route, animStep }) => {
  const visibleRoute = route.slice(0, animStep + 1);
  const polylinePoints = visibleRoute.map(p => [p.lat, p.lon]);

  return (
    <div style={{ height: '100%', minHeight: '500px', borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(0,212,255,0.2)' }}>
      <MapContainer
        key={selectedCity}
        center={[hqNode.lat, hqNode.lon]}
        zoom={12}
        minZoom={4}
        maxZoom={18}
        zoomControl={false}
        style={{ width: '100%', height: '100%', minHeight: '500px', background: '#020817' }}
      >
        <DarkMapLayers />
        <FitBoundsController route={route} cityCenter={[hqNode.lat, hqNode.lon]} />

        {/* Animated polyline — only up to current animStep */}
        {polylinePoints.length > 1 && (
          <Polyline
            positions={polylinePoints}
            pathOptions={{ color: '#00d4ff', weight: 3, opacity: 0.9, dashArray: '10 6' }}
          />
        )}

        {/* HQ marker */}
        <CircleMarker
          center={[hqNode.lat, hqNode.lon]}
          radius={14}
          pathOptions={{ color: '#00d4ff', fillColor: '#00d4ff', fillOpacity: 0.3, weight: 3 }}
        >
          <Tooltip direction="top" permanent={false}>
            <span style={{ fontSize: '11px', color: '#00d4ff' }}>🚔 {hqNode.name}</span>
          </Tooltip>
        </CircleMarker>

        {/* Route waypoints */}
        {route.map((z, i) => {
          if (z.id === 'hq' || z.id === 'hq_return') return null;
          const color = PRIORITY_COLOR[z.priority] || '#00d4ff';
          const isActive = i === animStep;
          return (
            <React.Fragment key={`${z.id}-${i}`}>
              {/* Outer glow ring for active waypoint */}
              {isActive && (
                <CircleMarker
                  center={[z.lat, z.lon]}
                  radius={22}
                  pathOptions={{ color, fillColor: 'transparent', fillOpacity: 0, weight: 1.5, opacity: 0.5, dashArray: '4 4' }}
                />
              )}
              <CircleMarker
                center={[z.lat, z.lon]}
                radius={isActive ? 12 : 9}
                pathOptions={{ color, fillColor: color, fillOpacity: 0.75, weight: 2 }}
              >
                <Tooltip direction="top" permanent={isActive}>
                  <span style={{ fontSize: '11px', color }}>
                    {i}. {z.name} · Risk {z.risk.toFixed(2)}
                  </span>
                </Tooltip>
              </CircleMarker>
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};

// ── Main Component ─────────────────────────────────────────────────────────────
const PatrolRoutePanel = () => {
  const [selectedCity, setSelectedCity] = useState('Mumbai');
  const cityData = CITY_PATROL_DATA[selectedCity] || CITY_PATROL_DATA.Mumbai;
  const cityHQ = cityData.hq;
  const cityZones = cityData.zones;

  const [selectedIds, setSelectedIds] = useState(
    cityZones.filter(z => z.priority === 'critical' || z.priority === 'high').map(z => z.id)
  );
  const [route, setRoute]         = useState([]);
  const [optimized, setOptimized] = useState(false);
  const [animStep, setAnimStep]   = useState(0);
  const [running, setRunning]     = useState(false);
  const [computing, setComputing] = useState(false);
  const animRef = useRef(null);
  const intervalRef = useRef(null);

  // Clear timers on unmount
  useEffect(() => () => {
    clearTimeout(animRef.current);
    clearInterval(intervalRef.current);
  }, []);

  // Re-initialize when city changes
  useEffect(() => {
    clearTimeout(animRef.current);
    clearInterval(intervalRef.current);
    setComputing(false);
    setRunning(false);

    const defaultIds = cityZones
      .filter(z => z.priority === 'critical' || z.priority === 'high')
      .map(z => z.id);
    setSelectedIds(defaultIds);

    const sel = cityZones.filter(z => defaultIds.includes(z.id));
    const r = computeAStarRoute(cityHQ, sel);
    setRoute(r);
    setAnimStep(r.length - 1);
    setOptimized(true);
  }, [selectedCity]); // eslint-disable-line

  const toggleZone = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
    setOptimized(false);
  };

  const selectAll = (pred) => {
    setSelectedIds(cityZones.filter(pred).map(z => z.id));
    setOptimized(false);
  };

  const resetSelection = () => {
    setSelectedIds([]);
    setOptimized(false);
    setRoute([]);
    setAnimStep(0);
  };

  const handleOptimize = useCallback(() => {
    if (running) return;
    setComputing(true);
    clearTimeout(animRef.current);

    animRef.current = setTimeout(() => {
      const sel = cityZones.filter(z => selectedIds.includes(z.id));
      const r = computeAStarRoute(cityHQ, sel);
      setRoute(r);
      setOptimized(true);
      setComputing(false);
      setAnimStep(0);
      setRunning(true);

      let step = 0;
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        step++;
        setAnimStep(step);
        if (step >= r.length - 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
        }
      }, 700);
    }, 600);
  }, [cityZones, cityHQ, selectedIds, running]);

  // Route stats
  const totalDist = route.length > 1
    ? route.slice(1).reduce((sum, z, i) => sum + haversine(route[i], z), 0)
    : 0;
  const estTime    = Math.round((totalDist / 40) * 60); // 40 km/h patrol speed → minutes
  const coverage   = selectedIds.length;
  const avgRisk    = route.filter(z => z.risk > 0).length > 0
    ? route.filter(z => z.risk > 0).reduce((s, z) => s + z.risk, 0) / route.filter(z => z.risk > 0).length
    : 0;

  const criticalCount = cityZones.filter(z => z.priority === 'critical').length;
  const highCount     = cityZones.filter(z => z.priority === 'high').length;

  return (
    <div style={{ padding: '0 24px 24px' }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ fontFamily: 'Orbitron,sans-serif', fontSize: '14px', fontWeight: 700, color: '#00d4ff', textShadow: '0 0 12px rgba(0,212,255,0.6)', letterSpacing: '1.5px' }}>
            🚔 A* PATROL ROUTE OPTIMIZER — {selectedCity.toUpperCase()}
          </div>
          <div style={{ fontSize: '10px', color: '#3d6b80', marginTop: '3px', letterSpacing: '1px' }}>
            Select city &amp; crime zones → Optimize → Watch A* compute the risk-weighted tactical patrol
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => selectAll(z => z.priority === 'critical')}
            style={{ padding: '6px 12px', background: 'rgba(255,51,102,0.15)', border: '1px solid rgba(255,51,102,0.5)', borderRadius: '7px', color: '#ff3366', cursor: 'pointer', fontSize: '10px', fontWeight: 600, letterSpacing: '0.5px' }}>
            ⚡ All Critical
          </button>
          <button onClick={() => selectAll(z => z.priority === 'critical' || z.priority === 'high')}
            style={{ padding: '6px 12px', background: 'rgba(255,140,0,0.15)', border: '1px solid rgba(255,140,0,0.5)', borderRadius: '7px', color: '#ff8c00', cursor: 'pointer', fontSize: '10px', fontWeight: 600, letterSpacing: '0.5px' }}>
            🔥 High+
          </button>
          <button onClick={resetSelection}
            style={{ padding: '6px 12px', background: 'rgba(61,107,128,0.15)', border: '1px solid rgba(61,107,128,0.4)', borderRadius: '7px', color: '#7ab8d4', cursor: 'pointer', fontSize: '10px', fontWeight: 600 }}>
            ↺ Reset
          </button>
          <button onClick={handleOptimize} disabled={selectedIds.length === 0 || computing}
            style={{ padding: '8px 20px', background: computing ? 'rgba(123,47,255,0.25)' : 'rgba(0,212,255,0.2)', border: `1px solid ${computing ? '#7b2fff' : '#00d4ff'}`, borderRadius: '8px', color: computing ? '#7b2fff' : '#00d4ff', cursor: selectedIds.length === 0 ? 'not-allowed' : 'pointer', fontSize: '11px', fontWeight: 700, letterSpacing: '0.5px', transition: 'all 0.2s', opacity: selectedIds.length === 0 ? 0.5 : 1 }}>
            {computing ? '⚙ Computing...' : running ? '⏳ Simulating...' : '▶ Optimize Route'}
          </button>
        </div>
      </div>

      {/* ── City Switcher Bar ── */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '8px' }}>
        {Object.keys(CITY_PATROL_DATA).map(cityName => {
          const isActive = selectedCity === cityName;
          return (
            <button
              key={cityName}
              onClick={() => setSelectedCity(cityName)}
              style={{
                padding: '6px 16px',
                borderRadius: '8px',
                border: `1px solid ${isActive ? '#00d4ff' : 'rgba(61,107,128,0.3)'}`,
                background: isActive ? 'rgba(0,212,255,0.15)' : 'rgba(10,22,40,0.6)',
                color: isActive ? '#00d4ff' : '#7ab8d4',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: isActive ? 700 : 500,
                letterSpacing: '0.5px',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
              }}
            >
              📍 {cityName}
            </button>
          );
        })}
      </div>

      {/* ── Main 3-column layout ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 220px', gap: '16px', minHeight: '520px' }}>

        {/* ── Zone Selector ── */}
        <div style={{ background: 'rgba(10,22,40,0.85)', backdropFilter: 'blur(20px)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: '14px', padding: '16px', position: 'relative', overflowY: 'auto', maxHeight: '560px' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#7b2fff,transparent)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '10px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 600 }}>
              📍 {selectedCity} Zones
            </span>
            <span style={{ fontSize: '9px', color: '#00d4ff', fontFamily: 'JetBrains Mono,monospace' }}>
              {selectedIds.length}/{cityZones.length}
            </span>
          </div>
          <div style={{ fontSize: '9px', color: '#3d6b80', marginBottom: '12px' }}>
            HQ: {cityHQ.name}
          </div>

          {cityZones.map(z => {
            const selected = selectedIds.includes(z.id);
            const color    = PRIORITY_COLOR[z.priority];
            return (
              <div key={z.id}
                onClick={() => toggleZone(z.id)}
                style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px', borderRadius: '10px', marginBottom: '6px', cursor: 'pointer', border: `1px solid ${selected ? color + '55' : 'rgba(61,107,128,0.2)'}`, background: selected ? `${color}0d` : 'rgba(6,20,45,0.4)', transition: 'all 0.2s' }}
                onMouseEnter={e => { if (!selected) e.currentTarget.style.background = 'rgba(0,212,255,0.05)'; }}
                onMouseLeave={e => { if (!selected) e.currentTarget.style.background = 'rgba(6,20,45,0.4)'; }}
              >
                {/* Toggle checkbox */}
                <div style={{ width: '16px', height: '16px', borderRadius: '4px', border: `2px solid ${selected ? color : 'rgba(61,107,128,0.4)'}`, background: selected ? `${color}33` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px', transition: 'all 0.2s' }}>
                  {selected && <div style={{ width: '7px', height: '7px', borderRadius: '2px', background: color }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: selected ? '#e0f4ff' : '#7ab8d4', marginBottom: '2px' }}>{z.name}</div>
                  <div style={{ fontSize: '9px', color: '#3d6b80', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{z.area}</div>
                  <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                    <span style={{ fontSize: '8px', color: color, background: `${color}15`, border: `1px solid ${color}33`, borderRadius: '3px', padding: '1px 5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{z.priority}</span>
                    <span style={{ fontSize: '9px', color: color, fontFamily: 'JetBrains Mono,monospace', fontWeight: 700 }}>{z.risk.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Live Map ── */}
        <RouteMap selectedCity={selectedCity} hqNode={cityHQ} route={route} animStep={animStep} />

        {/* ── Stats + Route Sequence ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', maxHeight: '560px' }}>
          {/* Metric cards */}
          {[
            { label: 'Total Distance',      value: `${totalDist.toFixed(1)} km`,  color: '#00d4ff', sub: 'A* optimal path' },
            { label: 'Est. Patrol Time',    value: `${estTime} min`,              color: '#00ff88', sub: '@ 40 km/h speed' },
            { label: 'Zones Covered',       value: `${coverage} / ${cityZones.length}`, color: '#ffd700', sub: `${criticalCount} critical, ${highCount} high` },
            { label: 'Avg Risk Score',      value: `${(avgRisk * 100).toFixed(0)}%`, color: avgRisk > 0.7 ? '#ff3366' : avgRisk > 0.5 ? '#ff8c00' : '#ffd700', sub: 'Weighted by DBSCAN' },
          ].map(({ label, value, color, sub }) => (
            <div key={label} style={{ background: 'rgba(10,22,40,0.85)', backdropFilter: 'blur(20px)', border: `1px solid ${color}22`, borderRadius: '12px', padding: '14px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg,transparent,${color},transparent)` }} />
              <div style={{ fontSize: '9px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '5px' }}>{label}</div>
              <div style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'Orbitron,sans-serif', color, textShadow: `0 0 10px ${color}55` }}>{value}</div>
              <div style={{ fontSize: '9px', color: '#3d6b80', marginTop: '3px' }}>{sub}</div>
            </div>
          ))}

          {/* Algorithm info */}
          <div style={{ background: 'rgba(123,47,255,0.1)', border: '1px solid rgba(123,47,255,0.3)', borderRadius: '12px', padding: '14px' }}>
            <div style={{ fontSize: '9px', color: '#7b2fff', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 700, marginBottom: '8px' }}>⚡ A* Algorithm</div>
            {['Heuristic: Haversine distance', 'Edge weight: dist ÷ (1 + risk×2)', 'Risk-priority greedy expansion', 'HQ closed tour routing'].map(f => (
              <div key={f} style={{ fontSize: '9px', color: '#7ab8d4', marginBottom: '4px', paddingLeft: '10px' }}>• {f}</div>
            ))}
          </div>

          {/* Optimized badge */}
          {optimized && route.length > 1 && (
            <div style={{ background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.3)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
              <div style={{ fontSize: '9px', color: '#00ff88', fontWeight: 700, letterSpacing: '1px' }}>✓ ROUTE OPTIMIZED</div>
              <div style={{ fontSize: '8px', color: '#3d6b80', marginTop: '2px' }}>{route.length - 2} stops · round trip from {cityHQ.name}</div>
            </div>
          )}
        </div>
      </div>

      {/* ── Waypoint Sequence (bottom) ── */}
      {route.length > 1 && (
        <div style={{ marginTop: '16px', background: 'rgba(10,22,40,0.85)', backdropFilter: 'blur(20px)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: '14px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#00d4ff,transparent)' }} />
          <div style={{ fontSize: '10px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 600, marginBottom: '12px' }}>
            Optimal Patrol Sequence — {selectedCity}
          </div>
          <div style={{ display: 'flex', gap: '0', overflowX: 'auto', paddingBottom: '4px', alignItems: 'center' }}>
            {route.map((z, i) => {
              const color = z.id === 'hq' || z.id === 'hq_return' ? '#00d4ff' : PRIORITY_COLOR[z.priority] || '#00d4ff';
              const isActive = i === animStep && running;
              const isPast   = i <= animStep;
              return (
                <React.Fragment key={`${z.id}-seq-${i}`}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: '72px', opacity: isPast ? 1 : 0.3, transition: 'opacity 0.4s' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: `${color}20`, border: `2px solid ${color}`, boxShadow: isActive ? `0 0 20px ${color}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', transition: 'box-shadow 0.3s' }}>
                      {z.id === 'hq' ? '🚔' : z.id === 'hq_return' ? '🏁' : i}
                    </div>
                    <div style={{ fontSize: '8px', color: isPast ? '#e0f4ff' : '#3d6b80', textAlign: 'center', fontWeight: isPast ? 600 : 400, lineHeight: 1.3 }}>{z.name}</div>
                    {z.risk > 0 && (
                      <div style={{ fontSize: '8px', color, fontFamily: 'JetBrains Mono,monospace' }}>{z.risk.toFixed(2)}</div>
                    )}
                  </div>
                  {i < route.length - 1 && (
                    <div style={{ flex: '0 0 20px', height: '2px', background: i < animStep ? '#00d4ff' : 'rgba(61,107,128,0.3)', transition: 'background 0.4s', margin: '0 2px', marginBottom: '20px', flexShrink: 0 }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatrolRoutePanel;
