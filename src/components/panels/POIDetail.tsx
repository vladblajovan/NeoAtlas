import { useState, useEffect } from 'react';
import { X, ExternalLink, Loader2 } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useRouteStore } from '../../store/useRouteStore';
import { fetchWikidataDetails } from '../../services/wikidata';
import type { POI } from '../../types';

interface WikiDetails {
  description: string;
  thumbnail: string | null;
  wikipediaUrl: string | null;
}

export default function POIDetail() {
  const selectedPOIId = useUIStore((s) => s.selectedPOIId);
  const setSelectedPOI = useUIStore((s) => s.setSelectedPOI);
  const pois = useRouteStore((s) => s.pois);
  const [details, setDetails] = useState<WikiDetails | null>(null);
  const [loading, setLoading] = useState(false);

  const poi: POI | undefined = pois.find((p) => p.id === selectedPOIId);

  useEffect(() => {
    if (!poi?.wikidataId) {
      setDetails(null);
      return;
    }
    setLoading(true);
    fetchWikidataDetails(poi.wikidataId).then((d) => {
      setDetails(d);
      setLoading(false);
    });
  }, [poi?.wikidataId]);

  if (!poi) return null;

  return (
    <div className="absolute top-14 right-4 bottom-4 w-80 z-30 bg-slate-900/95 backdrop-blur-lg rounded-xl border border-white/10 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h2 className="text-white font-semibold text-sm truncate">{poi.name}</h2>
        <button
          onClick={() => setSelectedPOI(null)}
          className="text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {details?.thumbnail && (
          <div className="w-full h-48 bg-slate-800">
            <img
              src={details.thumbnail}
              alt={poi.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}

        <div className="p-4">
          <div className="flex flex-wrap gap-1.5 mb-3">
            {poi.tags.map((tag, i) => (
              <span key={i} className="bg-slate-800 text-slate-400 text-[10px] px-2 py-0.5 rounded">
                {tag}
              </span>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-slate-500 text-sm py-4">
              <Loader2 size={14} className="animate-spin" /> Loading details...
            </div>
          ) : details?.description ? (
            <p className="text-slate-300 text-sm leading-relaxed mb-4">{details.description}</p>
          ) : (
            <p className="text-slate-500 text-sm mb-4">No additional details available.</p>
          )}

          <div className="flex gap-2 mb-4">
            <div className="flex-1 bg-slate-800 rounded-lg p-2 text-center">
              <div className="text-[10px] text-slate-500">Latitude</div>
              <div className="text-xs text-white font-medium">{poi.lat.toFixed(4)}&deg;</div>
            </div>
            <div className="flex-1 bg-slate-800 rounded-lg p-2 text-center">
              <div className="text-[10px] text-slate-500">Longitude</div>
              <div className="text-xs text-white font-medium">{poi.lng.toFixed(4)}&deg;</div>
            </div>
          </div>

          {details?.wikipediaUrl && (
            <a
              href={details.wikipediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              Wikipedia <ExternalLink size={12} />
            </a>
          )}

          <div className="mt-3 text-[10px] text-slate-600 text-center">
            Source: Wikidata + OpenStreetMap
          </div>
        </div>
      </div>
    </div>
  );
}
