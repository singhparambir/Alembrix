import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function LetsWorkTogether() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tool = sectionRef.current.querySelector('.lwt-tool');
      const words = sectionRef.current.querySelectorAll('.lwt-word');
      const trail = sectionRef.current.querySelector('.lwt-trail');
      const halo = sectionRef.current.querySelector('.lwt-halo');
      const accent = sectionRef.current.querySelector('.lwt-word--accent');

      // Compute starting X so the icon begins just off the LEFT edge of the
      // viewport, regardless of where its CSS-rest position lands.
      gsap.set(tool, { x: 0, rotation: 0, scale: 1, transformOrigin: '50% 50%' });
      const restRect = tool.getBoundingClientRect();
      const startX = -(restRect.left + restRect.width + 20);
      gsap.set(tool, { x: startX, scale: 0.95 });
      gsap.set(halo, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.55 });
      gsap.set(trail, { yPercent: -50 });

      let roamTween = null;
      const startRoaming = () => {
        if (roamTween) return;
        roamTween = gsap.to(tool, {
          rotation: '+=360',
          duration: 6,
          ease: 'none',
          repeat: -1,
        });
      };
      const stopRoaming = () => {
        if (roamTween) {
          roamTween.kill();
          roamTween = null;
        }
      };

      let floatTweens = [];
      const startFloat = () => {
        if (floatTweens.length) return;
        words.forEach((w, i) => {
          floatTweens.push(
            gsap.to(w, {
              y: i % 2 === 0 ? -8 : -12,
              duration: 2.4 + i * 0.35,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
              delay: i * 0.2,
            })
          );
        });
      };
      const stopFloat = () => {
        floatTweens.forEach((t) => t.kill());
        floatTweens = [];
      };

      let haloPulse = null;
      const startHaloPulse = () => {
        if (haloPulse) return;
        haloPulse = gsap.to(halo, {
          scale: 1.1,
          duration: 2.6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      };
      const stopHaloPulse = () => {
        if (haloPulse) {
          haloPulse.kill();
          haloPulse = null;
        }
      };

      let bounceTween = null;
      const startBounce = () => {
        if (bounceTween) return;
        bounceTween = gsap.timeline({ repeat: -1, repeatDelay: 0.18 });
        bounceTween
          .to(tool, { y: -32, duration: 0.55, ease: 'power2.out' })
          .to(tool, { y: 0, duration: 0.45, ease: 'power2.in' });
      };
      const stopBounce = () => {
        if (bounceTween) {
          bounceTween.kill();
          bounceTween = null;
          gsap.set(tool, { y: 0 });
        }
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
          onLeaveBack: () => {
            stopRoaming();
            stopFloat();
            stopHaloPulse();
            stopBounce();
          },
        },
        onComplete: () => {
          startRoaming();
          startFloat();
          startHaloPulse();
          startBounce();
        },
      });

      // Icon rolls from off-screen LEFT corner of the viewport across to its
      // rest spot at the end of "together" — multi-rotation gives wheel feel.
      tl.to(
        tool,
        {
          x: 0,
          rotation: 1440,
          scale: 1,
          duration: 3.0,
          ease: 'expo.out',
        },
        0
      );

      tl.from(
        words,
        {
          x: -100,
          y: (i) => (i % 2 === 0 ? 14 : -14),
          opacity: 0,
          filter: 'blur(10px)',
          duration: 1.4,
          ease: 'sine.out',
          stagger: 0.2,
        },
        0.6
      );

      if (trail) {
        tl.fromTo(
          trail,
          { scaleX: 0, yPercent: -50, opacity: 0, transformOrigin: 'right center' },
          { scaleX: 1, yPercent: -50, opacity: 1, duration: 1.4, ease: 'power3.out' },
          1.0
        );
      }

      if (accent) {
        tl.fromTo(
          accent,
          { textShadow: '0 0 0 rgba(232, 223, 199, 0)' },
          {
            textShadow: '0 0 36px rgba(232, 223, 199, 0.6)',
            duration: 1.2,
            ease: 'power2.out',
          },
          1.8
        );
      }

      if (halo) {
        tl.to(
          halo,
          { opacity: 1, scale: 1, duration: 1.1, ease: 'power3.out' },
          2.2
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="lwt" id="lets-work-together" ref={sectionRef}>
      <div className="lwt-inner">
        <h2 className="lwt-title" aria-label="Let's work together.">
          <span className="lwt-word">Let&rsquo;s</span>
          <span className="lwt-word">work</span>
          <span className="lwt-together-wrap">
            <span className="lwt-word lwt-word--accent">together.</span>
            <span className="lwt-tool-group">
              <span className="lwt-trail" aria-hidden="true" />
              <span className="lwt-halo" aria-hidden="true" />
              <svg
                className="lwt-tool"
                viewBox="-32 -32 64 64"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="lwt-asterisk-grad" cx="0.5" cy="0.5" r="0.6">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="55%" stopColor="#ece9e0" />
                    <stop offset="100%" stopColor="#bdb6a4" />
                  </radialGradient>
                </defs>
                {[0, 45, 90, 135].map((angle) => (
                  <rect
                    key={angle}
                    x="-4.2"
                    y="-28"
                    width="8.4"
                    height="56"
                    rx="4.2"
                    transform={`rotate(${angle})`}
                    fill="url(#lwt-asterisk-grad)"
                  />
                ))}
              </svg>
            </span>
          </span>
        </h2>
      </div>
    </section>
  );
}
