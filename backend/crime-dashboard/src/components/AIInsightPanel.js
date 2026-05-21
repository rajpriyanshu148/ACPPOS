import React, { useState, useEffect } from 'react';

const styles = {
  wrapper: {
    padding: '16px 20px',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: '12px',
    padding: '0 4px',
  },
  title: {
    fontFamily: 'Orbitron, sans-serif',
    fontSize: '12px', fontWeight: '600',
    color: '#00d4ff',
    textShadow: '0 0 10px rgba(0,212,255,0.5)',
    letterSpacing: '1px',
  },
  badge: {
    fontSize: '10px', color: '#00ff88',
    background: 'rgba(0,255,136,0.1)',
    border: '1px solid rgba(0,255,136,0.3)',
    borderRadius: '12px', padding: '2px 10px',
    display: 'flex', alignItems: 'center', gap: '5px',
    flexShrink: 0,
  },
  liveDot: {
    width: '6px', height: '6px', borderRadius: '50%',
    background: '#00ff88', boxShadow: '0 0 8px #00ff88',
    animation: 'pulse-neon 1.5s infinite',
    flexShrink: 0,
  },
  feedContainer: {
    display: 'flex', flexDirection: 'column', gap: '8px',
    maxHeight: '380px', overflowY: 'auto',
    paddingRight: '4px',
  },
  insightCard: (typeColor) => ({
    background: 'rgba(10,22,40,0.85)',
    backdropFilter: 'blur(20px)',
    border: `1px solid ${typeColor}22`,
    borderLeft: `3px solid ${typeColor}`,
    borderRadius: '12px',
    padding: '10px 12px',
    display: 'flex', gap: '10px',
    alignItems: 'flex-start',
    transition: 'border-color 0.2s, background 0.2s',
    cursor: 'default',
  }),
  iconBg: (typeColor) => ({
    width: '30px', height: '30px', flexShrink: 0,
    background: `${typeColor}15`,
    border: `1px solid ${typeColor}33`,
    borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px',
  }),
  content: {
    flex: 1, minWidth: 0,
  },
  topRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: '4px', gap: '8px',
  },
  typeBadge: (color) => ({
    fontSize: '9px',
    color: color,
    background: `${color}15`,
    border: `1px solid ${color}30`,
    borderRadius: '4px',
    padding: '1px 6px',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    flexShrink: 0,
    lineHeight: '1.4',
  }),
  insightText: {
    fontSize: '12px', color: '#e0f4ff',
    lineHeight: '1.5', marginBottom: '4px',
    wordBreak: 'break-word',
  },
  timeLabel: {
    fontSize: '10px', color: '#3d6b80',
  },
};

const TYPE_COLORS = {
  alert: '#ff3366',
  hotspot: '#ff8c00',
  pattern: '#00d4ff',
  patrol: '#00ff88',
  prediction: '#7b2fff',
};

const AIInsightPanel = ({ insights = [] }) => {
  const [displayedInsights, setDisplayedInsights] = useState([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setDisplayedInsights([]);
    setIdx(0);
  }, [insights]);

  useEffect(() => {
    if (idx < insights.length) {
      const t = setTimeout(() => {
        setDisplayedInsights(prev => [...prev, insights[idx]]);
        setIdx(prev => prev + 1);
      }, 180);
      return () => clearTimeout(t);
    }
  }, [idx, insights]);

  useEffect(() => {
    const t = setInterval(() => {
      setDisplayedInsights(prev => {
        if (prev.length === 0) return insights;
        return [...prev.slice(1), prev[0]];
      });
    }, 30000);
    return () => clearInterval(t);
  }, [insights]);

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <span style={styles.title}>🤖 AI INSIGHT FEED</span>
        <div style={styles.badge}>
          <div style={styles.liveDot} />
          LIVE INTELLIGENCE
        </div>
      </div>

      <div style={styles.feedContainer}>
        {displayedInsights.map((insight, i) => {
          const color = TYPE_COLORS[insight.type] || '#00d4ff';
          const delta = insight.riskDelta;
          const hasDelta = delta !== undefined && delta !== 0;
          const deltaColor = delta > 0 ? '#ff3366' : '#00ff88';
          const deltaSymbol = delta > 0 ? '↑' : '↓';
          return (
            <div
              key={`${insight.id}-${i}`}
              style={{ ...styles.insightCard(color), animationDelay: `${i * 0.05}s` }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = `${color}55`;
                e.currentTarget.style.background = `rgba(10,22,40,0.95)`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = `${color}22`;
                e.currentTarget.style.background = `rgba(10,22,40,0.85)`;
              }}
            >
              <div style={styles.iconBg(color)}>{insight.icon}</div>
              <div style={styles.content}>
                <div style={styles.topRow}>
                  <div style={styles.insightText}>{insight.text}</div>
                  <span style={styles.typeBadge(color)}>{insight.type}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <div style={styles.timeLabel}>{insight.time}</div>
                  {insight.district && insight.district !== 'All' && (
                    <span style={{ fontSize: '9px', color: '#7ab8d4', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '4px', padding: '1px 6px' }}>
                      📍 {insight.district}
                    </span>
                  )}
                  {hasDelta && (
                    <span style={{ fontSize: '10px', fontWeight: 700, color: deltaColor, fontFamily: 'JetBrains Mono, monospace' }}>
                      {deltaSymbol}{Math.abs(delta)}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {displayedInsights.length === 0 && (
          <div style={{ textAlign: 'center', color: '#3d6b80', fontSize: '12px', padding: '24px 0' }}>
            Loading intelligence feed…
          </div>
        )}
      </div>
    </div>
  );
};

export default AIInsightPanel;
