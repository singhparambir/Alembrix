function splitChars(text) {
  return Array.from(text).map((char, i) => (
    <span className="char-wrap" key={`${char}-${i}`} aria-hidden="true">
      <span className="char">{char === ' ' ? '\u00A0' : char}</span>
    </span>
  ));
}

export default function SplitHeading({ lines, className = '' }) {
  return (
    <h1 className={`split-heading ${className}`.trim()}>
      {lines.map((line, idx) => (
        <span className="split-line" key={idx}>
          <span className="sr-only">{line}</span>
          {splitChars(line)}
        </span>
      ))}
    </h1>
  );
}
