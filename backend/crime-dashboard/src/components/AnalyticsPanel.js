/**
 * AnalyticsPanel.js — Visual Intelligence Analytics (Analytics tab only)
 * Four UNIQUE charts — no overlap with Overview or AI Insights tabs:
 *  1. Crime by Hour of Day       (area)
 *  2. Monthly Crime Trend        (dual-line)
 *  3. Crime Category Distribution (donut + legend)
 *  4. Crime by Day of Week       (grouped bar — NEW, replaces SevereCrimeTrend repeat)
 */
import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, Tooltip, XAxis, YAxis,
  CartesianGrid, ResponsiveContainer, Legend,
} from 'recharts';

const COLORS = {
  blue:   '#00d4ff',
  purple: '#7b2fff',
  red:    '#ff3366',
  orange: '#ff8c00',
  green:  '#00ff88',
  yellow: '#ffd700',
};

const chartBg = {
  background: 'rgba(10, 22, 40, 0.85)',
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

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'rgba(6,20,45,0.97)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: '10px', padding: '10px 14px', backdropFilter: 'blur(10px)', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
      {label && <div style={{ fontSize: '10px', color: '#7ab8d4', marginBottom: '6px' }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{ fontSize: '12px', color: p.color || '#e0f4ff', fontWeight: '600' }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
        </div>
      ))}
    </div>
  );
};

// ── 1. Crime by Hour ──────────────────────────────────────────────────────────
export const CrimeByHourChart = ({ data = [] }) => (
  <div style={chartBg}>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#00d4ff,transparent)' }} />
    <div style={titleStyle}>Crime by Hour of Day</div>
    <div style={subStyle}>24-hour incident distribution across all monitored zones</div>
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 5, right: 8, bottom: 5, left: -15 }}>
        <defs>
          <linearGradient id="hourGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor={COLORS.blue} stopOpacity={0.4} />
            <stop offset="95%" stopColor={COLORS.blue} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.08)" vertical={false} />
        <XAxis dataKey="hour" tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} interval={3} />
        <YAxis tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} width={30} />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="crimes" stroke={COLORS.blue} strokeWidth={2}
          fill="url(#hourGrad)" name="Crimes" dot={false} activeDot={{ r: 5, fill: COLORS.blue }} />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

// ── 2. Monthly Crime Trend ────────────────────────────────────────────────────
export const MonthlyTrendChart = ({ data = [] }) => (
  <div style={chartBg}>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#7b2fff,transparent)' }} />
    <div style={titleStyle}>Monthly Crime Trend</div>
    <div style={subStyle}>Total vs Severe crime incidents — year-over-year</div>
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 5, right: 8, bottom: 5, left: -15 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.08)" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} width={30} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '10px', color: '#7ab8d4', paddingTop: '6px' }} />
        <Line type="monotone" dataKey="crimes" stroke={COLORS.blue} strokeWidth={2.5}
          dot={{ r: 3, fill: COLORS.blue }} activeDot={{ r: 6 }} name="Total" />
        <Line type="monotone" dataKey="severe" stroke={COLORS.red} strokeWidth={2}
          dot={{ r: 3, fill: COLORS.red }} activeDot={{ r: 6 }} name="Severe" strokeDasharray="4 2" />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

// ── 3. Crime Category Donut ───────────────────────────────────────────────────
const RADIAN = Math.PI / 180;
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.06) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight="700">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export const CrimeCategoryChart = ({ data = [] }) => (
  <div style={chartBg}>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#ff3366,transparent)' }} />
    <div style={titleStyle}>Crime Category Distribution</div>
    <div style={subStyle}>NCRB / IPC classification breakdown by incident share</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <div style={{ minWidth: '160px', flex: '0 0 160px' }}>
        <ResponsiveContainer width="100%" height={170}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={46} outerRadius={72}
              paddingAngle={3} dataKey="value" labelLine={false} label={renderCustomLabel}>
              {data.map((entry, i) => <Cell key={i} fill={entry.color} stroke="rgba(2,8,23,0.5)" strokeWidth={2} />)}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div style={{ flex: 1, minWidth: '120px' }}>
        {data.map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '9px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: item.color, boxShadow: `0 0 6px ${item.color}`, flexShrink: 0 }} />
            <div style={{ fontSize: '10px', color: '#7ab8d4', flex: 1, lineHeight: 1.3, minWidth: 0 }}>{item.name}</div>
            <div style={{ fontSize: '11px', fontWeight: '700', color: item.color, fontFamily: 'JetBrains Mono, monospace', flexShrink: 0 }}>{item.value}%</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ── 4. Crime by Day of Week (NEW — replaces SevereCrimeTrend repeat) ──────────
export const CrimeByDayChart = ({ data = [] }) => (
  <div style={chartBg}>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#ffd700,transparent)' }} />
    <div style={titleStyle}>Crime by Day of Week</div>
    <div style={subStyle}>Incident count vs patrol units deployed per day</div>
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 5, right: 8, bottom: 5, left: -15 }}>
        <defs>
          <linearGradient id="dayGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={COLORS.yellow} stopOpacity={0.85} />
            <stop offset="100%" stopColor={COLORS.orange}  stopOpacity={0.5}  />
          </linearGradient>
          <linearGradient id="patrolGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={COLORS.green} stopOpacity={0.8} />
            <stop offset="100%" stopColor={COLORS.blue}  stopOpacity={0.4} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.08)" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} />
        <YAxis yAxisId="left"  tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} width={30} />
        <YAxis yAxisId="right" orientation="right" tick={{ fill: '#3d6b80', fontSize: 9 }} axisLine={false} tickLine={false} width={25} domain={[0, 40]} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '10px', color: '#7ab8d4', paddingTop: '6px' }} />
        <Bar yAxisId="left"  dataKey="crimes" name="Incidents"     fill="url(#dayGrad)"   radius={[4,4,0,0]} maxBarSize={28} />
        <Bar yAxisId="right" dataKey="patrol" name="Patrol Units"  fill="url(#patrolGrad)" radius={[4,4,0,0]} maxBarSize={16} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

// ── Analytics Panel (all 4 unique charts) ─────────────────────────────────────
const AnalyticsPanel = ({ hourData, monthlyData, categoryData, dayData }) => (
  <div style={{
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gridAutoRows: 'minmax(300px, auto)',
    gap: '16px',
    padding: '0 24px 20px',
  }}>
    <CrimeByHourChart data={hourData} />
    <MonthlyTrendChart data={monthlyData} />
    <CrimeCategoryChart data={categoryData} />
    <CrimeByDayChart data={dayData} />
  </div>
);

export default AnalyticsPanel;
