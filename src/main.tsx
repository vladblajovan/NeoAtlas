import { createRoot } from 'react-dom/client';
import { Ion } from 'cesium';
import App from './App';
import './index.css';

Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_ION_TOKEN || '';

// No StrictMode — Cesium manages its own DOM/WebGL resources
// and does not tolerate the double mount/unmount cycle.
createRoot(document.getElementById('root')!).render(<App />);
