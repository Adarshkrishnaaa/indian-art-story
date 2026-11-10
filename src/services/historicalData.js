const DATA_BASE = `${import.meta.env.BASE_URL}data/`;

export function dataUrl(relativePath) {
  return `${DATA_BASE}${relativePath}`;
}

export async function loadGeoJSON(relativePath, { signal } = {}) {
  const response = await fetch(dataUrl(relativePath), { signal });
  if (!response.ok) {
    throw new Error(`Unable to load ${relativePath} (HTTP ${response.status}).`);
  }
  const geojson = await response.json();
  if (geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) {
    throw new Error(`${relativePath} is not a valid GeoJSON FeatureCollection.`);
  }
  return geojson;
}

export async function loadJSON(relativePath, { signal } = {}) {
  const response = await fetch(dataUrl(relativePath), { signal });
  if (!response.ok) throw new Error(`Unable to load ${relativePath} (HTTP ${response.status}).`);
  return response.json();
}
