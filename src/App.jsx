
import { useState } from 'react';
import ContemporaryArtistMap from './components/ContemporaryArtistMap.jsx';
import ArtistTimeline from './components/ArtistTimeline.jsx';
import ArtHistoryTimeline from './pages/ArtHistoryTimeline.jsx';

export default function App() {
  const [startYear, setStartYear] = useState(600);
  const [endYear, setEndYear] = useState(2026);

  return (
    <div className="app-shell">
      {/* HEADER */}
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
          <a className="active" href="#explore">Explore artists</a>
          <a href="#methodology">Methodology</a>
          <a href="#sources">Sources</a>
        </nav>
      </header>

      <main id="top">

        {/* HERO SECTION */}
        <section className="intro-section">
          <div className="hero-image-carousel" aria-hidden="true">
            <div className="hero-slide slide-1"></div>
            <div className="hero-slide slide-2"></div>
            <div className="hero-slide slide-3"></div>
            <div className="hero-slide slide-4"></div>
          </div>

          <div className="hero-overlay"></div>

          <div className="intro-content">
            <div className="eyebrow small"></div>

            <h1>
              An atlas of <em>Indian artists</em>
              <br />
              through time and place.
            </h1>

            <p className="intro-copy">
              Explore Indian artists across geographical and historical
              contexts. Move through time, discover artists and trace
              their connections to places, artistic movements and
              cultural histories.
            </p>

            <div className="intro-meta">
              <span>
                <span className="meta-dot"></span>
              </span>
              <span></span>
            </div>
          </div>
        </section>

        {/* HISTORICAL ART TIMELINE - KNIGHT LAB TIMELINEJS */}
        <ArtHistoryTimeline />

        {/* ARTIST EXPLORATION - MAP AND FILTER TIMELINE */}
        <section className="explore-section" id="explore">
          <ContemporaryArtistMap
            startYear={startYear}
            endYear={endYear}
          />

          <ArtistTimeline
            startYear={startYear}
            endYear={endYear}
            onStartYearChange={setStartYear}
            onEndYearChange={setEndYear}
          />
        </section>

        {/* ABOUT THE PROJECT */}
        <section
          className="about-section"
          id="about"
          aria-labelledby="about-title"
        >
          <div className="about-heading">
            <div className="eyebrow small">
              ABOUT THE PROJECT
            </div>

            <h2 id="about-title">
              Mapping Indian artists <em>across time and place.</em>
            </h2>
          </div>

          <div className="about-content">
            <p>
              <strong>Indian Art Story</strong> is a Digital Humanities
              project exploring the geographical and historical
              distribution of Indian artists, including artists of
              the Indian diaspora. Indian Art Story is developed and
              submitted as the final project for the Digital Humanities
              and Cultural Informatics (DHCI) course offered by the
              School of Cultural Texts and Records (SCTR),
              Jadavpur University.
            </p>

            <p>
              Through an interactive map and historical timeline,
              the project connects artists with their birthplaces,
              documented places of artistic activity, practices
              and biographical histories.
            </p>

            <p>
              Artist information is assembled from open knowledge
              resources, museum catalogues, inscriptions, manuscript
              colophons and other institutional references wherever
              available.
            </p>

            <p className="about-note">
              Information may be incomplete, approximate or subject
              to further verification.
            </p>
          </div>
        </section>

        {/* METHODOLOGY */}
        <section className="method-section" id="methodology">
          <div className="eyebrow small">
            THE METHOD
          </div>

          <div className="method-grid">
            <div>
              <h2>
                Understanding art through <em>geography and time.</em>
              </h2>

              <p className="method-lead">
                The project combines spatial visualisation,
                temporal exploration and open knowledge resources
                to make information about Indian artists more accessible.
              </p>
            </div>

            <div className="method-cards">
              <article>
                <span>01</span>
                <h3>Spatial exploration</h3>
                <p>
                  Explore documented birthplaces and locations
                  associated with artistic activity.
                </p>
              </article>

              <article>
                <span>02</span>
                <h3>Historical timeline</h3>
                <p>
                  Explore modern artists by lifespan and historical
                  artists by documented activity dates.
                </p>
              </article>

              <article>
                <span>03</span>
                <h3>Open knowledge</h3>
                <p>
                  Connect artist profiles with Wikipedia, Wikidata,
                  museum catalogues and other references.
                </p>
              </article>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="site-footer">
  <div className="footer-brand">
    <h3>INDIAN ART STORY.</h3>
    <p>A spatiotemporal atlas of Indian artists.</p>
  </div>

  <div className="footer-copyright">
    <p>
      © 2026 Indian Art Story. Project design, website structure,
      original text and compilation © Adarsh Krishna R S.
      All rights reserved.
    </p>
  </div>

  <div className="footer-references">
    <p>
      Artist information and references: Wikidata, Wikipedia,
      museum collections and other documented sources.
    </p>
  </div>
</footer>
    </div>
  );
}
