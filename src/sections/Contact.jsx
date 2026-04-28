import SectionHeader from '../components/SectionHeader.jsx';
import useReveal from '../hooks/useReveal.js';

const EMAIL = 'hello@alambrix.ai';

export default function Contact() {
  useReveal('.contact .reveal');

  return (
    <section className="contact" id="contact">
      <SectionHeader index="05" label="Contact" />
      <div className="contact-inner">
        <h2 className="reveal">
          Have a workflow worth
          <br />
          <em>automating?</em>
          <br />
          Let&apos;s <a href={`mailto:${EMAIL}`}>talk →</a>
        </h2>
        <div className="contact-side reveal delay-1">
          <div className="row">
            <span>Email</span>
            <b>{EMAIL}</b>
          </div>
          <div className="row">
            <span>Response</span>
            <b>&lt; 24h</b>
          </div>
          <div className="row">
            <span>Based</span>
            <b>Remote · GMT+5:30</b>
          </div>
          <div className="row">
            <span>Open for</span>
            <b>Q2 · Q3 &rsquo;26</b>
          </div>
          <a
            href={`mailto:${EMAIL}`}
            className="btn primary"
            style={{ marginTop: 24, width: 'fit-content' }}
          >
            Book a strategy call <span className="arrow" />
          </a>
        </div>
      </div>
    </section>
  );
}
