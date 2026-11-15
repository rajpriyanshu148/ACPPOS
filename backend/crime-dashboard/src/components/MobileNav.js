import React from 'react';

const MobileNav = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'Overview',        icon: '🏠', label: 'Home'    },
    { id: 'Crime Map',       icon: '🗺️', label: 'Map'     },
    { id: 'Patrol Routes',   icon: '🚔', label: 'Patrol'  },
    { id: '⏱ Time Predict',  icon: '⏱',  label: 'Predict' },
    { id: '🌆 Multi-City',    icon: '🌆', label: 'Cities'  },
  ];

  return (
    <>
      {/* Mobile bottom nav — only visible on small screens */}
      <style>{`
        .mobile-nav { display: none; }
        @media (max-width: 768px) {
          .mobile-nav {
            display: flex;
            position: fixed;
            bottom: 0; left: 0; right: 0;
            background: rgba(2,8,23,0.97);
            backdrop-filter: blur(20px);
            border-top: 1px solid rgba(0,212,255,0.2);
            z-index: 9999;
            padding: 8px 0 env(safe-area-inset-bottom);
          }
        }
      `}</style>
      <nav className="mobile-nav">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
              gap: '3px', padding: '6px 0', border: 'none', background: 'transparent',
              color: activeTab === t.id ? '#00d4ff' : '#3d6b80', cursor: 'pointer',
              transition: 'color 0.2s', fontSize: '18px',
            }}>
            <span>{t.icon}</span>
            <span style={{ fontSize: '9px', fontWeight: activeTab === t.id ? 700 : 400, letterSpacing: '0.5px' }}>{t.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};

export default MobileNav;
