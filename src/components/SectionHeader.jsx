export default function SectionHeader({ index, label, reveal = true }) {
  return (
    <div className={`sec-h${reveal ? ' reveal' : ''}`}>
      <span className="n">/ {index}</span>
      <span className="label">{label}</span>
      <span className="line" />
    </div>
  );
}
