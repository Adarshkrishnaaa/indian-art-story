import { useEffect, useState } from 'react';
import { loadGeoJSON } from '../services/historicalData.js';

/** Loads one period's immutable GeoJSON file and replaces the map source. */
export default function useHistoricalPeriod(mapRef, mapReady, period, onStatus) {
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !period) return undefined;
    const controller = new AbortController();

    async function update() {
      try {
        setStatus('loading');
        onStatus?.('loading');
        const geojson = await loadGeoJSON(period.geojson, { signal: controller.signal });
        if (controller.signal.aborted) return;
        const source = map.getSource('historical-territories');
        if (!source) throw new Error('Historical map source is not ready.');
        await source.setData(geojson);
        const nextStatus = geojson.features.length ? 'loaded' : 'empty';
        setStatus(nextStatus);
        onStatus?.(nextStatus);
      } catch (error) {
        if (controller.signal.aborted) return;
        setStatus('missing');
        onStatus?.('missing');
        console.warn(error.message);
      }
    }

    update();
    return () => controller.abort();
  }, [mapRef, mapReady, period, onStatus]);

  return status;
}
