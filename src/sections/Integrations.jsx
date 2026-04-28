import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BrainCanvas from '../components/BrainCanvas.jsx';

gsap.registerPlugin(ScrollTrigger);

/* ── Compact brand marks (inline SVGs) ───────────────────── */
function SlackIcon() {
  return (
    <svg className="integ-ic" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="10" y="1" width="4" height="4" rx="2" fill="#36C5F0" />
      <rect x="10" y="19" width="4" height="4" rx="2" fill="#2EB67D" />
      <rect x="1" y="10" width="4" height="4" rx="2" fill="#ECB22E" />
      <rect x="19" y="10" width="4" height="4" rx="2" fill="#E01E5A" />
      <rect x="7" y="7" width="10" height="10" rx="2" fill="rgba(255,255,255,0.12)" />
    </svg>
  );
}

function TeamsIcon() {
  return (
    <svg className="integ-ic" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#4b53bc" />
      <text
        x="12"
        y="17"
        textAnchor="middle"
        fill="#fff"
        fontSize="14"
        fontWeight="700"
        fontFamily="Helvetica, Arial, sans-serif"
      >
        T
      </text>
    </svg>
  );
}

function AsanaIcon() {
  return (
    <svg className="integ-ic" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="6" r="3.8" fill="#f06a6a" />
      <circle cx="6.2" cy="16.5" r="3.8" fill="#f06a6a" />
      <circle cx="17.8" cy="16.5" r="3.8" fill="#f06a6a" />
    </svg>
  );
}

function MeetIcon() {
  return (
    <svg className="integ-ic" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="7" width="13" height="10" rx="2" fill="#00ac47" />
      <path d="M15 10.5l7-3.2v9.4l-7-3.2z" fill="#00832d" />
      <rect x="2" y="7" width="13" height="10" rx="2" fill="none" stroke="#fff" strokeWidth="0.4" opacity="0.35" />
      <path d="M5 10.8l4.2 1.7-4.2 1.7z" fill="#fff" />
    </svg>
  );
}

function ZoomIcon() {
  return (
    <svg className="integ-ic" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="5" fill="#2d8cff" />
      <path d="M4.5 9h9a1.2 1.2 0 011.2 1.2v3.6a1.2 1.2 0 01-1.2 1.2h-9a1.2 1.2 0 01-1.2-1.2v-3.6A1.2 1.2 0 014.5 9z" fill="#fff" />
      <path d="M15.3 10.5l4.5-2v7l-4.5-2z" fill="#fff" />
    </svg>
  );
}

function GmailIcon() {
  return (
    <svg className="integ-ic" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 7v11h3V10.4L12 14l6-3.6V18h3V7l-9 5.2z" fill="#ea4335" />
      <path d="M3 7l9 5.2L21 7l-2-1.2-7 4.1L5 5.8z" fill="#fbbc04" />
      <path d="M3 7l2-1.2 7 4.1V14L3 8.7z" fill="#4285f4" opacity="0.75" />
    </svg>
  );
}

/* ── Integration anchors in stage coordinates (0–100 both axes) ── */
const TOOLS = [
  { id: 'meet',   name: 'Google Meet',    Icon: MeetIcon,   x: 21, y: 28 },
  { id: 'zoom',   name: 'Zoom',           Icon: ZoomIcon,   x: 10, y: 55 },
  { id: 'gmail',  name: 'Gmail',          Icon: GmailIcon,  x: 24, y: 78 },
  { id: 'slack',  name: 'Slack',          Icon: SlackIcon,  x: 80, y: 24 },
  { id: 'teams',  name: 'Microsoft Teams', Icon: TeamsIcon, x: 88, y: 52 },
  { id: 'asana',  name: 'Asana',          Icon: AsanaIcon,  x: 80, y: 78 },
];

const HUB = { x: 50, y: 50 };
const HUB_R = 7; // hub radius in viewBox units (used to clip line endpoints)

const CAPTION_LINE_1 = 'Alambrix adapts to your workflow,';
const CAPTION_LINE_2 = 'not the other way around.';

export default function Integrations() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.integ-eyebrow', {
        y: 20, opacity: 0, duration: 0.6, ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.integ-title .integ-word', {
        yPercent: 110,
        duration: 1.9,
        ease: 'power2.out',
        stagger: 0.32,
        delay: 0.2,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.integ-caption-word', {
        y: 30,
        opacity: 0,
        filter: 'blur(6px)',
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.05,
        scrollTrigger: {
          trigger: '.integ-caption',
          start: 'top 88%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.integ-hub', {
        scale: 0,
        opacity: 0,
        duration: 0.9,
        ease: 'back.out(1.8)',
        delay: 0.3,
        transformOrigin: '50% 50%',
        scrollTrigger: {
          trigger: '.integ-stage',
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });

      const paths = sectionRef.current.querySelectorAll('.integ-line');
      paths.forEach((path, i) => {
        const len = path.getTotalLength ? path.getTotalLength() : 200;
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.7,
          delay: 0.5 + i * 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.integ-stage',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        });
      });

      gsap.from('.integ-pill', {
        opacity: 0,
        scale: 0.7,
        y: 20,
        filter: 'blur(6px)',
        duration: 0.7,
        ease: 'back.out(1.6)',
        stagger: 0.08,
        delay: 0.6,
        scrollTrigger: {
          trigger: '.integ-stage',
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.integ-triangle', {
        opacity: 0,
        duration: 1.4,
        ease: 'power2.out',
        delay: 0.2,
        scrollTrigger: {
          trigger: '.integ-stage',
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const lines = TOOLS.map((t) => {
    const dx = t.x - HUB.x;
    const dy = t.y - HUB.y;
    const d = Math.hypot(dx, dy);
    const nx = dx / d;
    const ny = dy / d;
    const x1 = HUB.x + nx * HUB_R;
    const y1 = HUB.y + ny * HUB_R;
    const x2 = t.x - nx * 2.5;
    const y2 = t.y - ny * 2.5;
    return { id: t.id, d: `M ${x1} ${y1} L ${x2} ${y2}` };
  });

  const renderCaptionLine = (line, prefix) =>
    line.split(' ').map((word, i, arr) => (
      <span key={`${prefix}-${i}`} className="integ-caption-word">
        {word}
        {i < arr.length - 1 ? ' ' : ''}
      </span>
    ));

  return (
    <section className="integ" id="integrations" ref={sectionRef}>
      <p className="integ-eyebrow">
        <span className="integ-sparkle">✦</span> Zero friction, maximum flexibility.
      </p>
      <h2 className="integ-title">
        {['Works', 'where'].map((w) => (
          <span className="integ-word-mask" key={w}>
            <span className="integ-word">{w}</span>
          </span>
        ))}
        <strong className="integ-accent">
          {['you', 'want'].map((w) => (
            <span className="integ-word-mask" key={w}>
              <span className="integ-word">{w}</span>
            </span>
          ))}
        </strong>
      </h2>

      <div className="integ-stage">
        <svg
          className="integ-triangle"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon
            points="50,8 12,90 88,90"
            fill="none"
            stroke="rgba(255, 90, 70, 0.55)"
            strokeWidth="0.25"
            strokeLinejoin="round"
          />
          <polygon
            points="50,14 18,88 82,88"
            fill="none"
            stroke="rgba(255, 120, 90, 0.22)"
            strokeWidth="0.2"
            strokeLinejoin="round"
          />
        </svg>

        <svg
          className="integ-lines"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {lines.map((l, idx) => {
            const pathId = `integ-line-${l.id}`;
            return (
              <g key={l.id}>
                <path id={pathId} d={l.d} className="integ-line-glow" />
                <path d={l.d} className="integ-line" />
                <circle
                  cx={parseFloat(l.d.split(' ')[4])}
                  cy={parseFloat(l.d.split(' ')[5])}
                  r="0.5"
                  className="integ-line-dot"
                />
                <circle r="0.55" className="integ-particle">
                  <animateMotion
                    dur="2.4s"
                    repeatCount="indefinite"
                    begin={`${(idx * 0.2).toFixed(2)}s`}
                  >
                    <mpath href={`#${pathId}`} />
                  </animateMotion>
                </circle>
                <circle r="0.45" className="integ-particle integ-particle--back">
                  <animateMotion
                    dur="2.4s"
                    repeatCount="indefinite"
                    begin={`${(idx * 0.2 + 1.2).toFixed(2)}s`}
                    keyPoints="1;0"
                    keyTimes="0;1"
                    calcMode="linear"
                  >
                    <mpath href={`#${pathId}`} />
                  </animateMotion>
                </circle>
              </g>
            );
          })}
        </svg>

        <div className="integ-hub">
          <div className="integ-hub-glow" />
          <BrainCanvas />
        </div>

        {TOOLS.map((t) => (
          <div
            key={t.id}
            className={`integ-pill integ-pill--${t.id}`}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
          >
            <t.Icon />
            <span className="integ-pill-label">{t.name}</span>
          </div>
        ))}
      </div>

      <p className="integ-caption">
        <span className="integ-caption-line">
          {renderCaptionLine(CAPTION_LINE_1, 'a')}
        </span>
        <span className="integ-caption-line">
          {renderCaptionLine(CAPTION_LINE_2, 'b')}
        </span>
      </p>
    </section>
  );
}
