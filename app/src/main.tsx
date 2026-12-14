import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/bundle.css';
import './styles/app.css';
import { App } from './App';
import { initTheme } from './lib/theme';

initTheme();
// The title bar leaves room for the window buttons that macOS draws over it.
document.documentElement.classList.toggle('no-traffic-lights', !navigator.userAgent.includes('Mac'));
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
