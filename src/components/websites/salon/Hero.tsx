"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { Roll } from "@/components/websites/parts";
import { BookShade } from "./BookShade";
import { IMG, SHADES, shadeOf } from "./data";
import { useSalon } from "./Salon";
import { ShadeCard } from "./ShadeCard";
import { Swap } from "./Swap";
import { createWaves } from "./waves";

const visits = SHADES.map((shade) => shade.visit);
const glosses = SHADES.map((shade) => shade.gloss);
const upkeeps = SHADES.map((shade) => shade.upkeep);

/** The model inside the masthead, the shade card, and what the chosen shade means for the appointment. */
export function Hero() {
  const { shade, layers, said, choose, settle } = useSalon();
  const index = SHADES.indexOf(shade);
  const stage = useRef<HTMLDivElement>(null);
  const waves = useRef<ReturnType<typeof createWaves> | null>(null);
  const chosen = useRef(false);

  useLayoutEffect(() => {
    if (!stage.current) return;
    const engine = createWaves(stage.current, settle);
    waves.current = engine;
    return () => engine.stop();
  }, [settle]);

  useLayoutEffect(() => {
    waves.current?.show(layers);
  }, [layers]);

  useEffect(() => {
    if (said) chosen.current = true;
  }, [said]);

  // She arrives with natural black hair. Once all five photographs are in, the first wave of colour runs by itself,
  // to show what the card does. Not if the visitor got there first.
  useEffect(() => {
    let here = true;
    const photos = SHADES.map((item) => {
      const image = new Image();
      image.src = `${IMG}/shade-${item.id}.webp`;
      return image.decode().catch(() => undefined);
    });
    const beat = new Promise((resolve) => setTimeout(resolve, 1100));
    void Promise.all([beat, ...photos]).then(() => {
      if (here && !chosen.current) choose("tembaga", true);
    });
    return () => {
      here = false;
    };
  }, [choose]);

  return (
    <section id="card" className="hl-hero" aria-label="Shade card">
      <div className="hl-set">
        <div ref={stage} className="hl-stage">
          <h1 className="hl-mast">
            <span className="sx-sr">Helai, a hair colour studio in Bangsar, Kuala Lumpur</span>
            <span className="hl-word" data-word="" aria-hidden="true" style={{ backgroundColor: shadeOf(layers[0].shade).hair }}>
              Hel
              {/* On a wide screen the word opens here and she stands in the gap. */}
              <i />
              ai
            </span>
          </h1>
          <div className="hl-model" data-model="" data-waving={layers.length > 1 || undefined} role="img" aria-label={`A woman with long loose waves in ${shade.alt}`}>
            {layers.map((layer) => (
              <div key={layer.key} className="hl-layer" data-key={layer.key}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${IMG}/shade-${layer.shade}.webp`} alt="" width={1024} height={1536} draggable={false} fetchPriority={layer.key === 0 ? "high" : undefined} />
              </div>
            ))}
          </div>
        </div>

        <div className="hl-about">
          <h2 className="hl-name">
            <span className="sx-sr">{shade.name}</span>
            <span className="hl-reel" aria-hidden="true" style={{ "--sel": index } as CSSProperties}>
              {SHADES.map((item) => (
                <span key={item.id}>{item.name}</span>
              ))}
            </span>
          </h2>
          <p className="hl-gloss">
            <Swap lines={glosses} on={index} />
          </p>
        </div>

        <p className="hl-visit">
          <Swap lines={visits} on={index} />
        </p>

        <dl className="hl-figures">
          <div>
            <dt>In the chair</dt>
            <dd>
              <Roll value={shade.chair} />
            </dd>
          </div>
          <div>
            <dt>From</dt>
            <dd>
              RM <Roll value={String(shade.from)} />
            </dd>
          </div>
          <div>
            <dt>Lasts</dt>
            <dd>
              <Roll value={String(shade.weeks)} /> weeks
            </dd>
          </div>
          <div className="hl-upkeep">
            <dt>Upkeep</dt>
            <dd>
              <Swap lines={upkeeps} on={index} />
            </dd>
          </div>
        </dl>

        <ShadeCard />

        <div className="hl-book">
          <BookShade />
          <p>Hair colour studio in Bangsar, Kuala Lumpur</p>
        </div>

        <p className="sx-sr" role="status">
          {said ? `${shade.name}, ${shade.gloss.toLowerCase()}. ${shade.chair} in the chair, from RM ${shade.from}, lasts ${shade.weeks} weeks.` : ""}
        </p>
      </div>
    </section>
  );
}
