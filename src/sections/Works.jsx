import { useLayoutEffect, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';

import pr1Img from '../assets/pr1.png';
import img1 from '../assets/image.png';
import img2 from '../assets/image copy.png';
import img3 from '../assets/image copy 2.png';

gsap.registerPlugin(Draggable, InertiaPlugin);

const works = [
  {
    title: 'Echo AI',
    client: 'Enterprise BFSI',
    tags: ['AI Agents', 'RAG', 'Automation'],
    description: 'End-to-end intelligent document pipeline that reduced manual review by 85%.',
    image: pr1Img,
  },
  {
    title: 'DocuLens',
    client: 'FinTech Startup',
    tags: ['React Native', 'Real-time', 'Security'],
    description: 'High-frequency trading interface with sub-100ms latency and biometric auth.',
    image: img1,
  },
  {
    title: 'Audit Analyser',
    client: 'RegTech',
    tags: ['Next.js', 'AI', 'SOC 2'],
    description: 'Real-time regulatory compliance tracker with automated alert generation.',
    image: img2,
  },
  {
    title: 'AarthiQ.AI',
    client: 'Series A Startup',
    tags: ['Brand', 'Design System', 'Motion'],
    description: 'Complete visual identity from logo to component library, shipped in 3 weeks.',
    image: img3,
  },
];

export default function Works() {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const trackRef = useRef(null);
  const cardsRef = useRef([]);
  const counterRef = useRef(null);

  // Scroll-triggered entrance
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(titleRef.current, {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 60%',
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Draggable horizontal carousel
  useEffect(() => {
    const track = trackRef.current;
    const cards = cardsRef.current.filter(Boolean);
    if (!track || cards.length === 0) return;

    // Gap is 2vw
    const getGap = () => window.innerWidth * 0.02;
    const getStep = () => cards[0].offsetWidth + getGap();

    // Center the first card: offset = (viewport - card) / 2
    const getInitialOffset = () => {
      const viewWidth = track.parentElement.offsetWidth;
      const cardWidth = cards[0].offsetWidth;
      return (viewWidth - cardWidth) / 2;
    };

    // Set initial position so first card is centered
    const initialX = getInitialOffset();
    gsap.set(track, { x: initialX });

    const updateCounter = () => {
      if (!counterRef.current) return;
      const trackX = gsap.getProperty(track, 'x');
      const step = getStep();
      const offset = initialX - trackX;
      const idx = Math.round(offset / step);
      const clamped = Math.min(cards.length, Math.max(1, idx + 1));
      counterRef.current.textContent = `${String(clamped).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    };

    const getBounds = () => {
      const trackWidth = track.scrollWidth;
      const viewWidth = track.parentElement.offsetWidth;
      const offset = getInitialOffset();
      return { minX: -(trackWidth - viewWidth - offset), maxX: offset };
    };

    const draggable = Draggable.create(track, {
      type: 'x',
      inertia: true,
      bounds: getBounds,
      edgeResistance: 0.75,
      cursor: 'grab',
      activeCursor: 'grabbing',
      onDrag: updateCounter,
      onThrowUpdate: updateCounter,
      snap: {
        x: (value) => {
          const step = getStep();
          const snapped = Math.round((value - initialX) / step) * step + initialX;
          return snapped;
        },
      },
    })[0];

    updateCounter();

    const onResize = () => {
      const newOffset = getInitialOffset();
      gsap.set(track, { x: newOffset });
      draggable.applyBounds(getBounds());
      updateCounter();
    };
    window.addEventListener('resize', onResize);

    return () => {
      draggable.kill();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <section className="works" id="works" ref={sectionRef}>
      <div className="works-header">
        <div>
          <div className="works-eyebrow">
            <span className="works-index">04 — portfolio</span>
          </div>
          <h2 className="works-title" ref={titleRef}>Projects</h2>
        </div>
        <div className="works-counter" ref={counterRef}>01 / {String(works.length).padStart(2, '0')}</div>
      </div>

      <div className="works-viewport">
        <div className="works-track" ref={trackRef}>
          {works.map((w, i) => (
            <div
              className="works-card"
              key={w.title}
              ref={(el) => { cardsRef.current[i] = el; }}
            >
              <div className="works-card-img-wrap">
                <img className="works-card-img" src={w.image} alt={w.title} draggable="false" />
              </div>
              <span className="works-card-num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="works-card-title">{w.title}</h3>
              <span className="works-card-client">{w.client}</span>
              <p className="works-card-desc">{w.description}</p>
              <div className="works-card-tags">
                {w.tags.map((tag) => (
                  <span className="works-card-tag" key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="works-drag-hint">
        <span className="works-drag-line" />
        <span className="works-drag-text">Drag to explore</span>
        <span className="works-drag-line" />
      </div>
    </section>
  );
}
