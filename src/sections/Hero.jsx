import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitHeading from '../components/SplitHeading.jsx';
import ParticleIris from '../components/ParticleIris.jsx';

export default function Hero() {
  const sectionRef = useRef(null);
  const [intensity, setIntensity] = useState(1);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });

      intro
        .from('.hero-eyebrow', { y: 20, autoAlpha: 0, duration: 1.1 })
        .from(
          '.hero-title .char',
          {
            yPercent: 120,
            rotate: 4,
            duration: 1.2,
            stagger: { amount: 0.6, from: 'start' },
          },
          '-=0.7',
        )
        .from('.hero-tagline', { y: 16, autoAlpha: 0, duration: 1 }, '-=0.9')
        .from('.hero-cta > *', { y: 14, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, '-=0.7')
        .from('.hero-meta-item', { autoAlpha: 0, y: 8, stagger: 0.08, duration: 0.6 }, '-=0.6')
        .from('.hero-hint', { autoAlpha: 0, y: 10, duration: 0.8 }, '-=0.4');

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          gsap.set('.hero-inner', { y: -p * 140, autoAlpha: 1 - p * 1.1 });
          gsap.set('.iris-canvas', { scale: 1 + p * 0.18, autoAlpha: 1 - p * 0.9 });
          setIntensity(1 + p * 3.2);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="hero" id="hero" ref={sectionRef}>
      <div className="hero-iris">
        <ParticleIris intensity={intensity} />
      </div>

      <div className="hero-inner">
        <span className="hero-eyebrow">
          <span className="dot" />
          <span className="line" />
          APPLIED INTELLIGENCE · EST. 2025
        </span>

        <SplitHeading
          className="hero-title"
          lines={[
            'AI That Works Inside',
            'Your Tools And Delivers',
            'Real Outcome.',
          ]}
        />

        <p className="hero-tagline">
          Automate workflows. Reduce manual effort. Improve decision accuracy —{' '}
          <strong>without changing how your team works.</strong>
        </p>

        <div className="hero-cta">
          <a href="#outcomes" className="btn btn-primary">
            See the outcomes <span className="arrow" />
          </a>
          <a href="#outcomes" className="btn btn-ghost">
            How it works
          </a>
        </div>

        <div className="hero-meta">
          <span className="hero-meta-item">01 / operations</span>
          <span className="hero-meta-item">02 / intelligence</span>
          <span className="hero-meta-item">03 / delivery</span>
        </div>
      </div>

      <div className="hero-hint">
        <span>scroll</span>
        <span className="bar" />
      </div>
    </section>
  );
}
