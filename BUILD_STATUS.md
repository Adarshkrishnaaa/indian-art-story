# Indian Art Story — Build status

## Implemented in this update
- Rebranded visible application metadata and wordmark to Indian Art Story.
- Added reusable Wikimedia API service functions for Wikipedia summaries, Wikidata entity search and Wikimedia Commons image search.
- Added an external knowledge panel when a map feature is selected.
- Added six-hour in-memory response caching.
- Displayed source links and Commons creator/credit/licence metadata when available.
- Added warnings that external content is supplementary and image reuse requires file-level rights checks.
- Updated README with architecture, API and rights documentation.

## Existing project state retained
- React + Vite + MapLibre architecture.
- Existing map, period selector, GeoJSON data and research files.
- No new npm dependencies.
- No backend or API keys required for the current public read-only calls.

## Verification
Run:
```bash
npm ci
npm run data:validate
npm run build
npm run dev
```

Select a state, historical territory, cultural centre or artwork marker. The external knowledge panel should attempt to retrieve Wikimedia context for the selected feature.

## Limitations
- API calls require an internet connection and may fail independently.
- Wikidata text search is a candidate match and needs human verification.
- Commons results are not automatically licensed for reuse.
- Browser-only calls cannot set all conventional request headers; monitor Wikimedia API policies and add a compliant backend proxy if necessary.
- Current curated artwork JSON and geographic placeholders remain as they were; this update does not invent records or historical boundaries.
