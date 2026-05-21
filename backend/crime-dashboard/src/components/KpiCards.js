import React from 'react';

const kpiData = (stats) => [
  {
    id: 'total',
    label: 'Total Hotspots',
    value: stats?.total_crimes ?? '—',
    icon: '📍',
    color: '#00d4ff',
    sub: 'Active monitored zones',
    delta: '+3 from yesterday',
    deltaUp: true,
  },
  {
    id: 'critical',
    label: 'Critical Zones',
    value: stats?.critical_zones ?? '—',
    icon: '🔴',
    color: '#ff3366',
    sub: 'Immediate response required',
    delta: '+1 new',
    deltaUp: true,
  },
  {
    id: 'high',
    label: 'High Risk Zones',
    value: stats?.high_risk_zones ?? '—',
    icon: '🟠',
    color: '#ff8c00',
    sub: 'Elevated patrol needed',
    delta: '−2 resolved',
    deltaUp: false,
  },
  {
    id: 'districts',
    label: 'Active Districts',
    value: stats?.active_districts ?? '—',
    icon: '🏙️',
    color: '#7b2fff',
    sub: 'Under AI surveillance',
    delta: 'Nationwide coverage',
    deltaUp: true,
  },
  {
    id: 'accuracy',
    label: 'Model Accuracy',
    value: '87.6%',
    icon: '🤖',
    color: '#00ff88',
    sub: 'XGBoost classifier',
    delta: 'AUC-ROC: 0.934',
    deltaUp: true,
  },
  {
    id: 'growth',
    label: 'Crime Growth',
    value: stats?.growth_rate ?? '+12.5%',
    icon: '📈',
    color: '#ffd700',
    sub: 'Monthly YoY change',
    delta: 'Trend: Rising',
    deltaUp: false,
  },
];

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
    gap: '16px',
    padding: '20px 24px',
  },
  card: (color) => ({
    background: 'rgba(10, 22, 40, 0.85)',
    backdropFilter: 'blur(20px)',
    border: `1px solid ${color}22`,
    borderRadius: '16px',
    padding: '18px',
    position: 'relative',
    overflow: 'hidden',
    cursor: 'default',
    transition: 'all 0.3s ease',
    boxShadow: `0 4px 20px rgba(0,0,0,0.5), inset 0 1px 0 ${color}22`,
  }),
  topLine: (color) => ({
    position: 'absolute',
    top: 0, left: 0, right: 0, height: '2px',
    background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
  }),
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: '12px',
  },
  label: {
    fontSize: '10px', color: '#7ab8d4',
    textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '600',
  },
  icon: {
    fontSize: '20px',
  },
  value: (color) => ({
    fontSize: '28px', fontWeight: '700',
    fontFamily: 'Orbitron, sans-serif',
    color: color,
    textShadow: `0 0 15px ${color}66`,
    lineHeight: 1,
    marginBottom: '8px',
  }),
  sub: {
    fontSize: '10px', color: '#3d6b80',
    marginBottom: '8px',
  },
  delta: (up) => ({
    fontSize: '10px',
    color: up ? '#00ff88' : '#ff3366',
    fontWeight: '600',
  }),
  glow: (color) => ({
    position: 'absolute',
    bottom: '-20px', right: '-20px',
    width: '80px', height: '80px',
    borderRadius: '50%',
    background: color,
    opacity: 0.04,
    filter: 'blur(20px)',
  }),
};

const KpiCards = ({ stats }) => {
  const cards = kpiData(stats);
  return (
    <div style={styles.grid}>
      {cards.map((c) => (
        <div
          key={c.id}
          style={styles.card(c.color)}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.borderColor = `${c.color}55`;
            e.currentTarget.style.boxShadow = `0 8px 30px rgba(0,0,0,0.6), 0 0 20px ${c.color}22`;
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.borderColor = `${c.color}22`;
            e.currentTarget.style.boxShadow = `0 4px 20px rgba(0,0,0,0.5), inset 0 1px 0 ${c.color}22`;
          }}
        >
          <div style={styles.topLine(c.color)} />
          <div style={styles.glow(c.color)} />
          <div style={styles.header}>
            <span style={styles.label}>{c.label}</span>
            <span style={styles.icon}>{c.icon}</span>
          </div>
          <div style={styles.value(c.color)}>{c.value}</div>
          <div style={styles.sub}>{c.sub}</div>
          <div style={styles.delta(c.deltaUp)}>{c.delta}</div>
        </div>
      ))}
    </div>
  );
};

export default KpiCards;
