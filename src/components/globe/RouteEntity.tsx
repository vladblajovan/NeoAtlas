import { useMemo, useEffect } from 'react';
import { Cartesian3, Color } from 'cesium';
import { useRouteStore } from '../../store/useRouteStore';

export default function RouteEntity() {
  const activeRoute = useRouteStore((s) => s.activeRoute);

  const positions = useMemo(() => {
    if (!activeRoute?.geometry.length) return null;
    return Cartesian3.fromDegreesArray(
      activeRoute.geometry.flatMap((p) => [p.lng, p.lat])
    );
  }, [activeRoute]);

  useEffect(() => {
    const viewer = (window as any).__cesiumViewer;
    if (!viewer || viewer.isDestroyed()) return;

    const existing = viewer.entities.getById('active-route');
    if (existing) viewer.entities.remove(existing);

    if (positions) {
      viewer.entities.add({
        id: 'active-route',
        polyline: {
          positions,
          width: 4,
          material: Color.fromCssColorString('#3b82f6'),
          clampToGround: true,
        },
      });
    }

    return () => {
      if (viewer.isDestroyed()) return;
      const entity = viewer.entities.getById('active-route');
      if (entity) viewer.entities.remove(entity);
    };
  }, [positions]);

  return null;
}
