"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { bag, flyToBag } from "@/components/websites/apparel/bag-store";
import { createSpring, prefersReducedMotion, Reveal, useScrollVelocity } from "@/components/websites/motion";

export type Product = {
  id: string;
  name: string;
  note: string;
  price: number;
  img: string;
  alt: string;
  sizes: string[];
  /** The grey of the photo's studio backdrop, so the frame behind it is the same colour. */
  backdrop: string;
};

/**
 * The product grid. Each photo is unveiled from behind a mask as it scrolls in. Scroll fast and the photos
 * lean inside their frames, then settle back upright; the frames, text and controls never move.
 */
export function DropGrid({ products }: { products: Product[] }) {
  const grid = useRef<HTMLUListElement>(null);
  const lean = useRef<ReturnType<typeof createSpring> | null>(null);

  useEffect(() => {
    const el = grid.current;
    if (!el || prefersReducedMotion()) return;
    const spring = createSpring(
      (value) => {
        el.style.setProperty("--lean", `${value.toFixed(3)}deg`);
      },
      { stiffness: 110, damping: 14 },
    );
    lean.current = spring;
    return () => {
      spring.stop();
      lean.current = null;
      el.style.removeProperty("--lean");
    };
  }, []);

  useScrollVelocity((v) => {
    lean.current?.set(Math.max(-5, Math.min(5, v * 2)));
  });

  return (
    <ul ref={grid} className="sg-grid">
      {products.map((product, i) => (
        <Card key={product.id} product={product} index={i} />
      ))}
    </ul>
  );
}

function Card({ product, index }: { product: Product; index: number }) {
  const [size, setSize] = useState(product.sizes[Math.min(1, product.sizes.length - 1)]);
  const [added, setAdded] = useState(false);
  const tile = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const add = () => {
    const land = () => bag.add({ id: product.id, name: product.name, size, price: product.price, img: product.img });
    if (tile.current) flyToBag(tile.current, product.img, land);
    else land();
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <Reveal as="li" className="sg-card" style={{ "--c": index % 3, "--backdrop": product.backdrop } as CSSProperties}>
      <div ref={tile} className="sg-tile">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.img} alt={product.alt} width={1000} height={1000} loading="lazy" decoding="async" draggable={false} />
      </div>
      <div className="sg-card-top">
        <h3>{product.name}</h3>
        <p className="sg-price">RM {product.price}</p>
      </div>
      <p className="sg-card-note">{product.note}</p>
      <div className="sg-card-buy">
        <fieldset className="sg-sizes">
          <legend className="sx-sr">Size for {product.name}</legend>
          {product.sizes.map((option) => (
            <label key={option} className="sg-size">
              <input type="radio" className="sx-sr" name={`size-${product.id}`} value={option} checked={size === option} onChange={() => setSize(option)} />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" className="sg-add" onClick={add} data-added={added || undefined}>
          <span className="sg-add-a">Add to bag</span>
          <span className="sg-add-b" aria-hidden={!added}>
            In the bag
          </span>
        </button>
      </div>
    </Reveal>
  );
}
