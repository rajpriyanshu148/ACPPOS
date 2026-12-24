import { useEffect } from 'react';
import { TileLayer, useMap } from 'react-leaflet';

const ESRI_DARK_BASE =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_DARK_LABELS =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

/**
 * Ensures Leaflet recalculates its viewport size after tab switches,
 * loader fade-ins, or window resizes so tiles never render half-blank.
 */
const MapResizer = () => {
  const map = useMap();

  useEffect(() => {
    const refresh = () => {
      try {
        map.invalidateSize({ animate: false });
      } catch (_) {}
    };

    const rafId = requestAnimationFrame(refresh);
    const t1 = setTimeout(refresh, 150);
    const t2 = setTimeout(refresh, 500);
    window.addEventListener('resize', refresh);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', refresh);
    };
  }, [map]);

  return null;
};

/**
 * Shared dark basemap using Esri World Dark Gray Canvas (base + labels).
 * Free, no API key required, no watermark, CORS/Referer compatible.
 */
const DarkMapLayers = () => (
  <>
    <MapResizer />
    <TileLayer
      url={ESRI_DARK_BASE}
      attribution='Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
      maxNativeZoom={16}
      maxZoom={18}
      zIndex={1}
    />
    <TileLayer
      url={ESRI_DARK_LABELS}
      maxNativeZoom={16}
      maxZoom={18}
      zIndex={2}
    />
  </>
);

export default DarkMapLayers;
