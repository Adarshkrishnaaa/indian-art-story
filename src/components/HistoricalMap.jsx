import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import useHistoricalPeriod from '../hooks/useHistoricalPeriod.js';
import { loadGeoJSON } from '../services/historicalData.js';

const BASE = import.meta.env.BASE_URL;
const EMPTY = { type: 'FeatureCollection', features: [] };

function boundsFromGeoJSON(geojson) {
  const points = [];
  const visit = (value) => {
    if (!Array.isArray(value)) return;
    if (value.length >= 2 && typeof value[0] === 'number' && typeof value[1] === 'number') {
      points.push([value[0], value[1]]);
      return;
    }
    value.forEach(visit);
  };
  for (const feature of geojson.features ?? []) {
    const geometry = feature.geometry;
    if (!geometry) continue;
    if (geometry.type === 'GeometryCollection') {
      geometry.geometries?.forEach((item) => visit(item.coordinates));
    } else {
      visit(geometry.coordinates);
    }
  }
  if (!points.length) return null;
  const bounds = points.reduce((result, point) => [
    Math.min(result[0], point[0]),
    Math.min(result[1], point[1]),
    Math.max(result[2], point[0]),
    Math.max(result[3], point[1]),
  ], [Infinity, Infinity, -Infinity, -Infinity]);
  return bounds;
}

function emptyStyle() {
  return {
    version: 8,
    sources: {},
    layers: [
      {
        id: 'paper-background',
        type: 'background',
        paint: { 'background-color': '#eee8dd' },
      },
    ],
  };
}

export default function HistoricalMap({
  period,
  showModern,
  showHistorical,
  showCentres,
  onSelect,
  onModernStatus,
  onPeriodStatus,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapMessage, setMapMessage] = useState('Loading the geographical workspace…');
  const [hoverName, setHoverName] = useState('');
  const selectedStateId = useRef(null);
  const hoveredStateId = useRef(null);
  const onSelectRef = useRef(onSelect);
  useHistoricalPeriod(mapRef, mapReady, period, onPeriodStatus);

  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    if (!containerRef.current) return undefined;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: emptyStyle(),
      center: [79.2, 22.7],
      zoom: 3.35,
      minZoom: 2.6,
      maxZoom: 8.5,
      attributionControl: true,
      renderWorldCopies: false,
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('load', async () => {
      map.addSource('modern-states', {
        type: 'geojson',
        data: EMPTY,
        promoteId: 'stateId',
      });
      map.addSource('historical-territories', { type: 'geojson', data: EMPTY });
      map.addSource('cultural-centres', { type: 'geojson', data: EMPTY });
      map.addSource('artwork-locations', { type: 'geojson', data: EMPTY });

      map.addLayer({
        id: 'states-fill',
        type: 'fill',
        source: 'modern-states',
        paint: {
          'fill-color': [
            'case',
            ['boolean', ['feature-state', 'hover'], false], '#d3a783',
            '#e1d0b7',
          ],
          'fill-opacity': 0.91,
        },
      });
      map.addLayer({
        id: 'historical-fill',
        type: 'fill',
        source: 'historical-territories',
        paint: { 'fill-color': '#a95e48', 'fill-opacity': 0.25 },
      });
      map.addLayer({
        id: 'historical-outline',
        type: 'line',
        source: 'historical-territories',
        paint: { 'line-color': '#914c3d', 'line-width': 2, 'line-dasharray': [2, 1.5] },
      });
      map.addLayer({
        id: 'cultural-centres-points',
        type: 'circle',
        source: 'cultural-centres',
        paint: {
          'circle-radius': 5,
          'circle-color': '#386e69',
          'circle-stroke-color': '#f8f4ed',
          'circle-stroke-width': 1.5,
        },
      });
      map.addLayer({
        id: 'artwork-locations-points',
        type: 'circle',
        source: 'artwork-locations',
        paint: {
          'circle-radius': 4,
          'circle-color': '#b37b39',
          'circle-stroke-color': '#fbf9f4',
          'circle-stroke-width': 1.3,
        },
      });
      map.addLayer({
        id: 'states-outline',
        type: 'line',
        source: 'modern-states',
        paint: { 'line-color': '#8d7e6b', 'line-width': 0.9, 'line-opacity': 0.85 },
      });

      map.on('mouseenter', 'states-fill', () => { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', 'states-fill', () => {
        map.getCanvas().style.cursor = '';
        if (hoveredStateId.current !== null) {
          map.setFeatureState({ source: 'modern-states', id: hoveredStateId.current }, { hover: false });
          hoveredStateId.current = null;
        }
        setHoverName('');
      });
      map.on('mousemove', 'states-fill', (event) => {
        const feature = event.features?.[0];
        if (!feature) return;
        const id = feature.properties?.stateId ?? feature.id;
        if (hoveredStateId.current !== null && hoveredStateId.current !== id) {
          map.setFeatureState({ source: 'modern-states', id: hoveredStateId.current }, { hover: false });
        }
        if (id !== undefined && id !== null) {
          map.setFeatureState({ source: 'modern-states', id }, { hover: true });
          hoveredStateId.current = id;
        }
        setHoverName(feature.properties?.name || 'Selected region');
      });

      map.on('click', 'states-fill', (event) => {
        const feature = event.features?.[0];
        if (!feature) return;
        const properties = feature.properties ?? {};
        const id = properties.stateId ?? feature.id ?? properties.name;
        selectedStateId.current = id;
        map.setPaintProperty('states-fill', 'fill-color', [
          'case',
          ['==', ['get', 'stateId'], id], '#bd7355',
          ['boolean', ['feature-state', 'hover'], false], '#d3a783',
          '#e1d0b7',
        ]);
        onSelectRef.current?.({ type: 'state', data: { ...properties, id } });
        const bounds = boundsFromGeoJSON({ type: 'FeatureCollection', features: [feature] });
        if (bounds) map.fitBounds([[bounds[0], bounds[1]], [bounds[2], bounds[3]]], { padding: 90, maxZoom: 6.3, duration: 700 });
      });

      map.on('click', 'historical-fill', (event) => {
        const feature = event.features?.[0];
        if (feature) onSelectRef.current?.({ type: 'polity', data: feature.properties ?? {} });
      });
      map.on('click', 'cultural-centres-points', (event) => {
        const feature = event.features?.[0];
        if (feature) onSelectRef.current?.({ type: 'centre', data: feature.properties ?? {} });
      });
      map.on('click', 'artwork-locations-points', (event) => {
        const feature = event.features?.[0];
        if (feature) onSelectRef.current?.({ type: 'artwork', data: feature.properties ?? {} });
      });
      for (const layer of ['historical-fill', 'cultural-centres-points', 'artwork-locations-points']) {
        map.on('mouseenter', layer, () => { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = ''; });
      }

      try {
        const centres = await loadGeoJSON('cultural-centres.geojson');
        await map.getSource('cultural-centres').setData(centres);
      } catch (error) {
        console.warn(error.message);
      }
      try {
        const artworkLocations = await loadGeoJSON('artwork-locations.geojson');
        await map.getSource('artwork-locations').setData(artworkLocations);
      } catch (error) {
        console.warn(error.message);
      }
      try {
        onModernStatus?.('loading');
        const response = await fetch(`${BASE}data/modern-states.geojson`);
        if (!response.ok) throw new Error(`State boundary file unavailable (${response.status}).`);
        const geojson = await response.json();
        if (geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features) || geojson.features.length === 0) {
          throw new Error('State boundary file is empty or is not a valid FeatureCollection.');
        }
        await map.getSource('modern-states').setData(geojson);
        onModernStatus?.('loaded');
        setMapMessage('Select a state to explore its regional art history.');
        const bounds = boundsFromGeoJSON(geojson);
        if (bounds) map.fitBounds([[bounds[0], bounds[1]], [bounds[2], bounds[3]]], { padding: 54, duration: 0 });
      } catch (error) {
        onModernStatus?.('missing');
        setMapMessage('State / UT reference boundaries are not installed yet. Run “npm run data:fetch” from the project folder.');
        console.warn(error.message);
      }
      setMapReady(true);
    });

    map.on('error', (event) => {
      if (event?.error) console.warn('MapLibre:', event.error.message);
    });

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, [onModernStatus]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.setLayoutProperty('states-outline', 'visibility', showModern ? 'visible' : 'none');
    map.setLayoutProperty('historical-fill', 'visibility', showHistorical ? 'visible' : 'none');
    map.setLayoutProperty('historical-outline', 'visibility', showHistorical ? 'visible' : 'none');
    map.setLayoutProperty('cultural-centres-points', 'visibility', showCentres ? 'visible' : 'none');
    map.setLayoutProperty('artwork-locations-points', 'visibility', showCentres ? 'visible' : 'none');
    if (period?.id) {
      map.setFilter('cultural-centres-points', ['==', ['get', 'period_id'], period.id]);
      map.setFilter('artwork-locations-points', ['==', ['get', 'period_id'], period.id]);
    }
  }, [showModern, showHistorical, showCentres, mapReady, period]);

  return (
    <div className="map-wrap">
      <div ref={containerRef} className="map-canvas" aria-label="Interactive map of India" />
      {mapMessage && <div className={`map-message ${modernDataClass(mapReady, mapMessage)}`}>{mapMessage}</div>}
      {hoverName && <div className="map-hover-name">{hoverName}</div>}
      <div className="map-legend">
        <span><i className="legend-block modern" /> State / UT reference</span>
        <span><i className="legend-block historical" /> Historical territory</span>
        <span><i className="legend-block centre" /> Cultural centre</span>
      </div>
    </div>
  );
}

function modernDataClass(mapReady, message) {
  if (!mapReady) return 'loading';
  return message.startsWith('State / UT reference boundaries') ? 'warning' : 'success';
}
