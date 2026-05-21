import React from 'react';

const DATA_SOURCES = [
  {
    name: 'India NCRB Dataset',
    rows: '14,401,438',
    status: 'Loaded',
    color: '#00d4ff',
    completeness: 94,
    icon: '🇮🇳',
    fields: 'District, Crime Type, Year, Victim Count',
  },
  {
    name: 'Los Angeles LAPD',
    rows: '1,200,000+',
    status: 'Loaded',
    color: '#00ff88',
    completeness: 97,
    icon: '🇺🇸',
    fields: 'Lat, Lon, Timestamp, Crime Code, MO',
  },
  {
    name: 'Chicago Crime Dataset',
    rows: '7,900,000+',
    status: 'Loaded',
    color: '#7b2fff',
    completeness: 91,
    icon: '🏙️',
    fields: 'Beat, District, Location, IUCR, Date',
  },
];

const QUALITY_CHECKS = [
  { label: 'Missing Value Handling', status: 'PASS', value: 'Mean/Mode imputation applied' },
  { label: 'Duplicate Removal', status: 'PASS', value: '0 duplicates in master set' },
  { label: 'Outlier Detection (IQR)', status: 'PASS', value: 'Capped at 1.5× IQR bounds' },
  { label: 'Cyclical Encoding', status: 'PASS', value: 'sin/cos for hour, day of week' },
  { label: 'Class Imbalance (SMOTE)', status: 'PASS', value: 'Synthetic minority oversampling' },
  { label: 'Feature Scaling', status: 'PASS', value: 'StandardScaler saved to pickle' },
  { label: 'Label Encoding', status: 'PASS', value: 'LabelEncoder for crime category' },
  { label: 'Schema Harmonization', status: 'PASS', value: 'Unified 10-field master schema' },
];

const styles = {
  wrapper: {
    padding: '0 24px 20px',
  },
  header: {
    fontFamily: 'Orbitron, sans-serif',
    fontSize: '13px', fontWeight: '600',
    color: '#00d4ff',
    textShadow: '0 0 10px rgba(0,212,255,0.5)',
    letterSpacing: '1px',
    marginBottom: '20px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
  },
  sourceCard: (color) => ({
    background: 'rgba(10,22,40,0.85)',
    backdropFilter: 'blur(20px)',
    border: `1px solid ${color}22`,
    borderRadius: '14px',
    padding: '16px',
    position: 'relative',
    overflow: 'hidden',
  }),
  sourceHeader: {
    display: 'flex', alignItems: 'center', gap: '10px',
    marginBottom: '12px',
  },
  sourceIcon: {
    fontSize: '22px',
  },
  sourceName: {
    fontSize: '12px', fontWeight: '600', color: '#e0f4ff',
  },
  sourceBadge: (color) => ({
    marginLeft: 'auto',
    fontSize: '9px', color: color,
    background: `${color}15`,
    border: `1px solid ${color}30`,
    borderRadius: '4px',
    padding: '2px 8px',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  }),
  completenessRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: '6px',
  },
  completenessLabel: {
    fontSize: '10px', color: '#7ab8d4',
  },
  completenessValue: (color) => ({
    fontSize: '11px', fontWeight: '700', color: color,
    fontFamily: 'JetBrains Mono, monospace',
  }),
  bar: {
    height: '4px', borderRadius: '2px',
    background: 'rgba(61,107,128,0.3)',
    marginBottom: '10px',
  },
  barFill: (color, pct) => ({
    height: '100%', borderRadius: '2px',
    width: `${pct}%`,
    background: `linear-gradient(90deg, ${color}88, ${color})`,
  }),
  sourceFields: {
    fontSize: '10px', color: '#3d6b80',
    lineHeight: '1.5',
  },
  rowsLabel: {
    fontSize: '10px', color: '#7ab8d4', marginBottom: '4px',
  },
  rowsValue: (color) => ({
    fontSize: '20px', fontWeight: '700',
    fontFamily: 'Orbitron, sans-serif',
    color: color, marginBottom: '8px',
    textShadow: `0 0 10px ${color}55`,
  }),
  qualityPanel: {
    background: 'rgba(10,22,40,0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(0,212,255,0.15)',
    borderRadius: '14px',
    padding: '16px',
    gridColumn: 'span 3',
    position: 'relative',
    overflow: 'hidden',
  },
  qualityTitle: {
    fontSize: '10px', color: '#7ab8d4',
    textTransform: 'uppercase', letterSpacing: '1.5px',
    marginBottom: '14px', fontWeight: '600',
  },
  qualityGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '8px',
  },
  qualityRow: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '8px 12px',
    background: 'rgba(0,255,136,0.04)',
    border: '1px solid rgba(0,255,136,0.1)',
    borderRadius: '8px',
  },
  qualityIcon: {
    fontSize: '12px', color: '#00ff88',
    background: 'rgba(0,255,136,0.15)',
    width: '22px', height: '22px',
    borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  qualityInfo: { flex: 1 },
  qualityLabel: { fontSize: '11px', color: '#e0f4ff', fontWeight: '500' },
  qualityValue: { fontSize: '10px', color: '#3d6b80' },
  qualityStatus: {
    fontSize: '9px', color: '#00ff88',
    fontWeight: '700', letterSpacing: '1px',
  },
};

const DataQualityPanel = () => (
  <div style={styles.wrapper}>
    <div style={styles.header}>📊 DATA QUALITY & SOURCE INTELLIGENCE</div>
    <div style={styles.grid}>
      {DATA_SOURCES.map(src => (
        <div key={src.name} style={styles.sourceCard(src.color)}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg,transparent,${src.color},transparent)` }} />
          <div style={styles.sourceHeader}>
            <span style={styles.sourceIcon}>{src.icon}</span>
            <span style={styles.sourceName}>{src.name}</span>
            <span style={styles.sourceBadge(src.color)}>{src.status}</span>
          </div>
          <div style={styles.rowsLabel}>Total Records</div>
          <div style={styles.rowsValue(src.color)}>{src.rows}</div>
          <div style={styles.completenessRow}>
            <span style={styles.completenessLabel}>Data Completeness</span>
            <span style={styles.completenessValue(src.color)}>{src.completeness}%</span>
          </div>
          <div style={styles.bar}><div style={styles.barFill(src.color, src.completeness)} /></div>
          <div style={styles.sourceFields}>Fields: {src.fields}</div>
        </div>
      ))}

      <div style={styles.qualityPanel}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#00ff88,transparent)' }} />
        <div style={styles.qualityTitle}>✅ Preprocessing Quality Checks</div>
        <div style={styles.qualityGrid}>
          {QUALITY_CHECKS.map(q => (
            <div key={q.label} style={styles.qualityRow}>
              <div style={styles.qualityIcon}>✓</div>
              <div style={styles.qualityInfo}>
                <div style={styles.qualityLabel}>{q.label}</div>
                <div style={styles.qualityValue}>{q.value}</div>
              </div>
              <div style={styles.qualityStatus}>{q.status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default DataQualityPanel;
