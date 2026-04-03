import GlobeViewer from './components/globe/GlobeViewer';
import RouteEntity from './components/globe/RouteEntity';
import POIMarkers from './components/globe/POIMarker';
import TopBar from './components/ui/TopBar';
import Toolbar from './components/ui/Toolbar';
import FlightHUD from './components/hud/FlightHUD';
import POICallout from './components/hud/POICallout';
import Compass from './components/hud/Compass';
import Minimap from './components/hud/Minimap';
import SearchBar from './components/panels/SearchBar';
import RouteBuilder from './components/panels/RouteBuilder';
import CuratedRoutes from './components/panels/CuratedRoutes';
import POIDetail from './components/panels/POIDetail';
import LayerControls from './components/panels/LayerControls';
import { useUIStore } from './store/useUIStore';

export default function App() {
  const activePanel = useUIStore((s) => s.activePanel);

  return (
    <div className="w-full h-full relative">
      <GlobeViewer />
      <RouteEntity />
      <POIMarkers />
      <TopBar />
      <Toolbar />
      <FlightHUD />
      <POICallout />
      <Compass />
      <Minimap />
      {activePanel === 'search' && <SearchBar />}
      {activePanel === 'route-builder' && <RouteBuilder />}
      {activePanel === 'curated-routes' && <CuratedRoutes />}
      {activePanel === 'poi-list' && <LayerControls />}
      <POIDetail />
    </div>
  );
}
