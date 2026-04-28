import { Fragment } from 'react';

export default function Marquee({ items, reverse = false }) {
  const loop = [...items, ...items];
  return (
    <div className={`marquee${reverse ? ' rev' : ''}`} aria-hidden="true">
      <div className="track">
        {loop.map((item, i) => (
          <Fragment key={`${item.text}-${i}`}>
            <span
              className={item.plain ? 'pl' : undefined}
              dangerouslySetInnerHTML={{ __html: item.text }}
            />
            <span className="star" />
          </Fragment>
        ))}
      </div>
    </div>
  );
}
