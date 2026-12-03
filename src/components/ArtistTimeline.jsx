export default function ArtistTimeline({
  startYear,
  endYear,
  onStartYearChange,
  onEndYearChange
}) {
  const periods = [
    { name: 'Early Medieval', start: 600, end: 1200 },
    { name: 'Late Medieval', start: 1200, end: 1526 },
    { name: 'Early Modern', start: 1526, end: 1757 },
    { name: 'Colonial Period', start: 1757, end: 1947 },
    { name: 'Post-Independence', start: 1947, end: 2026 }
  ];

  return (
    <section className="artist-timeline-section">
      <div className="timeline-topline">
        <span className="eyebrow small">EXPLORE ARTISTS THROUGH TIME</span>
        <span className="timeline-index">IAS / 02</span>
      </div>

      <div className="timeline-heading">
        <div>
          <h2>A journey through <em>time.</em></h2>
          <p>Explore artists through their documented lifespans or periods of artistic activity.</p>
        </div>
        <div className="timeline-date-display">
          <span>SELECTED PERIOD</span>
          <strong>{startYear}–{endYear}</strong>
          <small>CE</small>
        </div>
      </div>

      <div className="timeline-slider-area">
        <div className="timeline-slider-row">
          <label htmlFor="start-year">
            <span>From</span>
            <strong>{startYear}</strong>
          </label>
          <input
            id="start-year"
            className="artist-range"
            type="range"
            min="600"
            max="2026"
            step="1"
            value={startYear}
            onChange={(event) => onStartYearChange(
              Math.min(Number(event.target.value), endYear)
            )}
          />
        </div>

        <div className="timeline-slider-row">
          <label htmlFor="end-year">
            <span>To</span>
            <strong>{endYear}</strong>
          </label>
          <input
            id="end-year"
            className="artist-range"
            type="range"
            min="600"
            max="2026"
            step="1"
            value={endYear}
            onChange={(event) => onEndYearChange(
              Math.max(Number(event.target.value), startYear)
            )}
          />
        </div>
      </div>

      <div className="timeline-period-heading">
        <span>OR EXPLORE BY HISTORICAL PERIOD</span>
      </div>

      <div className="timeline-periods">
        {periods.map((period) => {
          const active = startYear === period.start && endYear === period.end;
          return (
            <button
              key={period.name}
              type="button"
              className={`timeline-period-card ${active ? 'active' : ''}`}
              onClick={() => {
                onStartYearChange(period.start);
                onEndYearChange(period.end);
              }}
            >
              <span className="period-dot"></span>
              <span className="period-name">{period.name}</span>
              <span className="period-years">{period.start} — {period.end}</span>
            </button>
          );
        })}
      </div>

      <div className="timeline-bottom-note">
        <span><i></i> ARTIST DATE FILTER</span>
        <p>
          Modern artists are filtered by known lifespan dates. Historical artists
          are filtered by documented or estimated periods of artistic activity.
          Unknown dates are not treated as confirmed.
        </p>
      </div>
    </section>
  );
}
