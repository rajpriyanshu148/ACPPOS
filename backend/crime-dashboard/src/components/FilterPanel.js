import React, { useState, useCallback } from 'react';

const FILTER_DATA = {
  India: {
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad'],
    'Delhi':       ['Central Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi'],
    'Karnataka':   ['Bengaluru Urban', 'Mysuru', 'Hubballi', 'Belagavi'],
    'West Bengal': ['Kolkata', 'Howrah', 'Asansol', 'Siliguri'],
    'Tamil Nadu':  ['Chennai', 'Coimbatore', 'Madurai', 'Salem'],
    'Telangana':   ['Hyderabad', 'Warangal', 'Karimnagar'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi'],
    'Rajasthan':   ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota'],
    'Gujarat':     ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
    'Punjab':      ['Amritsar', 'Ludhiana', 'Patiala'],
  },
  'United States': {
    'Illinois':    ['Chicago', 'Naperville', 'Rockford'],
    'California':  ['Los Angeles', 'San Francisco', 'San Diego', 'Oakland'],
    'New York':    ['New York City', 'Buffalo', 'Rochester'],
    'Texas':       ['Houston', 'Dallas', 'Austin', 'San Antonio'],
  },
};

const CRIME_TYPES = [
  'All Types', 'Kidnapping & Abduction', 'Theft & Robbery',
  'Assault', 'Fraud', 'Murder', 'Rape', 'Other IPC',
];
const RISK_LEVELS = ['All Levels', 'Critical', 'High', 'Moderate', 'Low'];

// Flatten all cities for a country (when no state selected)
const getAllCities = (country) =>
  Object.values(FILTER_DATA[country] || {}).flat();

const styles = {
  wrapper: {
    padding: '10px 24px 12px',
    display: 'flex', gap: '10px', alignItems: 'flex-end',
    flexWrap: 'wrap',
    borderBottom: '1px solid rgba(0,212,255,0.1)',
    background: 'rgba(2,8,23,0.4)',
    backdropFilter: 'blur(10px)',
  },
  filterGroup: {
    display: 'flex', flexDirection: 'column', gap: '4px',
    minWidth: '130px', flex: '1 1 130px', maxWidth: '185px',
  },
  label: {
    fontSize: '9px', color: '#7ab8d4',
    textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '600',
    paddingLeft: '2px',
  },
  select: {
    background: 'rgba(10,22,40,0.9)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(0,212,255,0.25)',
    borderRadius: '10px',
    color: '#e0f4ff',
    padding: '8px 30px 8px 12px',
    fontSize: '12px',
    outline: 'none',
    cursor: 'pointer',
    appearance: 'none',
    width: '100%',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%2300d4ff' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 10px center',
    transition: 'border-color 0.2s',
  },
  resetBtn: {
    padding: '8px 14px',
    background: 'transparent',
    border: '1px solid rgba(61,107,128,0.4)',
    borderRadius: '10px',
    color: '#7ab8d4',
    cursor: 'pointer',
    fontSize: '11px',
    transition: 'all 0.2s',
    alignSelf: 'flex-end',
  },
  activeFilters: {
    display: 'flex', gap: '6px', alignItems: 'center',
    marginLeft: 'auto', alignSelf: 'flex-end',
    flexWrap: 'wrap',
  },
  chip: (color = '#00d4ff') => ({
    fontSize: '10px', color,
    background: `${color}18`,
    border: `1px solid ${color}40`,
    borderRadius: '20px',
    padding: '3px 10px',
    display: 'flex', alignItems: 'center', gap: '4px',
  }),
  riskDot: (color) => ({
    width: '6px', height: '6px', borderRadius: '50%',
    background: color, boxShadow: `0 0 4px ${color}`,
  }),
};

const RISK_COLORS = {
  Critical: '#ff3366', High: '#ff8c00', Moderate: '#ffd700', Low: '#00ff88',
};

const FilterPanel = ({ onFilterChange }) => {
  const [country,   setCountry]   = useState('India');
  const [state,     setState]     = useState('');
  const [city,      setCity]      = useState('');
  const [crimeType, setCrimeType] = useState('All Types');
  const [riskLevel, setRiskLevel] = useState('All Levels');

  const states = Object.keys(FILTER_DATA[country] || {});

  // Cities: if state selected → that state's cities; else → ALL cities for country
  const cities = state
    ? (FILTER_DATA[country]?.[state] || [])
    : getAllCities(country);

  // Auto-apply on every change
  const emit = useCallback((patch) => {
    const current = { country, state, city, crimeType, riskLevel, ...patch };
    onFilterChange?.(current);
  }, [country, state, city, crimeType, riskLevel, onFilterChange]);

  const handleCountry = (val) => {
    setCountry(val); setState(''); setCity('');
    emit({ country: val, state: '', city: '' });
  };
  const handleState = (val) => {
    setState(val); setCity('');
    emit({ state: val, city: '' });
  };
  const handleCity = (val) => {
    setCity(val);
    emit({ city: val });
  };
  const handleCrimeType = (val) => {
    setCrimeType(val);
    emit({ crimeType: val });
  };
  const handleRisk = (val) => {
    setRiskLevel(val);
    emit({ riskLevel: val });
  };

  const handleReset = () => {
    setCountry('India'); setState(''); setCity('');
    setCrimeType('All Types'); setRiskLevel('All Levels');
    onFilterChange?.({ country: 'India', state: '', city: '', crimeType: 'All Types', riskLevel: 'All Levels' });
  };

  const activeCount = [
    state, city,
    crimeType !== 'All Types' ? crimeType : '',
    riskLevel !== 'All Levels' ? riskLevel : '',
  ].filter(Boolean).length;

  return (
    <div style={styles.wrapper}>

      {/* Country */}
      <div style={styles.filterGroup}>
        <label style={styles.label}>Country</label>
        <select style={styles.select} value={country} onChange={e => handleCountry(e.target.value)}>
          {Object.keys(FILTER_DATA).map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* State / Region */}
      <div style={styles.filterGroup}>
        <label style={styles.label}>State / Region</label>
        <select style={styles.select} value={state} onChange={e => handleState(e.target.value)}>
          <option value="">All States</option>
          {states.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* City / District — now always populated */}
      <div style={styles.filterGroup}>
        <label style={styles.label}>
          City / District
          <span style={{ color: '#3d6b80', fontWeight: 400, marginLeft: '4px' }}>({cities.length})</span>
        </label>
        <select
          style={{
            ...styles.select,
            borderColor: city ? 'rgba(0,212,255,0.6)' : 'rgba(0,212,255,0.25)',
          }}
          value={city}
          onChange={e => handleCity(e.target.value)}
        >
          <option value="">All Cities</option>
          {cities.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Crime Type */}
      <div style={styles.filterGroup}>
        <label style={styles.label}>Crime Type</label>
        <select style={styles.select} value={crimeType} onChange={e => handleCrimeType(e.target.value)}>
          {CRIME_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Risk Level */}
      <div style={styles.filterGroup}>
        <label style={styles.label}>Risk Level</label>
        <select
          style={{
            ...styles.select,
            borderColor: riskLevel !== 'All Levels'
              ? (RISK_COLORS[riskLevel] + '99')
              : 'rgba(0,212,255,0.25)',
            color: riskLevel !== 'All Levels' ? RISK_COLORS[riskLevel] : '#e0f4ff',
          }}
          value={riskLevel}
          onChange={e => handleRisk(e.target.value)}
        >
          {RISK_LEVELS.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {/* Reset button */}
      <button
        style={styles.resetBtn}
        onClick={handleReset}
        title="Clear all filters"
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.4)'; e.currentTarget.style.color = '#e0f4ff'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(61,107,128,0.4)'; e.currentTarget.style.color = '#7ab8d4'; }}
      >
        ↺ Reset{activeCount > 0 ? ` (${activeCount})` : ''}
      </button>

      {/* Active filter chips */}
      <div style={styles.activeFilters}>
        {state     && <span style={styles.chip()}>📍 {state}</span>}
        {city      && <span style={styles.chip('#00d4ff')}>🏙 {city}</span>}
        {crimeType !== 'All Types'  && <span style={styles.chip('#ffd700')}>⚠ {crimeType}</span>}
        {riskLevel !== 'All Levels' && (
          <span style={styles.chip(RISK_COLORS[riskLevel])}>
            <span style={styles.riskDot(RISK_COLORS[riskLevel])} />
            {riskLevel}
          </span>
        )}
      </div>
    </div>
  );
};

export default FilterPanel;
