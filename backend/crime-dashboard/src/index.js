import React from 'react';
import ReactDOM from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './index.css';
import App from './App';

// Register service worker for PWA/offline support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(
      (registration) => console.log('ACPPOS SW registered:', registration.scope),
      (err) => console.log('ACPPOS SW registration failed:', err)
    );
  });
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
