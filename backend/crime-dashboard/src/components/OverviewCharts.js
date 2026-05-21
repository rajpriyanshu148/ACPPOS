/**
 * OverviewCharts.js — Predictive Intelligence section (Overview tab only)
 *
 *  Chart 1 → RadialBarChart: Top district risk scores in a circular gauge
 *            (completely different visual from any bar/line chart)
 *  Chart 2 → ScatterChart: Actual vs Predicted — diagonal scatter plot
 *            (dots scattered around a perfect-prediction line)
 */
import React from 'react';
import {
  RadialBarChart, RadialBar, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  ReferenceLine,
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
const subStyle   = { fontSize: '10px', color: '#3d6b80', marginBottom: '10px' };

// ── Shared Tooltip ─────────────────────────────────────────────────────────────
const TT = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div style={{ background: 'rgba(6,20,45,0.97)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: '10px', padding: '10px 14px', backdropFilter: 'blur(10px)' }}>
      {d?.district && <div style={{ fontSize: '11px', color: '#00d4ff', fontWeight: 700, marginBottom: '4px' }}>{d.district}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{ fontSize: '11px', color: p.fill || p.color || '#e0f4ff', fontWeight: 600 }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
          {p.name?.includes('Risk') ? '' : ''}
        </div>
      ))}
    </div>
  );
};

// ── Chart 1: Radial Gauge — District Risk Scores ───────────────────────────────
const RADIAL_COLORS = ['#ff3366', '#ff3366', '#ff6633', '#ff8c00', '#ff8c00', '#ffd700', '#00d4ff', '#00ff88'];

export const DistrictRiskRadialChart = ({ data = [] }) => {
  // RadialBarChart needs a 'uv' key and fill per entry; we map risk → fill
  const radialData = data.map((d, i) => ({
    name: d.district,
    risk: d.risk,
    fill: RADIAL_COLORS[i] || '#00d4ff',
  }));

  return (
    <div style={card}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#ff3366,transparent)' }} />
      <div style={titleStyle}>District Risk Score Radar</div>
      <div style={subStyle}>AI risk index per city — radial gauge (0–100)</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Radial chart */}
        <div style={{ flex: '0 0 200px' }}>
          <ResponsiveContainer width={200} height={200}>
            <RadialBarChart
              cx="50%" cy="50%"
              innerRadius="20%" outerRadius="90%"
              barSize={9} data={radialData}
              startAngle={180} endAngle={-180}
            >
              <RadialBar
                minAngle={5}
                background={{ fill: 'rgba(0,212,255,0.05)' }}
                clockWise
                dataKey="risk"
                label={false}
              />
              <Tooltip content={<TT />} />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
        {/* Legend list */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {radialData.map((d, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '28px', height: '5px', borderRadius: '3px', background: d.fill, boxShadow: `0 0 6px ${d.fill}80`, flexShrink: 0 }} />
              <div style={{ fontSize: '10px', color: '#7ab8d4', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: d.fill, fontFamily: 'JetBrains Mono, monospace', flexShrink: 0 }}>{d.risk}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── Chart 2: Scatter — Actual vs Predicted correlation ────────────────────────
export const ActualVsPredictedScatter = ({ data = [] }) => {
  // Build scatter points: x = actual, y = predicted, name = week
  const scatterPoints = data.map(d => ({ x: d.actual, y: d.predicted, week: d.week, error: d.error }));

  // Build perfect-prediction reference line: y = x from min to max
  const vals  = data.flatMap(d => [d.actual, d.predicted]);
  const minV  = Math.min(...vals) - 20;
  const maxV  = Math.max(...vals) + 20;

  const ScatterTT = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0]?.payload;
    return (
      <div style={{ background: 'rgba(6,20,45,0.97)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: '10px', padding: '10px 14px', backdropFilter: 'blur(10px)' }}>
        <div style={{ fontSize: '11px', color: '#00d4ff', fontWeight: 700, marginBottom: '4px' }}>{d?.week}</div>
        <div style={{ fontSize: '11px', color: '#7b2fff' }}>Actual: <b>{d?.x}</b></div>
        <div style={{ fontSize: '11px', color: '#00d4ff' }}>Predicted: <b>{d?.y}</b></div>
        <div style={{ fontSize: '10px', color: d?.error > 3 ? '#ff3366' : '#00ff88', marginTop: '3px' }}>
          Error: {d?.error}% {d?.error > 3 ? '⚠️' : '✓'}
        </div>
      </div>
    );
  };

  return (
    <div style={card}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#00ff88,transparent)' }} />
      <div style={titleStyle}>Actual vs Predicted — Correlation Plot</div>
      <div style={subStyle}>Each dot = one week · Closer to diagonal = better model accuracy</div>
      <ResponsiveContainer width="100%" height={220}>
        <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: -5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.07)" />
          <XAxis
            type="number" dataKey="x" name="Actual"
            domain={[minV, maxV]}
            tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false}
            label={{ value: 'Actual Incidents', position: 'insideBottom', offset: -10, fill: '#3d6b80', fontSize: 9 }}
          />
          <YAxis
            type="number" dataKey="y" name="Predicted"
            domain={[minV, maxV]}
            tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} width={35}
            label={{ value: 'AI Predicted', angle: -90, position: 'insideLeft', offset: 10, fill: '#3d6b80', fontSize: 9 }}
          />
          {/* Perfect prediction diagonal */}
          <ReferenceLine
            segment={[{ x: minV, y: minV }, { x: maxV, y: maxV }]}
            stroke="rgba(0,255,136,0.35)" strokeWidth={1.5} strokeDasharray="6 3"
            label={{ value: 'Perfect Prediction', position: 'insideTopRight', fill: '#00ff88', fontSize: 8 }}
          />
          <Tooltip content={<ScatterTT />} cursor={{ strokeDasharray: '3 3', stroke: 'rgba(0,212,255,0.3)' }} />
          <Scatter
            data={scatterPoints}
            fill="#00d4ff"
            fillOpacity={0.85}
            stroke="#7b2fff"
            strokeWidth={1.5}
            r={7}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

// ── Overview Quick Analytics row ──────────────────────────────────────────────
const OverviewCharts = ({ districtData = [], predictionData = [] }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', padding: '0 24px', marginBottom: '16px', minHeight: '300px' }}>
    <DistrictRiskRadialChart data={districtData} />
    <ActualVsPredictedScatter data={predictionData} />
  </div>
);

export default OverviewCharts;
