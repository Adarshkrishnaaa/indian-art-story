import { useEffect, useMemo, useState } from 'react';
import HistoricalMap from './components/HistoricalMap.jsx';
import Timeline from './components/Timeline.jsx';
import LayerControls from './components/LayerControls.jsx';
import DetailsPanel from './components/DetailsPanel.jsx';
import ExternalKnowledgePanel from './components/ExternalKnowledgePanel.jsx';

const DATA_BASE = `${import.meta.env.BASE_URL}data/`;

export default function App() {
  const [periods, setPeriods] = useState([]);
  const [periodIndex, setPeriodIndex] = useState(2);
  const [selection, setSelection] = useState(null);
  const [showModern, setShowModern] = useState(true);
  const [showHistorical, setShowHistorical] = useState(true);
  const [showCentres, setShowCentres] = useState(true);
  const [periodDataStatus, setPeriodDataStatus] = useState('loading');
  const [modernDataStatus, setModernDataStatus] = useState('loading');
  const [sourceInfo, setSourceInfo] = useState(null);
  const [periodsError, setPeriodsError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadConfiguration() {
      try {
        const [periodResponse, sourceResponse] = await Promise.all([
          fetch(`${DATA_BASE}periods.json`),
          fetch(`${DATA_BASE}data-sources.json`).catch(() => null),
        ]);
        if (!periodResponse.ok) throw new Error(`Could not load period configuration (${periodResponse.status}).`);
        const loadedPeriods = await periodResponse.json();
        const loadedSources = sourceResponse?.ok ? await sourceResponse.json() : null;
        if (!cancelled) {
          setPeriods(loadedPeriods);
          setSourceInfo(loadedSources);
          setPeriodsError('');
        }
      } catch (error) {
        if (!cancelled) setPeriodsError(error.message);
      }
    }
    loadConfiguration();
    return () => { cancelled = true; };
  }, []);

  const activePeriod = periods[periodIndex] ?? null;
  const sourceAttribution = sourceInfo?.modernStates?.attribution;

  const selectedSummary = useMemo(() => {
    if (!selection) return null;
    if (selection.type === 'state') {
      return {
        type: 'state',
        eyebrow: 'State / union territory reference region',
        title: selection.data.name || 'Selected region',
        subtitle: 'Modern geographical navigation',
        description: 'This region is selected on the administrative reference map. Region-specific art-history records will appear here as the research dataset is curated.',
      };
    }
    if (selection.type === 'polity') {
      return {
        type: 'polity',
        eyebrow: 'Historical political geography',
        title: selection.data.name || 'Historical polity',
        subtitle: selection.data.dynasty_id || 'Historical territory',
        description: selection.data.historical_notes || 'A historical feature selected from the period-specific geographical dataset.',
      };
    }
    if (selection.type === 'centre') {
      return {
        type: 'centre',
        eyebrow: 'Artistic / cultural centre',
        title: selection.data.name || 'Cultural centre',
        subtitle: selection.data.period_label || 'Historical location',
        description: selection.data.description || 'A cultural location from the curated geographical dataset.',
      };
    }
    if (selection.type === 'artwork') {
      return {
        type: 'artwork',
        eyebrow: 'Artwork record',
        title: selection.data.title || selection.data.name || 'Selected artwork',
        subtitle: selection.data.artist || selection.data.date || 'Artwork metadata',
        description: selection.data.description || 'An artwork record from the curated collection. Its image rights and holding-institution source must be included in the final record.',
      };
    }
    return null;
  }, [selection]);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand-lockup">
  <img
    src="/images/logo.png"
    alt="Indian Art Story logo"
    className="brand-logo"
  />
  <span className="brand-name">INDIAN ART STORY.</span>
</div>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#about">About</a>
          <a className="active" href="#explore">Explore atlas</a>
          <a href="#methodology">Methodology</a>
          <a href="#sources">Sources</a>
        </nav>
      </header>

      <main id="top">
        <section className="intro-section">
          <section className="intro-section">

  <div className="hero-image-carousel" aria-hidden="true">
    <div className="hero-slide slide-1"></div>
    <div className="hero-slide slide-2"></div>
    <div className="hero-slide slide-3"></div>
    <div className="hero-slide slide-4"></div>
  </div>

  <div className="hero-overlay"></div>

  {/* Your existing hero heading and description */}
  <div className="intro-content">
    {/* Keep your existing content here */}
  </div>

</section>
          <h1>An atlas of <em>Indian art</em><br />through time and place.</h1>
          <p className="intro-copy">Explore the changing cultural geography of the subcontinent. Move through historical periods, discover artistic centres and trace the relationships between political worlds and visual traditions.</p>
          <div className="intro-meta">
            <span><span className="meta-dot" /> INTERACTIVE HISTORICAL MAP</span>
            <span>600–1980 CE</span>
          </div>
        </section>
        <section className="about-section" id="about" aria-labelledby="about-title">

  <div className="about-heading">
    <div className="eyebrow small">ABOUT THE PROJECT</div>

    <h2 id="about-title">
      Making Indian art history
      <em> spatial, connected and discoverable.</em>
    </h2>
  </div>

  <div className="about-content">

    <p>
      <strong>Indian Art Story</strong> is a Digital Humanities project
      that explores the history of art across the Indian subcontinent
      through the relationships between artworks, places, people and time.
      It brings historical geography and art-historical research into an
      interactive digital atlas.
    </p>

    <p>
      The project aims to help students, researchers and curious readers
      explore where artistic traditions developed, how cultural centres
      and political contexts changed, and how artworks connect to wider
      histories.
    </p>

    <p>
      Over time, the atlas will bring together documented monuments and
      artworks, artists and patrons, materials and techniques, collection
      histories, and links to reliable scholarly and institutional sources.
    </p>

    <p className="about-note">
      This is a research-led project under development. Records and
      historical map layers are added as evidence is identified and
      verified. External API results are provided as discovery aids,
      not as substitutes for curated research.
    </p>

  </div>

</section>
        <section className="explore-section" id="explore">
          <div className="section-heading">
            <div>
              <div className="eyebrow small">01 / EXPLORE THE GEOGRAPHY</div>
              <h2>India, across <em>eras.</em></h2>
            </div>
            <p className="section-explainer">Choose a region or a historical period. The map keeps state / union-territory reference outlines as a reference while the historical layer changes with the timeline.</p>
          </div>

          {periodsError && <div className="alert alert-error" role="alert">{periodsError}</div>}

          <div className="atlas-layout">
            <div className="map-column">
              <div className="map-card">
                <div className="map-topline">
                  <div className="map-label"><span className="live-indicator" /> HISTORICAL ATLAS</div>
                  <div className="map-period-label">{activePeriod ? `${activePeriod.name} · ${activePeriod.referenceYear} CE snapshot` : 'Loading period…'}</div>
                </div>
                <div className="map-stage">
                  {periods.length > 0 && activePeriod ? (
                    <HistoricalMap
                      period={activePeriod}
                      showModern={showModern}
                      showHistorical={showHistorical}
                      showCentres={showCentres}
                      onSelect={setSelection}
                      onModernStatus={setModernDataStatus}
                      onPeriodStatus={setPeriodDataStatus}
                    />
                  ) : (
                    <div className="map-loading">Preparing atlas…</div>
                  )}
                  <div className="map-overlay-hint">Hover to identify · Select to explore</div>
                  <div className="map-compass" aria-hidden="true"><span>N</span><i /></div>
                </div>
                <div className="map-footer">
                  <div className="map-status-list">
                    <span className={`status-pill ${modernDataStatus === 'loaded' ? 'ok' : 'pending'}`}><i /> {modernDataStatus === 'loaded' ? 'State boundaries loaded' : 'State data pending'}</span>
                    <span className={`status-pill ${periodDataStatus === 'loaded' ? 'ok' : 'pending'}`}><i /> {periodDataStatus === 'loaded' ? 'Historical layer loaded' : periodDataStatus === 'empty' ? 'Historical geometry not yet curated' : 'Historical layer pending'}</span>
                  </div>
                  <LayerControls
                    showModern={showModern}
                    setShowModern={setShowModern}
                    showHistorical={showHistorical}
                    setShowHistorical={setShowHistorical}
                    showCentres={showCentres}
                    setShowCentres={setShowCentres}
                  />
                </div>
              </div>
              <Timeline periods={periods} activeIndex={periodIndex} onChange={(index) => { setPeriodIndex(index); setSelection(null); }} />
            </div>

            <aside className="details-column">
              <DetailsPanel
                period={activePeriod}
                selection={selectedSummary}
                periodDataStatus={periodDataStatus}
                modernDataStatus={modernDataStatus}
              />
              {selection && <ExternalKnowledgePanel selection={selection} />}
              <div className="data-note">
                <div className="note-icon">i</div>
                <div>
                  <strong>About the map</strong>
                  <p>Historical boundaries are only shown when supported by documented geographical evidence. Empty layers are research placeholders, not missing or invented empires.</p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <section className="method-section" id="methodology">
          <div className="eyebrow small">02 / THE METHOD</div>
          <div className="method-grid">
            <div>
              <h2>Reading art through <em>geography.</em></h2>
              <p className="method-lead">Indian Art Story connects historical GIS, visual culture and digital storytelling in one exploratory interface.</p>
            </div>
            <div className="method-cards">
              <article><span>01</span><h3>Spatial history</h3><p>Compare documented historical territories with present-day state boundaries.</p></article>
              <article><span>02</span><h3>Artistic networks</h3><p>Connect artists, traditions, patrons, cultural centres and artworks.</p></article>
              <article><span>03</span><h3>Digital storytelling</h3><p>Interpret artworks through curated narratives, historical context and sources.</p></article>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="sources">
        <div><span className="brand-name">INDIAN ART STORY<span className="brand-dot">.</span></span><p>A digital atlas of Indian art history.</p></div>
        <div className="footer-source">{sourceAttribution || 'Geographical source attribution will appear here after the boundary dataset is downloaded.'}</div>
        <span className="footer-year">DHCI · 2026</span>
      </footer>
    </div>
  );
}
