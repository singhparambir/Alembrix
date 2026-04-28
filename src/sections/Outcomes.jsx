import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import TextRotator from '../components/TextRotator.jsx';
import OutcomeCard from '../components/OutcomeCard.jsx';
import outcomes from '../data/outcomes.js';

export default function Outcomes() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.outcomes-eyebrow > *', {
        yPercent: 120,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.06,
        scrollTrigger: { trigger: '.outcomes-head', start: 'top 78%' },
      });

      gsap.from('.outcomes-intro', {
        y: 24,
        autoAlpha: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.outcomes-intro', start: 'top 85%' },
      });

      gsap.from('.outcome-card', {
        y: 80,
        autoAlpha: 0,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '.outcomes-grid', start: 'top 82%' },
      });

      gsap.to('.outcomes-rule', {
        scaleX: 1,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.outcomes-rule', start: 'top 90%' },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="outcomes" id="outcomes" ref={sectionRef}>
      <header className="outcomes-head">
        <div className="outcomes-eyebrow">
          <span className="outcomes-index">01 — outcomes</span>
          <span className="outcomes-kicker">Measurable business outcomes</span>
        </div>

        <TextRotator className="outcomes-title" />

        <p className="outcomes-intro">
          Every engagement ships against a measurable target — agreed before we write a line of
          code, then tracked and reported once live.
        </p>

        <div className="outcomes-rule" />
      </header>

      <div className="outcomes-grid">
        {outcomes.map((outcome, index) => (
          <OutcomeCard key={outcome.id} outcome={outcome} index={index} />
        ))}
      </div>

      <footer className="outcomes-footer">
        <span className="outcomes-foot-label">[ benchmarks ]</span>
        <span className="outcomes-foot-text">
          Aggregate across 40+ production deployments · 2024–2025
        </span>
      </footer>
    </section>
  );
}
