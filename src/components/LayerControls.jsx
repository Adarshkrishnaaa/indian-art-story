function Toggle({ checked, onChange, label, swatch }) {
  return (
    <label className="layer-toggle">
      <span className="layer-name"><i className={`legend-swatch ${swatch}`} />{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="toggle-ui" aria-hidden="true" />
    </label>
  );
}

export default function LayerControls({ showModern, setShowModern, showHistorical, setShowHistorical, showCentres, setShowCentres }) {
  return (
    <div className="layer-controls" aria-label="Map layers">
      <Toggle checked={showModern} onChange={setShowModern} label="State / UT reference" swatch="modern" />
      <Toggle checked={showHistorical} onChange={setShowHistorical} label="Historical territories" swatch="historical" />
      <Toggle checked={showCentres} onChange={setShowCentres} label="Artistic centres" swatch="centres" />
    </div>
  );
}
