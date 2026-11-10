import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'public', 'data');
const metadataUrl = 'https://www.geoboundaries.org/api/current/gbOpen/IND/ADM1/';

function slugify(value) {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function fetchJson(url, label) {
  const response = await fetch(url, {
    headers: { 'user-agent': 'BHARAT-Atlas-DHCI-Project/0.1 (research data retrieval)' },
    signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) {
    throw new Error(`${label} request failed: HTTP ${response.status} ${response.statusText}`);
  }
  return response.json();
}

async function main() {
  console.log('Retrieving geoBoundaries metadata…');
  const metadata = await fetchJson(metadataUrl, 'geoBoundaries metadata');
  const geometryUrl = metadata.simplifiedGeometryGeoJSON || metadata.gjDownloadURL;
  if (!geometryUrl) throw new Error('geoBoundaries did not provide a GeoJSON download URL.');

  console.log(`Downloading ${metadata.boundaryName} ADM1 boundaries…`);
  const geojson = await fetchJson(geometryUrl, 'GeoJSON');
  if (geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) {
    throw new Error('Downloaded boundary data is not a valid GeoJSON FeatureCollection.');
  }

  const nameKeys = ['shapeName', 'shapeName_1', 'NAME_1', 'ST_NM', 'ADM1_EN', 'name', 'NAME', 'admin1Name'];
  const features = geojson.features.map((feature, index) => {
    const properties = feature.properties ?? {};
    const name = nameKeys.map((key) => properties[key]).find((value) => typeof value === 'string' && value.trim());
    if (!name) {
      throw new Error(`Could not identify a state/UT name in feature ${index}. Properties: ${Object.keys(properties).join(', ')}`);
    }
    const stateId = slugify(name);
    return {
      ...feature,
      id: feature.id ?? stateId,
      properties: { ...properties, name: name.trim(), stateId },
    };
  });

  const output = { type: 'FeatureCollection', features };
  const sourceRecord = {
    retrievedAt: new Date().toISOString(),
    sourceName: 'geoBoundaries — India ADM1',
    metadataUrl,
    geometryUrl,
    boundaryId: metadata.boundaryID,
    boundaryYearRepresented: metadata.boundaryYearRepresented,
    boundaryType: metadata.boundaryCanonical,
    administrativeUnitCount: Number(metadata.admUnitCount),
    boundarySource: metadata.boundarySource,
    boundarySourceUrl: metadata.boundarySourceURL,
    boundaryLicense: metadata.boundaryLicense,
    attribution: `Boundary data: geoBoundaries ${metadata.boundaryID}; source: ${metadata.boundarySource}; licence: ${metadata.boundaryLicense}; reference year: ${metadata.boundaryYearRepresented}.`,
  };

  await mkdir(dataDir, { recursive: true });
  await writeFile(path.join(dataDir, 'modern-states.geojson'), JSON.stringify(output));
  const sourcePath = path.join(dataDir, 'data-sources.json');
  let existing = {};
  try {
    const { readFile } = await import('node:fs/promises');
    existing = JSON.parse(await readFile(sourcePath, 'utf8'));
  } catch {
    // A first run is expected to have no existing source register.
  }
  existing.modernStates = { status: 'downloaded', ...sourceRecord };
  await writeFile(sourcePath, JSON.stringify(existing, null, 2) + '\n');

  console.log(`Saved ${features.length} features to public/data/modern-states.geojson`);
  console.log(sourceRecord.attribution);
  if (metadata.boundaryYearRepresented) {
    console.warn(`Note: the source reports reference year ${metadata.boundaryYearRepresented}. Verify its suitability before labelling it as a current administrative boundary dataset.`);
  }
}

main().catch((error) => {
  console.error(`Boundary download failed: ${error.message}`);
  console.error('Check your internet connection and try npm run data:fetch again.');
  process.exitCode = 1;
});
