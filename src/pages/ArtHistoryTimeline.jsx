
import React from 'react';
import './ArtHistoryTimeline.css';

export default function ArtHistoryTimeline() {
  const timelineUrl =
    'https://cdn.knightlab.com/libs/timeline3/latest/embed/index.html?source=v2%3A2PACX-1vTP1Ff_6SZ_G-4di5Tn_v26uALih02KhgD5ctC1inc9zTx4448ceRsNLb6O3RZZsVQ6lFjBhoxDhrS9&font=Default&lang=en&initial_zoom=2&width=100%25&height=650';

  return (
    <section className="art-history-timeline" id="art-history">

      {/* SECTION INTRODUCTION */}
      <div className="timeline-intro">

        <span className="timeline-eyebrow">
          INDIAN ART THROUGH THE AGES
        </span>

        <h2>
          The History of <em>Indian Art.</em>
        </h2>

        <p>
          Journey through the artistic history of the Indian
          subcontinent, from prehistoric visual cultures to
          contemporary artistic practices. Explore the traditions,
          movements, monuments, artistic exchanges and cultural
          developments that shaped the history of Indian art.
        </p>

      </div>

      {/* KNIGHT LAB TIMELINE EMBED */}
      <div className="timeline-frame">

        <iframe
          src={timelineUrl}
          title="The History of Indian Art - Interactive Historical Timeline"
          width="100%"
          height="700"
          frameBorder="0"
          loading="lazy"
          allowFullScreen
        />

      </div>

      {/* TIMELINE CREDIT */}
      <div className="timeline-credit">
        <span>
          An interactive historical exploration of Indian art.
        </span>

        <span>
          Powered by{' '}
          <a
            href="https://timeline.knightlab.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Knight Lab TimelineJS
          </a>
        </span>
      </div>

    </section>
  );
}
