import React, { useState, useEffect } from 'react';

const RISK_COLORS = {
  Critical: '#ff3366',
  High: '#ff8c00',
  Moderate: '#ffd700',
  Low: '#00ff88',
};

const NAV_ITEMS = ['Overview', 'Crime Map', 'Analytics', 'Patrol Routes', 'AI Insights', 'Model Metrics', '⏱ Time Predict', '🌆 Multi-City'];

/* ── Flip Card Logo ─────────────────────────────────────────────────────────── */
const FlipLogo = () => {
  const [flipped, setFlipped] = useState(false);

  // Auto-flip every 4 seconds
  useEffect(() => {
    const t = setInterval(() => setFlipped(f => !f), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      onClick={() => setFlipped(f => !f)}
      title="Click to flip"
      style={{
        width: '44px', height: '44px',
        perspective: '600px',
        cursor: 'pointer',
        flexShrink: 0,
      }}
    >
      <div style={{
        width: '100%', height: '100%',
        position: 'relative',
        transformStyle: 'preserve-3d',
        transition: 'transform 0.7s cubic-bezier(0.4, 0.2, 0.2, 1)',
        transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
      }}>
        {/* Front — NCRB */}
        <div style={{
          position: 'absolute', inset: 0,
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #001a33, #003366)',
          border: '1.5px solid rgba(0,212,255,0.5)',
          boxShadow: '0 0 16px rgba(0,212,255,0.35)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: '1px',
        }}>
          {/* NCRB Emblem — Ashoka Chakra style */}
          <div style={{
            width: '22px', height: '22px',
            borderRadius: '50%',
            border: '2px solid #00d4ff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative',
          }}>
            <div style={{
              width: '10px', height: '10px',
              borderRadius: '50%',
              background: 'rgba(0,212,255,0.3)',
              border: '1px solid #00d4ff',
            }} />
            {/* Spokes */}
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{
                position: 'absolute',
                width: '1px', height: '9px',
                background: '#00d4ff',
                top: '1px',
                left: '50%',
                transformOrigin: 'bottom center',
                transform: `translateX(-50%) rotate(${i * 45}deg)`,
                opacity: 0.7,
              }} />
            ))}
          </div>
          <span style={{
            fontSize: '7px', fontWeight: '800',
            color: '#00d4ff', letterSpacing: '1px',
            fontFamily: 'Orbitron, sans-serif',
          }}>NCRB</span>
        </div>

        {/* Back — ACPPOS icon */}
        <div style={{
          position: 'absolute', inset: 0,
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #00d4ff22, #7b2fff33)',
          border: '1.5px solid rgba(123,47,255,0.6)',
          boxShadow: '0 0 16px rgba(123,47,255,0.4)',
          transform: 'rotateY(180deg)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: '2px',
        }}>
          <span style={{ fontSize: '18px', lineHeight: 1 }}>⚡</span>
          <span style={{
            fontSize: '6px', fontWeight: '800',
            color: '#7b2fff', letterSpacing: '0.5px',
            fontFamily: 'Orbitron, sans-serif',
          }}>AI</span>
        </div>
      </div>
    </div>
  );
};

/* ── Navbar ──────────────────────────────────────────────────────────────────── */
const styles = {
  navbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
    height: '64px',
    background: 'rgba(2, 8, 23, 0.95)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(0, 212, 255, 0.2)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 2px 20px rgba(0, 0, 0, 0.5)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexShrink: 0,
  },
  brandText: {
    display: 'flex', flexDirection: 'column',
  },
  brandTitle: {
    fontFamily: 'Orbitron, sans-serif',
    fontSize: '14px', fontWeight: '700',
    color: '#00d4ff',
    letterSpacing: '2px',
    textShadow: '0 0 10px rgba(0,212,255,0.6)',
  },
  brandSub: {
    fontSize: '9px', color: '#7ab8d4',
    letterSpacing: '1.5px', textTransform: 'uppercase',
  },
  nav: {
    display: 'flex', gap: '4px',
  },
  navBtn: (active) => ({
    padding: '6px 14px',
    background: active ? 'rgba(0,212,255,0.15)' : 'transparent',
    border: `1px solid ${active ? 'rgba(0,212,255,0.5)' : 'transparent'}`,
    borderRadius: '8px',
    color: active ? '#00d4ff' : '#7ab8d4',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '500',
    transition: 'all 0.2s',
    letterSpacing: '0.5px',
  }),
  statusBar: {
    display: 'flex', alignItems: 'center', gap: '10px',
    flexShrink: 0,
  },
  statusItem: {
    display: 'flex', alignItems: 'center', gap: '6px',
    fontSize: '11px', color: '#7ab8d4',
  },
  dot: (color) => ({
    width: '7px', height: '7px',
    borderRadius: '50%',
    background: color,
    boxShadow: `0 0 8px ${color}`,
    animation: 'pulse-neon 2s infinite',
  }),
  time: {
    fontFamily: 'JetBrains Mono, monospace',
    fontSize: '12px',
    color: '#00d4ff',
    background: 'rgba(0,212,255,0.1)',
    padding: '4px 10px',
    borderRadius: '6px',
    border: '1px solid rgba(0,212,255,0.2)',
  },
  threatLevel: (level) => ({
    fontSize: '10px', fontWeight: '600',
    padding: '3px 8px', borderRadius: '4px',
    background: `${RISK_COLORS[level]}22`,
    color: RISK_COLORS[level],
    border: `1px solid ${RISK_COLORS[level]}55`,
    textTransform: 'uppercase', letterSpacing: '1px',
  }),
};

const Navbar = ({ activeTab, onTabChange }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const formatTime = (d) =>
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

  return (
    <nav style={styles.navbar}>
      {/* Brand: Flip Logo + Text */}
      <div style={styles.brand}>
        <FlipLogo />
        <div style={styles.brandText}>
          <span style={styles.brandTitle}>ACPPOS</span>
          <span style={styles.brandSub}>AI Crime Prediction &amp; Patrol Optimization</span>
        </div>
      </div>

      {/* Navigation tabs */}
      <div style={styles.nav}>
        {NAV_ITEMS.map(tab => (
          <button
            key={tab}
            style={styles.navBtn(activeTab === tab)}
            onClick={() => onTabChange(tab)}
            onMouseEnter={e => {
              if (activeTab !== tab) {
                e.currentTarget.style.background = 'rgba(0,212,255,0.08)';
                e.currentTarget.style.color = '#e0f4ff';
              }
            }}
            onMouseLeave={e => {
              if (activeTab !== tab) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#7ab8d4';
              }
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Status bar */}
      <div style={styles.statusBar}>
        <div style={styles.statusItem}>
          <div style={styles.dot('#00ff88')} />
          <span>LIVE</span>
        </div>
        <div style={styles.statusItem}>
          <div style={styles.dot('#00d4ff')} />
          <span>15 Zones</span>
        </div>
        <div style={styles.threatLevel('Critical')}>Threat: Critical</div>
        <div style={styles.time}>{formatTime(time)}</div>
      </div>
    </nav>
  );
};

export default Navbar;
