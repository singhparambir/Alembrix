import useScrollCounter from '../hooks/useScrollCounter.js';

function CounterValue({ outcome }) {
  if (outcome.target === null) {
    return (
      <div className="outcome-card-value">
        <span className="outcome-card-prefix">{outcome.prefix}</span>
        <span className="outcome-card-unit">{outcome.unit}</span>
      </div>
    );
  }

  const [ref, value] = useScrollCounter(outcome.target);

  return (
    <div className="outcome-card-value" ref={ref}>
      {outcome.prefix && <span className="outcome-card-prefix">{outcome.prefix}</span>}
      <span className="outcome-card-number">{Math.round(value)}</span>
      <span className="outcome-card-unit">{outcome.unit}</span>
    </div>
  );
}

export default function OutcomeCard({ outcome, index }) {
  const padIndex = String(index + 1).padStart(2, '0');

  return (
    <article className="outcome-card">
      <header className="outcome-card-head">
        <span className="outcome-card-index">{padIndex}</span>
        <span className="outcome-card-tag">{outcome.tag}</span>
      </header>

      <CounterValue outcome={outcome} />

      <h3 className="outcome-card-headline">{outcome.headline}</h3>
      <p className="outcome-card-desc">{outcome.desc}</p>

      <span className="outcome-card-line" aria-hidden="true" />
    </article>
  );
}
