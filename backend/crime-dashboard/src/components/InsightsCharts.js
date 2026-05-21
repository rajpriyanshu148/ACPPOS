/**
 * InsightsCharts.js
 * Two unique charts shown ONLY on the AI Insights tab:
 *  1. AI Confidence Trend – area + alert count
 *  2. Crime Type × Time-of-Day Heatmap (custom cell grid)
 */
import React from 'react';
import {
  ComposedChart, Area, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const card = {
  background: 'rgba(10,22,40,0.85)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(0,212,255,0.15)',
  borderRadius: '16px',
  padding: '20px',
  position: 'relative',
  overflow: 'hidden',
  height: '100%',
};

const titleStyle = { fontSize: '12px', fontWeight: '600', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '4px' };
const subStyle   = { fontSize: '10px', color: '#3d6b80', marginBottom: '14px' };

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'rgba(6,20,45,0.97)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: '10px', padding: '10px 14px' }}>
      {label && <div style={{ fontSize: '10px', color: '#7ab8d4', marginBottom: '6px' }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{ fontSize: '12px', color: p.color || '#e0f4ff', fontWeight: 600 }}>
          {p.name}: {p.value}{p.name === 'Confidence' ? '%' : ''}
        </div>
      ))}
    </div>
  );
};

// ── 1. AI Model Confidence Trend ──────────────────────────────────────────────
export const AIConfidenceChart = ({ data = [] }) => (
  <div style={card}>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#00ff88,transparent)' }} />
    <div style={titleStyle}>AI Model Confidence Trend</div>
    <div style={subStyle}>Daily prediction confidence % vs active alert count</div>
    <ResponsiveContainer width="100%" height={200}>
      <ComposedChart data={data} margin={{ top: 5, right: 8, bottom: 5, left: -10 }}>
        <defs>
          <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#00ff88" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#00ff88" stopOpacity={0}    />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.08)" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} />
        <YAxis yAxisId="left"  domain={[70,100]} tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} width={30} tickFormatter={v=>`${v}%`} />
        <YAxis yAxisId="right" orientation="right" tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} width={25} />
        <Tooltip content={<TT />} />
        <Legend wrapperStyle={{ fontSize: '10px', color: '#7ab8d4', paddingTop: '6px' }} />
        <Area yAxisId="left" type="monotone" dataKey="confidence" name="Confidence" stroke="#00ff88" strokeWidth={2.5} fill="url(#confGrad)" dot={{ r: 3, fill: '#00ff88' }} activeDot={{ r: 6 }} />
        <Bar  yAxisId="right" dataKey="alerts" name="Active Alerts" fill="rgba(255,51,102,0.5)" stroke="#ff3366" strokeWidth={1} radius={[3,3,0,0]} maxBarSize={20} />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);

// ── 2. Crime Type × Time-of-Day Heatmap (custom SVG grid) ────────────────────
const TIME_COLS   = ['Morning', 'Afternoon', 'Evening', 'Night'];
const TIME_KEYS   = ['morning', 'afternoon', 'evening', 'night'];
const TIME_ICONS  = ['🌅', '☀️', '🌆', '🌙'];

// Map value 0–100 to a colour in the neon danger palette
const heatColor = (v) => {
  if (v >= 80) return { bg: '#ff336644', border: '#ff3366', text: '#ff3366' };
  if (v >= 60) return { bg: '#ff8c0033', border: '#ff8c00', text: '#ff8c00' };
  if (v >= 40) return { bg: '#ffd70022', border: '#ffd700', text: '#ffd700' };
  if (v >= 20) return { bg: '#00d4ff18', border: '#00d4ff', text: '#00d4ff' };
  return        { bg: 'rgba(61,107,128,0.12)', border: 'rgba(61,107,128,0.3)', text: '#3d6b80' };
};

export const CrimeHeatmapChart = ({ data = [] }) => (
  <div style={card}>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#ffd700,transparent)' }} />
    <div style={titleStyle}>Crime Type × Time-of-Day Intensity</div>
    <div style={subStyle}>Incident density per shift window — deeper colour = higher frequency</div>

    {/* Column headers */}
    <div style={{ display: 'grid', gridTemplateColumns: '90px repeat(4, 1fr)', gap: '4px', marginBottom: '4px' }}>
      <div />
      {TIME_COLS.map((col, i) => (
        <div key={col} style={{ textAlign: 'center', fontSize: '9px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '1px' }}>
          {TIME_ICONS[i]} {col}
        </div>
      ))}
    </div>

    {/* Heatmap rows */}
    {data.map(row => (
      <div key={row.type} style={{ display: 'grid', gridTemplateColumns: '90px repeat(4, 1fr)', gap: '4px', marginBottom: '4px' }}>
        <div style={{ fontSize: '10px', color: '#e0f4ff', display: 'flex', alignItems: 'center', fontWeight: 500, paddingRight: '6px' }}>
          {row.type}
        </div>
        {TIME_KEYS.map(key => {
          const val = row[key];
          const { bg, border, text } = heatColor(val);
          return (
            <div key={key} style={{ background: bg, border: `1px solid ${border}`, borderRadius: '6px', padding: '8px 4px', textAlign: 'center', transition: 'all 0.2s', cursor: 'default' }}
              title={`${row.type} – ${TIME_COLS[TIME_KEYS.indexOf(key)]}: ${val} incidents`}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: text, fontFamily: 'JetBrains Mono, monospace' }}>{val}</div>
            </div>
          );
        })}
      </div>
    ))}

    {/* Legend */}
    <div style={{ display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' }}>
      {[
        { label: '≥80 Critical', color: '#ff3366' },
        { label: '60–79 High',   color: '#ff8c00' },
        { label: '40–59 Moderate',color: '#ffd700' },
        { label: '20–39 Low',    color: '#00d4ff' },
        { label: '<20 Minimal',  color: '#3d6b80' },
      ].map(({ label, color }) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: color, opacity: 0.7 }} />
          <span style={{ fontSize: '9px', color: '#7ab8d4' }}>{label}</span>
        </div>
      ))}
    </div>
  </div>
);

export default AIConfidenceChart;
