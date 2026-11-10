const MEMORY_CACHE = new Map();
const CACHE_TTL = 6 * 60 * 60 * 1000;

async function cachedJson(url, options = {}) {
  const cached = MEMORY_CACHE.get(url);
  if (cached && Date.now() - cached.savedAt < CACHE_TTL) return cached.data;

  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Api-User-Agent': 'IndianArtStory/1.0 (Digital Humanities educational project)',
      ...options.headers,
    },
  });

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(`Wikimedia request failed (${response.status}).`);
  }

  const data = await response.json();
  MEMORY_CACHE.set(url, { data, savedAt: Date.now() });
  return data;
}

export async function getWikipediaSummary(title, language = 'en') {
  if (!title?.trim()) return null;
  const url = `https://${language}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.trim().replaceAll(' ', '_'))}`;
  return cachedJson(url);
}

export async function searchWikidata(query) {
  if (!query?.trim()) return null;
  const params = new URLSearchParams({
    action: 'wbsearchentities',
    search: query.trim(),
    language: 'en',
    uselang: 'en',
    type: 'item',
    limit: '1',
    format: 'json',
    origin: '*',
  });
  const data = await cachedJson(`https://www.wikidata.org/w/api.php?${params}`);
  return data?.search?.[0] ?? null;
}

export async function searchCommonsImages(query, limit = 4) {
  if (!query?.trim()) return [];
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: query.trim(),
    gsrnamespace: '6',
    gsrlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '640',
    format: 'json',
    origin: '*',
  });
  const data = await cachedJson(`https://commons.wikimedia.org/w/api.php?${params}`);
  return Object.values(data?.query?.pages ?? {}).map((page) => {
    const info = page.imageinfo?.[0];
    const meta = info?.extmetadata ?? {};
    return {
      title: page.title?.replace(/^File:/, ''),
      pageUrl: info?.descriptionurl,
      imageUrl: info?.thumburl || info?.url,
      artist: meta.Artist?.value ?? '',
      credit: meta.Credit?.value ?? '',
      license: meta.LicenseShortName?.value ?? meta.UsageTerms?.value ?? 'Licence not supplied',
      licenseUrl: meta.LicenseUrl?.value ?? '',
      attribution: meta.AttributionRequired?.value === 'true',
    };
  }).filter((item) => item.imageUrl);
}
