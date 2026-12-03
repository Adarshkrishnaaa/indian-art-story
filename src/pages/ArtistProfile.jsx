
import { useEffect, useState } from 'react';
import { getWikipediaSummary } from '../services/wikipediaService';
import './ArtistProfile.css';

export default function ArtistProfile({ artist, onBack }) {
  const [wikiData, setWikiData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setWikiData(null);
      setError('');

      if (!artist.wikipediaTitle) {
        setStatus('unavailable');
        return;
      }

      setStatus('loading');

      try {
        const data = await getWikipediaSummary(artist.wikipediaTitle);

        if (!cancelled) {
          setWikiData(data);
          setStatus('loaded');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setStatus('error');
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [artist]);

  const birthplace = artist.birthplace;
  const activityLocation = artist.activityLocation;

  const mapLocation =
    artist.mapLocation ||
    (birthplace
      ? { ...birthplace, type: 'birthplace' }
      : activityLocation);

  const isActivityMapLocation =
    mapLocation?.type === 'activity' ||
    (!birthplace && Boolean(activityLocation));

  const hasActivityDates =
    artist.activityStartYear !== null &&
    artist.activityStartYear !== undefined;

  const dateSummary = hasActivityDates
    ? `Documented artistic activity: ${artist.activityStartYear}–${artist.activityEndYear ?? 'date unknown'} CE`
    : [
        artist.birthYear ? `Born ${artist.birthYear}` : null,
        artist.deathYear ? `Died ${artist.deathYear}` : null
      ]
        .filter(Boolean)
        .join(' · ');

  // Display only artwork records with verified image and reuse information.
  const featuredWorks = (artist.featuredWorks || []).filter(
    (work) =>
      work.title &&
      work.imageUrl &&
      work.sourceUrl &&
      work.license &&
      work.verificationStatus === 'verified'
  );

  // Repeat short collections enough times to fill the moving strip.
  const worksPerGroup = Math.max(
    featuredWorks.length,
    Math.ceil(1200 / (featuredWorks.length * 280)) * featuredWorks.length
  );
  const marqueeWorks = featuredWorks.length
    ? Array.from(
        { length: worksPerGroup / featuredWorks.length },
        () => featuredWorks
      ).flat()
    : [];

  return (
    <main className="artist-profile-page">

      <button
        type="button"
        className="artist-back-button"
        onClick={onBack}
      >
        ← Back to artist map
      </button>

      {/* Artist heading */}
      <div className="artist-profile-header">
        <div className="eyebrow small">
          {artist.artistCategory || 'INDIAN ARTIST'}
        </div>

        <h1>{artist.name}</h1>

        {dateSummary && <p>{dateSummary}</p>}
      </div>

      {/* Artist profile content */}
      <div className="artist-profile-content">

        {wikiData?.thumbnail && (
          <div className="artist-profile-image">
            <img
              src={wikiData.thumbnail}
              alt={`Portrait or artwork associated with ${artist.name}`}
            />
          </div>
        )}

        <div className="artist-profile-information">

          {status === 'loading' && (
            <p>Retrieving artist information from Wikipedia…</p>
          )}

          {status === 'unavailable' && (
            <p className="artist-source-note">
              No Wikipedia article title is currently recorded for
              this artist. Consult the institutional references
              below for further information.
            </p>
          )}

          {status === 'error' && (
            <p className="artist-profile-error">{error}</p>
          )}

          {wikiData && (
            <>
              <div className="eyebrow small">
                {wikiData.description || 'Artist biography'}
              </div>

              <h2>About the artist</h2>

              <p>{wikiData.extract}</p>

              {wikiData.articleUrl && (
                <a
                  href={wikiData.articleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="artist-profile-link"
                >
                  Read the full Wikipedia article →
                </a>
              )}

              <p className="artist-source-note">
                Biographical summary retrieved from English Wikipedia.
                Consult the original article and institutional
                references for research.
              </p>
            </>
          )}

          {/* Geographical information */}
          <section className="artist-profile-section">

            <h2>Geographical information</h2>

            {birthplace ? (
              <p>
                <strong>Birthplace:</strong>{' '}
                {[
                  birthplace.city,
                  birthplace.state,
                  birthplace.country
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            ) : (
              <p>
                Birthplace is not currently documented in this dataset.
              </p>
            )}

            {activityLocation && (
              <p>
                <strong>Place of artistic activity:</strong>{' '}
                {[
                  activityLocation.city,
                  activityLocation.state,
                  activityLocation.country
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            )}

            {mapLocation && (
              <p className="artist-source-note">
                Map location type:{' '}
                {isActivityMapLocation
                  ? 'documented artistic activity'
                  : 'birthplace'}.

                {mapLocation.locationPrecision
                  ? ` Location precision: ${mapLocation.locationPrecision}.`
                  : ''}

                {' '}Coordinates indicate an approximate mapped
                locality, not an exact address.
              </p>
            )}

          </section>

          {/* Historical dates */}
          {dateSummary && (
            <section className="artist-profile-section">

              <h2>Historical dates</h2>

              <p>{dateSummary}</p>

              {artist.dataNote && (
                <p className="artist-source-note">
                  {artist.dataNote}
                </p>
              )}

            </section>
          )}

          {/* Artistic practices */}
          <section className="artist-profile-section">

            <h2>Artistic practices</h2>

            <div className="artist-practice-list">
              {artist.practice?.map((practice) => (
                <span key={practice}>{practice}</span>
              ))}
            </div>

          </section>

          {/* Institutional references */}
          {artist.institutionalSources?.length > 0 && (
            <section className="artist-profile-section">

              <h2>Institutional references</h2>

              <ul>
                {artist.institutionalSources.map((url) => (
                  <li key={url}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {(() => {
                        try {
                          return new URL(url).hostname;
                        } catch {
                          return url;
                        }
                      })()}
                    </a>
                  </li>
                ))}
              </ul>

            </section>
          )}

          {/* Data identification */}
          <section className="artist-profile-section">

            <h2>Data identification</h2>

            <p>
              Wikidata ID: {artist.wikidataId || 'Not supplied'}
            </p>

            {artist.dataNote && (
              <p>{artist.dataNote}</p>
            )}
          </section>

        </div>
      </div>

      {/* Featured artwork marquee */}
      {featuredWorks.length > 0 && (
        <section className="artist-artwork-section">

          <div className="artist-artwork-heading">
            <div>
              <div className="eyebrow small">
                SELECTED COLLECTION
              </div>

              <h2>Notable works</h2>

              <p>
                Selected artworks by {artist.name}
              </p>
            </div>

            <span className="artist-artwork-count">
              {featuredWorks.length} artworks
            </span>
          </div>

          <div className="artist-artwork-marquee">

            <div
              className="artist-artwork-track is-animated"
            >

              {[0, 1].map((copy) => (
                <div
                  className="artist-artwork-group"
                  key={copy}
                  aria-hidden={copy === 1 ? 'true' : undefined}
                >

                  {marqueeWorks.map((work, index) => (
                    <a
                      className="artist-artwork-card"
                      href={work.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      key={`${copy}-${work.title}-${index}`}
                      tabIndex={copy === 1 ? -1 : 0}
                    >

                      <div className="artist-artwork-image">
                        <img
                          src={work.imageUrl}
                          alt={`${work.title} by ${artist.name}`}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.visibility = 'hidden';
                          }}
                        />
                      </div>

                      <div className="artist-artwork-details">

                        <h3>{work.title}</h3>

                        <p>
                          {[
                            work.year,
                            work.medium
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>

                        <span className="artist-artwork-institution">
                          {work.institution || 'Collection'}
                        </span>

                        <span className="artist-artwork-license">
                          {work.license}
                        </span>

                        {work.attribution && (
                          <span className="artist-artwork-attribution">
                            Attribution: {work.attribution}
                          </span>
                        )}

                        <span className="artist-artwork-source">
                          View original artwork ↗
                        </span>

                      </div>
                    </a>
                  ))}

                </div>
              ))}

            </div>
          </div>

          <p className="artist-artwork-note">
            Artwork images are displayed according to their recorded
            reuse licences. Select an artwork to visit its original
            collection record.
          </p>

        </section>
      )}

    </main>
  );
}
