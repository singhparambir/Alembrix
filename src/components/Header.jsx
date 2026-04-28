import { useEffect, useState } from 'react';
import logo from '../logo.png';

const NAV_ITEMS = [
  { href: '#outcomes', label: 'Outcomes' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#designed-for', label: 'Use cases' },
  { href: '#services-network', label: 'Services' },
  { href: '#works', label: 'Works' },
];

const THEME_KEY = 'alambrix-theme';

function readInitialTheme() {
  if (typeof document === 'undefined') return 'dark';
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit === 'light' || explicit === 'dark') return explicit;
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(readInitialTheme);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <a className="site-header-brand" href="#hero" aria-label="Alambrix — home">
        <img src={logo} alt="Alambrix" />
      </a>

      <nav className={`site-header-nav${open ? ' is-open' : ''}`} aria-label="Primary">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <a href={item.href} onClick={() => setOpen(false)}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="site-header-actions">
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          <svg
            className="theme-toggle-icon theme-toggle-icon--sun"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4.2" fill="currentColor" />
            <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <line x1="12" y1="2.5" x2="12" y2="5.2" />
              <line x1="12" y1="18.8" x2="12" y2="21.5" />
              <line x1="2.5" y1="12" x2="5.2" y2="12" />
              <line x1="18.8" y1="12" x2="21.5" y2="12" />
              <line x1="5.3" y1="5.3" x2="7.2" y2="7.2" />
              <line x1="16.8" y1="16.8" x2="18.7" y2="18.7" />
              <line x1="5.3" y1="18.7" x2="7.2" y2="16.8" />
              <line x1="16.8" y1="7.2" x2="18.7" y2="5.3" />
            </g>
          </svg>
          <svg
            className="theme-toggle-icon theme-toggle-icon--moon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M20 14.4A8.5 8.5 0 1 1 9.6 4a7 7 0 0 0 10.4 10.4Z"
              fill="currentColor"
            />
          </svg>
        </button>

        <a href="#contact" className="site-header-cta">
          <span>Start a pilot</span>
          <span className="arrow" aria-hidden="true" />
        </a>
      </div>

      <button
        type="button"
        className={`site-header-toggle${open ? ' is-open' : ''}`}
        aria-label="Toggle menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
      </button>
    </header>
  );
}
