# Research and data methodology

## Data policy

BHARAT separates contemporary administrative geography from historical political geography. Modern state/union-territory boundaries are used only as a present-day navigation layer. Period-specific historical territories are separate GeoJSON features with a documented snapshot year.

## Evidence requirements

Every historical polygon must have a source or a documented reconstruction method. Each record should include a source identifier, locator (page/map/figure where available), reference year, geometry status and a written uncertainty note. Do not derive exact borders from general narrative descriptions alone.

Where a defensible polygon cannot be produced, represent a documented capital or cultural centre as a point, or omit the feature until better evidence is available. An empty period GeoJSON file means the historical layer is not yet curated; it does not mean that no political entities existed.

## Geometry status vocabulary

- `documented`: directly derived from a cited historical GIS dataset or well-defined source map.
- `reconstructed`: digitised or georeferenced from a cited historical map or scholarly source; method and uncertainty must be described.
- `approximate`: broad area of influence, not a precise border. Render differently from a firm boundary.
- `disputed`: sources differ materially; describe the disagreement.

## Modern state boundary source

The initial modern navigation layer is retrieved from geoBoundaries India ADM1. The API metadata currently reports DataMeet India community / Election Commission of India as the boundary source, CC BY 2.5 India as the licence, 36 ADM1 units and a 2011 reference year. This is not silently relabelled as a 2026 boundary dataset; users must review boundary names and year before publishing it as current.

## Artworks and image rights

For every artwork, record the holding institution, object URL, creator, title, date, medium, image licence or rights statement, required attribution and access date. A publicly viewable image is not automatically reusable. Where rights are unclear, link to the holding institution rather than copying the image.
