
import { useEffect, useState } from 'react';

export default function Timeline({ periods, activeIndex, onChange }) {
  const [sliderValue, setSliderValue] = useState(activeIndex ?? 0);

  useEffect(() => {
    setSliderValue(activeIndex ?? 0);
  }, [activeIndex]);

  if (!periods?.length) return null;

  const active = periods[activeIndex];

  const commitPeriod = () => {
    const selectedIndex = Math.max(
      0,
      Math.min(periods.length - 1, Math.round(sliderValue))
    );

    setSliderValue(selectedIndex);
    onChange(selectedIndex);
  };

  return (
    <section className="timeline-card" aria-label="Historical period selector">

      <div className="timeline-heading">
        <div>
          <div className="eyebrow small">02 / TRAVEL THROUGH TIME</div>
          <h3>Choose a historical period</h3>
        </div>

        <div className="timeline-active-date">
          <strong>{active?.dates}</strong>
          <span>Map reference: {active?.referenceYear} CE</span>
        </div>
      </div>

      <div className="timeline-track-wrap">

        <input
          aria-label="Select historical period"
          className="timeline-range"
          type="range"
          min="0"
          max={periods.length - 1}
          step="0.01"
          value={sliderValue}
          onChange={(event) =>
            setSliderValue(Number(event.target.value))
          }
          onPointerUp={commitPeriod}
          onKeyUp={commitPeriod}
          onBlur={commitPeriod}
          style={{
            '--range-progress': `${
              (sliderValue / Math.max(periods.length - 1, 1)) * 100
            }%`
          }}
        />

        <div
          className="period-stops"
          style={{
            gridTemplateColumns: `repeat(${periods.length}, minmax(0, 1fr))`
          }}
        >
          {periods.map((period, index) => (
            <button
              className={`period-stop ${
                activeIndex === index ? 'selected' : ''
              }`}
              key={period.id}
              type="button"
              onClick={() => {
                setSliderValue(index);
                onChange(index);
              }}
              aria-pressed={activeIndex === index}
            >
              <span className="stop-dot" />
              <span className="stop-name">{period.name}</span>
              <span className="stop-date">{period.startYear}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="timeline-description">
        {active?.overview}
      </p>

    </section>
  );
}
