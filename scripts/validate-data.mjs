import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(root, 'public', 'data');
const errors = [];

async function loadJson(relativePath, required = true) {
  try {
    return JSON.parse(await readFile(path.join(dataDir, relativePath), 'utf8'));
  } catch (error) {
    if (required) errors.push(`${relativePath}: ${error.message}`);
    return null;
  }
}

function validateFeatureCollection(value, relativePath, { allowEmpty = true, historical = false } = {}) {
  if (!value || value.type !== 'FeatureCollection' || !Array.isArray(value.features)) {
    errors.push(`${relativePath} must be a GeoJSON FeatureCollection.`);
    return;
  }
  if (!allowEmpty && value.features.length === 0) errors.push(`${relativePath} contains no features.`);
  value.features.forEach((feature, index) => {
    if (feature.type !== 'Feature' || !feature.geometry || !feature.properties) {
      errors.push(`${relativePath}: feature ${index} is missing geometry or properties.`);
      return;
    }
    if (historical) {
      for (const key of ['polity_id', 'period_id', 'snapshot_year', 'source_id', 'geometry_status']) {
        if (feature.properties[key] === undefined || feature.properties[key] === null || feature.properties[key] === '') {
          errors.push(`${relativePath}: feature ${index} is missing required historical field “${key}”.`);
        }
      }
    }
  });
}

const periods = await loadJson('periods.json');
if (periods && !Array.isArray(periods)) errors.push('periods.json must contain an array.');
if (Array.isArray(periods)) {
  const ids = new Set();
  for (const period of periods) {
    if (!period.id || !period.geojson || !Number.isFinite(period.referenceYear)) {
      errors.push(`Period record is missing id, geojson or referenceYear: ${JSON.stringify(period)}`);
      continue;
    }
    if (ids.has(period.id)) errors.push(`Duplicate period id: ${period.id}`);
    ids.add(period.id);
    if (period.referenceYear < period.startYear || period.referenceYear > period.endYear) {
      errors.push(`Period ${period.id}: referenceYear must fall within its configured date range.`);
    }
    const geojson = await loadJson(period.geojson);
    validateFeatureCollection(geojson, period.geojson, { historical: true });
  }
}

const states = await loadJson('modern-states.geojson');
validateFeatureCollection(states, 'modern-states.geojson');
if (states?.features?.length) {
  states.features.forEach((feature, index) => {
    if (!feature.properties?.name || !feature.properties?.stateId) {
      errors.push(`modern-states.geojson: feature ${index} needs normalised name and stateId properties. Run npm run data:fetch.`);
    }
  });
}

const centres = await loadJson('cultural-centres.geojson');
validateFeatureCollection(centres, 'cultural-centres.geojson');
const artworkLocations = await loadJson('artwork-locations.geojson');
validateFeatureCollection(artworkLocations, 'artwork-locations.geojson');
for (const file of ['artworks.json', 'traditions.json', 'rulers.json', 'dynasties.json', 'data-sources.json']) {
  await loadJson(file);
}

if (errors.length) {
  console.error('Data validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  const stateCount = states?.features?.length ?? 0;
  console.log(`Data validation passed. Checked ${periods?.length ?? 0} historical period files, ${stateCount} state/UT reference features and cultural-centre GeoJSON.`);
  if (!stateCount) console.log('State boundaries are still an explicit placeholder; run npm run data:fetch when online.');
  console.log('Empty historical FeatureCollections are accepted as explicit research placeholders.');
}
