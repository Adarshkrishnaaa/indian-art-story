import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import ArtistProfile from '../pages/ArtistProfile.jsx';

const DATA_URLS = [
  `${import.meta.env.BASE_URL}data/contemporary-artists.json`,
  `${import.meta.env.BASE_URL}data/indian-artists-batch-01.json`,
  `${import.meta.env.BASE_URL}data/early-medieval-artists.json`,
  `${import.meta.env.BASE_URL}data/late-medieval-artists.json`,
  `${import.meta.env.BASE_URL}data/early-modern-artists.json`,
  `${import.meta.env.BASE_URL}data/colonial-artists.json`
];


function getArtistMapLocation(artist) {
  // Prefer the explicitly selected map location.
  let location = null;

  if (artist.mapLocation) {
    const evidence =
      artist.mapLocation.type === 'activity'
        ? artist.activityLocation
        : artist.birthplace;

    location = {
      ...artist.mapLocation,
      verificationStatus:
        artist.mapLocation.verificationStatus ??
        evidence?.verificationStatus,
      locationPrecision:
        artist.mapLocation.locationPrecision ??
        evidence?.locationPrecision,
    };
  } else if (artist.birthplace) {
    // Modern artists: use birthplace.
    location = {
      ...artist.birthplace,
      type: 'birthplace',
    };
  } else if (artist.activityLocation) {
    // Historical artists: use documented activity location.
    location = {
      ...artist.activityLocation,
      type: 'activity',
    };
  }

  if (!location) return null;

  // Accept both coordinate conventions used in the datasets:
  // latitude/longitude and lat/lon. Return one standard format.
  return {
    ...location,
    latitude: location.latitude ?? location.lat,
    longitude: location.longitude ?? location.lon,
  };
}


function hasValidCoordinates(location) {
  return Boolean(
    location &&
    location.verificationStatus === 'verified' &&
    Number.isFinite(location.latitude) &&
    Number.isFinite(location.longitude) &&
    location.latitude >= -90 &&
    location.latitude <= 90 &&
    location.longitude >= -180 &&
    location.longitude <= 180
  );
}

function hasValidYear(value) {
  return value !== null && value !== undefined && value !== '' &&
    Number.isFinite(Number(value));
}

function artistOverlapsPeriod(artist, startYear, endYear) {
  const hasActivityDates =
    hasValidYear(artist.activityStartYear) ||
    hasValidYear(artist.activityEndYear);

  if (hasActivityDates) {
    // Historical artist: use documented activity range, not an invented lifespan.
    if (!hasValidYear(artist.activityStartYear) ||
        !hasValidYear(artist.activityEndYear)) {
      return false;
    }

    const activityStart = Number(artist.activityStartYear);
    const activityEnd = Number(artist.activityEndYear);
    return activityStart <= endYear && activityEnd >= startYear;
  }

  // Some early-medieval makers are known by inscription or monument attribution,
  // but their individual active years are not established. Include them only when
  // the selected timeline overlaps the broad period; do not invent a lifespan.
  if (artist.period === 'Early Medieval') {
    return 600 <= endYear && 1200 >= startYear;
  }

  // Modern artist: use lifespan dates.
  const birthValue = artist.birthYear ?? artist.dates?.birth?.year;
  const deathValue = artist.deathYear ?? artist.dates?.death?.year;

  if (!hasValidYear(birthValue)) return false;

  const birth = Number(birthValue);
  if (birth > endYear) return false;

  // Unknown death year: do not assume a death date; include if born by selected end.
  if (!hasValidYear(deathValue)) return true;

  return Number(deathValue) >= startYear;
}

export default function ContemporaryArtistMap({ startYear = 600, endYear = 2026 }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const groupsRef = useRef([]);

  const [artists, setArtists] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [profileArtist, setProfileArtist] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadArtists() {
      try {
        const responses = await Promise.all(DATA_URLS.map((url) => fetch(url)));
        const failed = responses.find((response) => !response.ok);

        if (failed) {
          throw new Error(`Artist database unavailable (${failed.status}). Check that all five JSON files are in public/data.`);
        }

        const datasets = await Promise.all(responses.map((response) => response.json()));
        if (datasets.some((data) => !Array.isArray(data))) {
          throw new Error('Every artist database must contain a JSON array.');
        }

        const combined = datasets.flat();
        const ids = combined.map((artist) => artist.id);

        if (ids.some((id) => !id) || new Set(ids).size !== ids.length) {
          throw new Error('Artist records must have unique, non-empty IDs across all five datasets.');
        }

        if (!cancelled) {
          setArtists(combined);
          setStatus('loaded');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setStatus('error');
        }
      }
    }

    loadArtists();
    return () => { cancelled = true; };
  }, []);

  const mappedArtists = useMemo(() => {
    return artists.filter((artist) => {
      const location = getArtistMapLocation(artist);
      return hasValidCoordinates(location) &&
        artistOverlapsPeriod(artist, startYear, endYear);
    });
  }, [artists, startYear, endYear]);

  const cityGroups = useMemo(() => {
    const groups = new Map();

    mappedArtists.forEach((artist) => {
      const location = getArtistMapLocation(artist);
      const locationType = location.type ||
        (artist.activityLocation && !artist.birthplace ? 'activity' : 'birthplace');

      // Keep birthplace and activity markers distinct, even in the same city.
      const groupKey = [
        locationType,
        location.city?.trim().toLowerCase(),
        location.state?.trim().toLowerCase(),
        location.country?.trim().toLowerCase(),
        location.latitude,
        location.longitude
      ].join('|');

      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          id: groupKey,
          city: location.city || 'Location not specified',
          state: location.state || '',
          country: location.country || '',
          latitude: location.latitude,
          longitude: location.longitude,
          locationType,
          artists: []
        });
      }

      groups.get(groupKey).artists.push(artist);
    });

    return Array.from(groups.values());
  }, [mappedArtists]);

  useEffect(() => {
    groupsRef.current = cityGroups;
  }, [cityGroups]);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      center: [79.2, 22.7],
      zoom: 3.5,
      minZoom: 2,
      maxZoom: 12,
      attributionControl: true,
      renderWorldCopies: false,
      style: {
        version: 8,
        sources: {
          'osm-basemap': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          }
        },
        layers: [{
          id: 'osm-basemap-layer',
          type: 'raster',
          source: 'osm-basemap',
          minzoom: 0,
          maxzoom: 19
        }]
      }
    });

    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl(), 'top-right');

    map.on('load', () => {
      map.addSource('artist-locations', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] }
      });

      map.addLayer({
        id: 'artist-city-pins',
        type: 'circle',
        source: 'artist-locations',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['get', 'count'],
            1, 12, 3, 15, 6, 19, 10, 23],
          'circle-color': [
            'match', ['get', 'locationType'],
            'activity', '#6f8064',
            '#a45b43'
          ],
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2,
          'circle-opacity': 0.96
        }
      });

      map.addLayer({
        id: 'artist-city-count',
        type: 'symbol',
        source: 'artist-locations',
        layout: {
          'text-field': ['get', 'count'],
          'text-font': ['Open Sans Bold'],
          'text-size': 12,
          'text-allow-overlap': true,
          'text-ignore-placement': true
        },
        paint: { 'text-color': '#ffffff' }
      });

      map.on('click', 'artist-city-pins', (event) => {
        const feature = event.features?.[0];
        if (!feature) return;

        const group = groupsRef.current.find(
          (item) => item.id === feature.properties.groupId
        );

        if (group) {
          setSelectedGroup(group);
          map.flyTo({
            center: [group.longitude, group.latitude],
            zoom: Math.max(map.getZoom(), 6),
            duration: 1000
          });
        }
      });

      map.on('mouseenter', 'artist-city-pins', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'artist-city-pins', () => {
        map.getCanvas().style.cursor = '';
      });

      setMapReady(true);
    });

    map.on('error', (event) => {
      if (event?.error) console.warn('MapLibre error:', event.error.message);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || status !== 'loaded') return;

    const features = cityGroups.map((group) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [group.longitude, group.latitude]
      },
      properties: {
        groupId: group.id,
        city: group.city,
        state: group.state,
        count: group.artists.length,
        locationType: group.locationType
      }
    }));

    map.getSource('artist-locations')?.setData({
      type: 'FeatureCollection',
      features
    });
  }, [cityGroups, mapReady, status]);

  useEffect(() => {
    if (!profileArtist && mapRef.current) mapRef.current.resize();
  }, [profileArtist]);

  const selectedLocationLabel = selectedGroup?.locationType === 'activity'
    ? 'DOCUMENTED ARTISTIC ACTIVITY'
    : 'ARTIST BIRTHPLACE';

  return (
    <>
      <section className="contemporary-map-section" hidden={Boolean(profileArtist)}>
        <div className="contemporary-map-heading">
          <div>
            <div className="eyebrow small">INDIAN ART · HISTORICAL AND CONTEMPORARY</div>
            <h2>Artists across <em>India.</em></h2>
            <p>
              Explore artists through documented birthplaces and places associated
              with their artistic activity.
            </p>
          </div>
          <div className="artist-count">
            <strong>{mappedArtists.length}</strong>
            <span>Mapped artists</span>
          </div>
        </div>

        <div className="contemporary-map-card">
          <div className="contemporary-map-topline">
            <span>ARTIST LOCATION MAP</span>
            <span>
              {status === 'loaded'
                ? `${cityGroups.length} mapped locations`
                : status === 'error' ? 'Database error' : 'Loading artists…'}
            </span>
          </div>

          <div className="contemporary-map-stage">
            <div
              ref={containerRef}
              className="contemporary-map-canvas"
              aria-label="Interactive map showing documented artist birthplaces and activity locations"
            />

            {status === 'error' && (
              <div className="artist-map-message">{error}</div>
            )}

            {status === 'loaded' && mappedArtists.length === 0 && (
              <div className="artist-map-message">
                No artists with verified map coordinates and dates overlap this period.
              </div>
            )}

            {selectedGroup && (
              <div className="artist-map-popup">
                <button
                  type="button"
                  className="artist-popup-close"
                  onClick={() => setSelectedGroup(null)}
                  aria-label="Close location information"
                >
                  ×
                </button>
                <div className="eyebrow small">{selectedLocationLabel}</div>
                <h3>{selectedGroup.city}</h3>
                <p>{[selectedGroup.state, selectedGroup.country].filter(Boolean).join(', ')}</p>
                <p className="artist-popup-practice">
                  {selectedGroup.artists.length}{' '}
                  {selectedGroup.artists.length === 1 ? 'artist' : 'artists'} associated with this location
                </p>

                <div className="artist-city-list">
                  {selectedGroup.artists.map((artist) => {
                    const dateLabel = artist.activityDatePrecision === 'period-only'
                      ? 'Early Medieval · exact dates uncertain'
                      : hasValidYear(artist.activityStartYear)
                        ? `${artist.activityStartYear}–${artist.activityEndYear ?? 'date unknown'}`
                        : `${artist.birthYear ?? 'Birth year unknown'}–${artist.deathYear ?? 'date unknown'}`;

                    return (
                      <div className="artist-city-list-item" key={artist.id}>
                        <div>
                          <strong>{artist.name}</strong>
                          <span>{dateLabel}</span>
                        </div>
                        <button
                          type="button"
                          className="artist-profile-link"
                          onClick={() => {
                            setProfileArtist(artist);
                            setSelectedGroup(null);
                          }}
                        >
                          View profile →
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="contemporary-map-footer">
            <span><i className="artist-legend-dot" /> Birthplace</span>
            <span><i className="artist-legend-dot activity-legend-dot" /> Artistic activity</span>
            <span>Marker number = artists associated with that location.</span>
          </div>
        </div>
      </section>

      {profileArtist && (
        <ArtistProfile
          artist={profileArtist}
          onBack={() => setProfileArtist(null)}
        />
      )}
    </>
  );
}
