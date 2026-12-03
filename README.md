# Indian Art Story — A Digital Atlas of Indian Art

Indian Art Story is a Digital Humanities prototype exploring Indian art history through a period-based interactive map. The application is built with React, Vite and MapLibre GL JS. Its data model separates present-day state boundaries from historical political geography and artistic/cultural locations.

## Current milestone

This repository contains the Phase 1 application foundation and a map-ready interface:

- React + Vite application shell.
- MapLibre map with separate modern-state, historical-territory and cultural-centre sources.
- Clickable state/UT reference-boundary interaction when the boundary file is installed.
- Period-filtered cultural-centre and artwork point layers (currently empty placeholders).
- Period-based timeline with six configurable historical periods.
- Period changes load separate local GeoJSON files and replace the historical map source.
- Data/source placeholders are explicit; no historical boundary polygons have been invented.
- Research source register, boundary evidence register and artwork metadata template.
- GitHub Pages deployment workflow.

**Current limitation:** the container used to prepare this repository could not reach external download hosts. The modern India state boundary file is therefore an empty, clearly labelled placeholder. Historical territory files are also intentionally empty. The application tells the visitor when the state boundary file is missing. Run the download command below in an internet-connected environment to install the actual state geometry. The dataset used in the web is limited and requires additional research effort to expand the artists count.  

## Requirements

- Node.js 22 or later
- npm
- Git
- An internet connection for dependency installation and the initial boundary download

## Run locally

```bash
npm install
npm run data:fetch
npm run data:validate
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

If you want to inspect the frontend before downloading the boundary file, run `npm install` and `npm run dev`; the map will display a notice explaining that the state dataset is not installed.

## Build

```bash
npm run data:validate
npm run build
npm run preview
```

## Modern state boundary data

The download script reads the geoBoundaries India ADM1 metadata endpoint and downloads the simplified GeoJSON file it advertises:

- Metadata: <https://www.geoboundaries.org/api/current/gbOpen/IND/ADM1/>
- Project and licence information: <https://www.geoboundaries.org/api.html>
- Dataset metadata currently reports: 36 ADM1 units; reference year 2011; boundary source DataMeet India community / Election Commission of India; licence CC BY 2.5 India.

The dataset is therefore attributed and not presented as a newly surveyed 2026 boundary layer. Review its names and coverage before public release. The download script writes attribution and retrieval metadata into `public/data/data-sources.json`.

## Historical geography policy

Each historical period has its own GeoJSON file. Files currently contain empty FeatureCollections. Replace them only with source-backed, dated polygons. For a map representing a broad period, `referenceYear` identifies the specific political snapshot. Artistic traditions may have longer date ranges and should be modelled separately from territorial extents.

Use QGIS to inspect, georeference and digitise historical maps where appropriate. Record the original source, map date, page/figure, coordinate reference system, digitisation method, uncertainty and licence in `research/boundary-evidence.csv` and `research/methodology.md`.

If evidence only supports a location, use a Point feature for the documented capital or artistic centre rather than inventing a territorial polygon.

## GitHub Pages deployment

1. Create a GitHub repository named `indian-art-story` and push this project to its `main` branch.
2. In repository Settings → Pages, set Build and deployment source to **GitHub Actions**.
3. Push to `main`. The included workflow installs dependencies, retrieves modern boundaries if the repository still contains the empty placeholder, validates the data, builds the site and deploys `dist`.
4. The Vite base path is configured for `https://YOUR-USERNAME.github.io/indian-art-story/`.
5. If you rename the repository, the Vite base path is derived from the GitHub repository name in GitHub Actions.

Vite deployment guide: <https://vite.dev/guide/static-deploy>
MapLibre documentation: <https://maplibre.org/maplibre-gl-js/docs/>

## Academic submission note

Developed and deployed **Indian Art Story**, an interactive Digital Humanities project created by ADARSH KRISHNA RS as the final project for the Digital Humanities and Cultural Informatics (DHCI) course offered by the School of Cultural Texts and Records (SCTR), Jadavpur University, that explores the geographical and historical distribution of Indian artists through an interactive map and chronological timeline. The application is hosted on Vercel, with its source code and datasets maintained in GitHub. For the academic submission, the application can serve as the interactive component of the project. The submission platform will be aligned with the DHCI project guidelines, subject to confirmation from the instructor regarding acceptance of an independently hosted web application as an alternative.

## Repository structure

```text
public/data/          JSON and GeoJSON datasets
public/images/        Artwork and supporting media
src/components/       React interface components
src/services/         Data loading utilities
scripts/              Data retrieval and validation scripts
research/             Source register and research datasets
.github/workflows/    GitHub Pages deployment
```

## Rights and attribution

Code and source datasets have different rights. Check the terms for every downloaded dataset and every image. Publicly viewable does not mean public domain. Do not commit copyrighted scans or unclear-rights images. Store external object links and rights statements when reuse permission is not established.


## Wikimedia API enrichment

The selected map record can now display supplementary external context through three public Wikimedia APIs:

- **Wikipedia REST summary**: article extract, description, thumbnail and canonical article link.
- **Wikidata Action API**: a matching structured entity label, description and QID.
- **Wikimedia Commons Action API**: image search results with file page, creator/credit and licence metadata when supplied.

The integration is implemented in:

```text
src/
  components/
    ExternalKnowledgePanel.jsx
  services/
    wikimedia.js
```

The panel appears when a visitor selects a map feature. It uses the selected feature's title/name as a discovery query. Results are cached in memory for six hours during the current browser session. A failed external request does not prevent the locally curated atlas from working.

### Important research and rights safeguards

- Wikimedia results are external discovery/context, not verified project scholarship.
- The Wikidata search returns a best text match, not a guaranteed identity match. Confirm the QID before adding it permanently to a curated record.
- Commons search results are not automatically cleared for reuse. Check the file page and the individual licence, author, attribution and any additional restrictions before republishing.
- The API panel links to original source records. It does not copy external descriptions into the project's local historical dataset.
- Browser requests include the `Api-User-Agent` header where supported. Wikimedia's API policies require client identification and compliance with access and reuse rules.
- The frontend-only deployment cannot reliably set a conventional `User-Agent` header. If Wikimedia changes browser access requirements or blocks direct calls, proxy requests through a compliant server-side service rather than adding secrets to frontend code.

Wikimedia references:
- REST API: https://www.mediawiki.org/wiki/Wikimedia_REST_API
- API access policy: https://www.mediawiki.org/wiki/Wikimedia_APIs/Access_policy
- REST API policies: https://www.mediawiki.org/wiki/API:REST_API/Policies
- Wikidata API: https://www.wikidata.org/wiki/Wikidata:Data_access
- Commons API: https://commons.wikimedia.org/wiki/Commons:API
