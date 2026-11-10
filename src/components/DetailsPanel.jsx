export default function DetailsPanel({ period, selection, periodDataStatus, modernDataStatus }) {
  return (
    <div className="details-card">
      <div className="details-card-top">
        <span className="eyebrow small">ATLAS FIELDNOTES</span>
        <span className="fieldnote-index">IAS / 01</span>
      </div>

      {selection ? (
        <>
          <div className="details-kicker">{selection.eyebrow}</div>
          <h3>{selection.title}</h3>
          <div className="details-subtitle">{selection.subtitle}</div>
          <p className="details-copy">{selection.description}</p>
          {selection.type === 'state' && <div className="empty-research"><strong>Regional collection in development</strong><span>Art forms, artists and artworks will be added after source verification.</span></div>}
          {selection.type === 'artwork' && <div className="empty-research"><strong>Artwork details</strong><span>Final records will include creator, date, medium, holding institution, source URL and image rights.</span></div>}
        </>
      ) : (
        <>
          <div className="details-kicker">CURRENTLY EXPLORING</div>
          <h3>{period?.name || 'Historical period'}</h3>
          <div className="details-subtitle">{period?.dates} · Reference snapshot {period?.referenceYear} CE</div>
          <p className="details-copy">{period?.overview}</p>
        </>
      )}

      <div className="details-divider" />
      <div className="detail-metadata">
        <div><span>Modern geography</span><strong>{modernDataStatus === 'loaded' ? 'Loaded' : 'Awaiting boundary file'}</strong></div>
        <div><span>Historical geometry</span><strong>{periodDataStatus === 'loaded' ? 'Available' : periodDataStatus === 'empty' ? 'Not yet curated' : 'Loading / unavailable'}</strong></div>
        <div><span>Evidence policy</span><strong>Source-led reconstruction</strong></div>
      </div>
      <div className="details-bottom">Select a state or historical feature on the map to inspect its record.</div>
    </div>
  );
}
