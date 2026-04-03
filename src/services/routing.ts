import polyline from '@mapbox/polyline';
import type { Coordinates } from '../types';

const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving';

interface OSRMRoute {
  geometry: Coordinates[];
  distance: number;
  duration: number;
}

export async function calculateRoute(waypoints: Coordinates[]): Promise<OSRMRoute | null> {
  if (waypoints.length < 2) return null;

  try {
    const coords = waypoints.map((w) => `${w.lng},${w.lat}`).join(';');
    const url = `${OSRM_URL}/${coords}?overview=full&geometries=polyline`;

    const response = await fetch(url);
    if (!response.ok) return null;

    const data = await response.json();
    if (data.code !== 'Ok' || !data.routes?.length) return null;

    const route = data.routes[0];
    const decoded = polyline.decode(route.geometry);
    const geometry: Coordinates[] = decoded.map(([lat, lng]: [number, number]) => ({ lat, lng }));

    return {
      geometry,
      distance: route.distance,
      duration: route.duration,
    };
  } catch {
    return null;
  }
}
