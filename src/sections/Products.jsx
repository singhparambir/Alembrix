import { useRef } from 'react';
import products from '../data/products.js';
import usePinProgress from '../hooks/usePinProgress.js';

function ProductSlide({ product, index, total, localOffset }) {
  return (
    <article className="hslide">
      <div className="idx">
        {product.index} / {String(total).padStart(3, '0')}
      </div>
      <div>
        <span className="kicker">{product.kicker}</span>
        <h2 dangerouslySetInnerHTML={{ __html: product.title }} />
        <p>{product.body}</p>
        <div className="tags">
          {product.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
      <div className="visual">
        <div className="frame">
          <div className="glow" />
          <img
            src={product.image}
            alt=""
            style={{ transform: `scale(1.1) translateX(${localOffset * -18}px)` }}
          />
          <span className="nums">{product.label}</span>
        </div>
      </div>
    </article>
  );
}

export default function Products() {
  const pinRef = useRef(null);
  const progress = usePinProgress(pinRef);
  const total = products.length;
  const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 900 : true;

  const idx = Math.min(total - 1, Math.floor(progress * total - 0.0001));
  const trackTransform = isDesktop ? `translateX(${-progress * (total - 1) * 100}vw)` : undefined;

  return (
    <section className="products" id="products">
      <div className="products-pin" ref={pinRef}>
        <div className="products-sticky">
          <div className="products-head">
            <div>
              <span className="label">/ 03 · Products</span>
              <h3>
                Five surfaces. <em>One intelligence layer.</em>
              </h3>
            </div>
            <div className="products-count">
              <span className="now">{String(Math.max(0, idx) + 1).padStart(2, '0')}</span> / 0
              {total}
            </div>
          </div>

          <div className="htrack" style={{ transform: trackTransform }}>
            {products.map((product, i) => (
              <ProductSlide
                key={product.index}
                product={product}
                index={i}
                total={total}
                localOffset={progress * total - i}
              />
            ))}
          </div>

          <div className="prog-dots">
            {products.map((_, i) => {
              const cellStart = i / total;
              const cellEnd = (i + 1) / total;
              const c = Math.min(1, Math.max(0, (progress - cellStart) / (cellEnd - cellStart)));
              return (
                <b key={i}>
                  <i style={{ transform: `scaleX(${c})` }} />
                </b>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
