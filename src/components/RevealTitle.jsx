import { useEffect, useRef, useState } from 'react';

export default function RevealTitle({ words, as: Tag = 'h2', className = 'sec-title reveal' }) {
  const ref = useRef(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const startsIn = el.classList.contains('in');
    if (startsIn) {
      const t = setTimeout(() => setDone(true), 1200);
      return () => clearTimeout(t);
    }
    return undefined;
  }, []);

  const finalClass = done ? `${className} done` : className;

  return (
    <Tag ref={ref} className={finalClass}>
      {words.map((word, i) => (
        <span className="w" key={`${word}-${i}`}>
          <i dangerouslySetInnerHTML={{ __html: word }} />
        </span>
      )).reduce((acc, el, i) => (i === 0 ? [el] : [...acc, ' ', el]), [])}
    </Tag>
  );
}
