import { useState } from 'react';
import Panel from '../ui/Panel';
import { useUIStore } from '../../store/useUIStore';

interface LayerToggle {
  id: string;
  label: string;
  description: string;
  defaultOn: boolean;
}

const layers: LayerToggle[] = [
  { id: 'terrain', label: 'Terrain', description: '3D elevation with world terrain', defaultOn: true },
  { id: 'imagery', label: 'Satellite Imagery', description: 'Aerial/satellite base layer', defaultOn: true },
  { id: 'route', label: 'Route Line', description: 'Show route polyline on globe', defaultOn: true },
  { id: 'pois', label: 'Points of Interest', description: 'POI markers along route', defaultOn: true },
  { id: 'labels', label: 'POI Labels', description: 'Show name labels on markers', defaultOn: true },
];

export default function LayerControls() {
  const setActivePanel = useUIStore((s) => s.setActivePanel);
  const [toggles, setToggles] = useState<Record<string, boolean>>(
    Object.fromEntries(layers.map((l) => [l.id, l.defaultOn]))
  );

  const handleToggle = (id: string) => {
    const newVal = !toggles[id];
    setToggles((prev) => ({ ...prev, [id]: newVal }));

    const viewer = (window as any).__cesiumViewer;
    if (!viewer) return;

    if (id === 'route') {
      const entity = viewer.entities.getById('active-route');
      if (entity) entity.show = newVal;
    }
    if (id === 'pois' || id === 'labels') {
      viewer.entities.values
        .filter((e: any) => e.id?.startsWith('poi-'))
        .forEach((e: any) => {
          if (id === 'pois') e.show = newVal;
          if (id === 'labels' && e.label) {
            e.label.show = newVal;
          }
        });
    }
  };

  return (
    <Panel title="Layers" onClose={() => setActivePanel(null)}>
      <div className="flex flex-col gap-2">
        {layers.map((layer) => (
          <button
            key={layer.id}
            onClick={() => handleToggle(layer.id)}
            className={`flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
              toggles[layer.id] ? 'bg-blue-600/10 border border-blue-600/30' : 'bg-slate-800/50 border border-slate-700/50'
            }`}
          >
            <div
              className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                toggles[layer.id] ? 'bg-blue-600 border-blue-600' : 'border-slate-600'
              }`}
            >
              {toggles[layer.id] && (
                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <div>
              <div className="text-sm text-white">{layer.label}</div>
              <div className="text-[11px] text-slate-500">{layer.description}</div>
            </div>
          </button>
        ))}
      </div>
    </Panel>
  );
}
