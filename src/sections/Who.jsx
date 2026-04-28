import SectionHeader from '../components/SectionHeader.jsx';
import RevealTitle from '../components/RevealTitle.jsx';
import useReveal from '../hooks/useReveal.js';
import audiences from '../data/audiences.js';

export default function Who() {
  useReveal('.who .reveal');

  return (
    <section className="who" id="who">
      <SectionHeader index="04" label="Who it's for" />
      <RevealTitle words={['Teams that', 'want <em>leverage,</em>', 'not tooling.']} />

      <div className="who-list">
        {audiences.map((a, i) => (
          <div key={a.id} className={`who-row reveal${i ? ` delay-${i}` : ''}`}>
            <span className="n">{a.id}</span>
            <h5 dangerouslySetInnerHTML={{ __html: a.title }} />
            <p>{a.body}</p>
            <span className="plus" />
          </div>
        ))}
      </div>
    </section>
  );
}
