import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Silently refresh once if a browser tab holds stale lazy-chunk URLs after a new deploy
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const key = '42dhd_chunk_reload_at';
    const last = Number(sessionStorage.getItem(key) || 0);
    if (Date.now() - last > 15000) {
      sessionStorage.setItem(key, String(Date.now()));
      const url = new URL(window.location.href);
      url.searchParams.set('_v', String(Date.now()));
      window.location.replace(url.toString());
    }
  } catch {
    window.location.reload();
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
