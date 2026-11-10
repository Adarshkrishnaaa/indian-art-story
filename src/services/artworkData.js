import { loadJSON } from './historicalData.js';

export async function getArtworkRecords(options = {}) {
  const records = await loadJSON('artworks.json', options);
  if (!Array.isArray(records)) throw new Error('artworks.json must contain an array.');
  return records;
}

export function artworksForPeriod(records, periodId) {
  return records.filter((artwork) =>
    artwork.period_id === periodId || artwork.period_ids?.includes(periodId),
  );
}
