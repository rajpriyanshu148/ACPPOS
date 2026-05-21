import React from 'react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';

const styles = {
  wrapper: {
    padding: '0 24px 20px',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: '20px', flexWrap: 'wrap', gap: '10px',
  },
  title: {
    fontFamily: 'Orbitron, sans-serif',
    fontSize: '13px', fontWeight: '600',
    color: '#00d4ff',
    textShadow: '0 0 10px rgba(0,212,255,0.5)',
    letterSpacing: '1px',
  },
  // 5 metric cards in 2 rows: row1 = 3 cards, row2 = 2 cards + radar + info
  // Use a flat grid of 3 cols; 5 metrics fill first 5 cells, radar & info span
  metricsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '16px',
    marginBottom: '16px',
  },
  bottomRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  metricCard: (color) => ({
    background: 'rgba(10,22,40,0.85)',
    backdropFilter: 'blur(20px)',
    border: `1px solid ${color}22`,
    borderRadius: '16px',
    padding: '18px 16px',
    position: 'relative',
    overflow: 'hidden',
    textAlign: 'center',
  }),
  metricLabel: {
    fontSize: '10px', color: '#7ab8d4',
    textTransform: 'uppercase', letterSpacing: '1.5px',
    marginBottom: '10px', fontWeight: '600',
  },
  metricValue: (color) => ({
    fontSize: '28px', fontWeight: '800',
    fontFamily: 'Orbitron, sans-serif',
    color: color,
    textShadow: `0 0 20px ${color}77`,
    lineHeight: 1, marginBottom: '10px',
  }),
  metricBar: {
    height: '5px', borderRadius: '3px',
    background: 'rgba(61,107,128,0.3)',
    overflow: 'hidden', marginBottom: '8px',
  },
  metricBarFill: (color, pct) => ({
    height: '100%', borderRadius: '3px',
    width: `${pct}%`,
    background: `linear-gradient(90deg, ${color}88, ${color})`,
    boxShadow: `0 0 8px ${color}55`,
    transition: 'width 1.5s ease',
  }),
  metricSub: {
    fontSize: '10px', color: '#3d6b80',
  },
  radarCard: {
    background: 'rgba(10,22,40,0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(0,212,255,0.15)',
    borderRadius: '16px',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
  },
  infoCard: {
    background: 'rgba(10,22,40,0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(0,212,255,0.15)',
    borderRadius: '16px',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
  },
  infoRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: '10px',
    paddingBottom: '10px',
    borderBottom: '1px solid rgba(0,212,255,0.08)',
  },
  infoLabel: { fontSize: '11px', color: '#7ab8d4' },
  infoValue: { fontSize: '12px', fontWeight: '600', color: '#e0f4ff', fontFamily: 'JetBrains Mono, monospace', textAlign: 'right', maxWidth: '55%' },
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(6,20,45,0.97)',
      border: '1px solid rgba(0,212,255,0.3)',
      borderRadius: '8px', padding: '8px 12px',
    }}>
      {payload.map((p, i) => (
        <div key={i} style={{ fontSize: '11px', color: '#00d4ff' }}>
          {p.payload.metric}: {(p.value * 100).toFixed(1)}%
        </div>
      ))}
    </div>
  );
};

const ModelMetricsPanel = ({ metrics = {} }) => {
  const {
    accuracy = 0.876, precision = 0.842, recall = 0.891,
    f1 = 0.866, auc_roc = 0.934,
    training_samples = 245000, test_samples = 61250,
  } = metrics;

  const MAIN_METRICS = [
    { key: 'Accuracy',  value: accuracy,   color: '#00d4ff' },
    { key: 'Precision', value: precision,  color: '#7b2fff' },
    { key: 'Recall',    value: recall,     color: '#ff3366' },
    { key: 'F1 Score',  value: f1,         color: '#ff8c00' },
    { key: 'AUC-ROC',   value: auc_roc,    color: '#00ff88' },
  ];

  const radarData = MAIN_METRICS.map(m => ({ metric: m.key, value: m.value, fullMark: 1 }));

  const INFO_ROWS = [
    ['Algorithm', 'XGBoost'],
    ['Training Samples', training_samples.toLocaleString()],
    ['Test Samples', test_samples.toLocaleString()],
    ['Dataset', 'LAPD + NCRB'],
    ['Imbalance Fix', 'SMOTE'],
    ['Features', '8 engineered'],
    ['Encoding', 'Cyclical + OHE'],
    ['Scaling', 'StandardScaler'],
  ];

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <span style={styles.title}>🎯 AI MODEL PERFORMANCE METRICS</span>
        <div style={{
          fontSize: '10px', color: '#00ff88',
          background: 'rgba(0,255,136,0.1)',
          border: '1px solid rgba(0,255,136,0.3)',
          borderRadius: '8px', padding: '4px 12px',
        }}>
          XGBoost Classifier · Los Angeles Dataset
        </div>
      </div>

      {/* 5 metric cards in one row */}
      <div style={styles.metricsRow}>
        {MAIN_METRICS.map(({ key, value, color }) => (
          <div key={key} style={styles.metricCard(color)}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg,transparent,${color},transparent)` }} />
            <div style={styles.metricLabel}>{key}</div>
            <div style={styles.metricValue(color)}>{(value * 100).toFixed(1)}%</div>
            <div style={styles.metricBar}>
              <div style={styles.metricBarFill(color, value * 100)} />
            </div>
            <div style={styles.metricSub}>{value >= 0.9 ? 'Excellent' : value >= 0.8 ? 'Good' : 'Fair'}</div>
          </div>
        ))}
      </div>

      {/* Radar + Training info side by side */}
      <div style={styles.bottomRow}>
        <div style={styles.radarCard}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#00d4ff,transparent)' }} />
          <div style={{ fontSize: '10px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px', fontWeight: '600' }}>
            Performance Radar
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
              <PolarGrid stroke="rgba(0,212,255,0.1)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#7ab8d4', fontSize: 9 }} />
              <Radar name="Model" dataKey="value" stroke="#00d4ff" fill="rgba(0,212,255,0.15)" strokeWidth={2} dot={{ r: 3, fill: '#00d4ff' }} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.infoCard}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#7b2fff,transparent)' }} />
          <div style={{ fontSize: '10px', color: '#7ab8d4', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '14px', fontWeight: '600' }}>
            Training Summary
          </div>
          {INFO_ROWS.map(([label, val]) => (
            <div key={label} style={styles.infoRow}>
              <span style={styles.infoLabel}>{label}</span>
              <span style={styles.infoValue}>{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ModelMetricsPanel;
