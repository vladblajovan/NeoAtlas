import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Ion } from 'cesium';
import App from './App';
import './index.css';

Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_ION_TOKEN || '';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
