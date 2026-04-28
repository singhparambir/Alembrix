import logo from '../logo.png';

const PRODUCT_LINKS = [
  { label: 'Outcomes',     href: '#outcomes' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Designed for', href: '#designed-for' },
  { label: 'Integrations', href: '#integrations' },
  { label: 'Services',     href: '#services-network' },
  { label: 'Works',        href: '#works' },
];

const CONNECT_LINKS = [
  { label: 'LinkedIn', href: '#' },
  { label: 'X',        href: '#' },
  { label: 'GitHub',   href: '#' },
  { label: 'Discord',  href: '#' },
  { label: 'Email',    href: 'mailto:hello@alambrix.ai' },
];

export default function SiteFooter() {
  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <footer className="ft" id="contact">
      <div className="ft-inner">
        <div className="ft-newsletter">
          <div className="ft-heading-block">
            <h2 className="ft-heading">Keep in the loop with</h2>
            <img src={logo} alt="Alambrix" className="ft-heading-logo" />
          </div>
          <form className="ft-form" onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Email Address"
              className="ft-input"
              aria-label="Email address"
            />
            <button type="submit" className="ft-submit" aria-label="Subscribe">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4 12h15m0 0l-6-6m6 6l-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
        </div>

        <nav className="ft-links" aria-label="Footer navigation">
          <div className="ft-col">
            <h3 className="ft-col-title">alambrix</h3>
            <ul>
              {PRODUCT_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="ft-col">
            <h3 className="ft-col-title">Connect</h3>
            <ul>
              {CONNECT_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className="ft-bottom">
        <span className="ft-bottom-brand">Alambrix — Applied Intelligence</span>
        <span className="ft-bottom-meta">© 2026 · All systems nominal</span>
      </div>
    </footer>
  );
}
