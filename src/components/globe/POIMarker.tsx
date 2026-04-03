import { useEffect } from 'react';
import { Cartesian3, Color, VerticalOrigin, HorizontalOrigin, LabelStyle } from 'cesium';
import { useRouteStore } from '../../store/useRouteStore';

const categoryColors: Record<string, string> = {
  tourism: '#3b82f6',
  natural: '#22c55e',
  historic: '#f59e0b',
  other: '#a78bfa',
};

export default function POIMarkers() {
  const pois = useRouteStore((s) => s.pois);

  useEffect(() => {
    const viewer = (window as any).__cesiumViewer;
    if (!viewer || viewer.isDestroyed()) return;

    const toRemove = viewer.entities.values.filter((e: any) => e.id?.startsWith('poi-'));
    toRemove.forEach((e: any) => viewer.entities.remove(e));

    pois.forEach((poi) => {
      viewer.entities.add({
        id: `poi-${poi.id}`,
        position: Cartesian3.fromDegrees(poi.lng, poi.lat, 0),
        billboard: {
          image: createPOIPin(categoryColors[poi.category] ?? categoryColors.other),
          verticalOrigin: VerticalOrigin.BOTTOM,
          horizontalOrigin: HorizontalOrigin.CENTER,
          scale: 0.6,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        label: {
          text: poi.name,
          font: '12px sans-serif',
          fillColor: Color.WHITE,
          outlineColor: Color.BLACK,
          outlineWidth: 2,
          style: LabelStyle.FILL_AND_OUTLINE,
          verticalOrigin: VerticalOrigin.BOTTOM,
          pixelOffset: { x: 0, y: -30 },
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          distanceDisplayCondition: { near: 0, far: 50000 },
        },
      });
    });

    return () => {
      if (viewer.isDestroyed()) return;
      const remaining = viewer.entities.values.filter((e: any) => e.id?.startsWith('poi-'));
      remaining.forEach((e: any) => viewer.entities.remove(e));
    };
  }, [pois]);

  return null;
}

function createPOIPin(color: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 44;
  const ctx = canvas.getContext('2d')!;

  ctx.beginPath();
  ctx.arc(16, 16, 12, Math.PI, 0);
  ctx.lineTo(16, 44);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(16, 16, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  return canvas;
}
