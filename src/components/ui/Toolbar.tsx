import { Search, Route, BookOpen, MapPin } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import type { PanelId } from '../../types';

const tools: { id: PanelId; icon: React.ReactNode; title: string }[] = [
  { id: 'search', icon: <Search size={18} />, title: 'Search' },
  { id: 'route-builder', icon: <Route size={18} />, title: 'Route Builder' },
  { id: 'curated-routes', icon: <BookOpen size={18} />, title: 'Curated Routes' },
  { id: 'poi-list', icon: <MapPin size={18} />, title: 'Layers' },
];

export default function Toolbar() {
  const activePanel = useUIStore((s) => s.activePanel);
  const togglePanel = useUIStore((s) => s.togglePanel);

  return (
    <div className="absolute top-14 left-3 z-20 flex flex-col gap-1.5">
      {tools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => togglePanel(tool.id)}
          title={tool.title}
          className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-colors ${
            activePanel === tool.id
              ? 'bg-blue-600/80 border-blue-500/50 text-white'
              : 'bg-slate-900/80 border-white/10 text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          {tool.icon}
        </button>
      ))}
    </div>
  );
}
