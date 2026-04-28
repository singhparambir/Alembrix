import logo from '../logo.png';
import { navLinks } from '../data/nav.js';
import useScrollProgress from '../hooks/useScrollProgress.js';

export default function Navbar() {
  const { scrolled } = useScrollProgress();

  return (
    <nav className={`top${scrolled ? ' scrolled' : ''}`}>
      <a href="#hero" className="brand" aria-label="Alambrix — home">
        <img src={logo} alt="Alambrix" />
      </a>
      <ul>
        {navLinks.map((link) => (
          <li key={link.href}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
      </ul>
      <div className="cta">
        <span style={{ color: 'var(--bone-dim)' }}>available — Q2</span>
        <a href="#contact" className="pill">
          Book a call
        </a>
      </div>
    </nav>
  );
}
