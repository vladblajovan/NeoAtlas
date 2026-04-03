import { useState, useCallback } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { searchPlaces } from '../../services/geocoding';
import { useUIStore } from '../../store/useUIStore';
import Panel from '../ui/Panel';
import type { GeocodingResult } from '../../types';
import { Cartesian3 } from 'cesium';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [loading, setLoading] = useState(false);
  const setActivePanel = useUIStore((s) => s.setActivePanel);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    const places = await searchPlaces(query.trim());
    setResults(places);
    setLoading(false);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const flyTo = (result: GeocodingResult) => {
    const viewer = (window as any).__cesiumViewer;
    if (!viewer) return;
    viewer.camera.flyTo({
      destination: Cartesian3.fromDegrees(result.lng, result.lat, 15000),
      duration: 2,
    });
  };

  return (
    <Panel title="Search Places" onClose={() => setActivePanel(null)}>
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search for a place..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-3 py-2 transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
        </button>
      </div>
      <div className="flex flex-col gap-1">
        {results.map((r, i) => (
          <button
            key={i}
            onClick={() => flyTo(r)}
            className="flex items-start gap-2 p-2 rounded-lg text-left hover:bg-slate-800/80 transition-colors"
          >
            <MapPin size={14} className="text-blue-400 mt-0.5 shrink-0" />
            <span className="text-sm text-slate-300 leading-snug">{r.displayName}</span>
          </button>
        ))}
        {results.length === 0 && query && !loading && (
          <p className="text-sm text-slate-500 text-center py-4">No results found</p>
        )}
      </div>
    </Panel>
  );
}
