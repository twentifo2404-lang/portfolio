"use client";

import { useState, type CSSProperties } from "react";
import { Reveal } from "@/components/websites/motion";
import { Photo, Roll } from "@/components/websites/parts";
import { GROUPS, IMG, LEVELS } from "./data";
import { useSalon } from "./Salon";
import { Swap } from "./Swap";

const abouts = LEVELS.map((level) => level.about);

/** The price list, priced by whose hands do the work. The service that matches the chosen shade is marked. */
export function Prices() {
  const { shade } = useSalon();
  const [level, setLevel] = useState(0);

  return (
    <section id="prices" tabIndex={-1} className="hl-prices" aria-labelledby="hl-prices-title">
      <Reveal className="hl-prices-head">
        <h2 id="hl-prices-title" className="hl-h2">
          Prices
        </h2>
        <p>The work is the same three ways. What changes is whose hands do it, and how long they have been doing it.</p>
      </Reveal>

      <div className="hl-side">
        {/* On a narrow screen the three stand side by side over their levels, and the one who is chosen is the one in colour.
            Each face is a second label for its level, so a tap on it chooses that level. */}
        <div className="hl-faces" aria-hidden="true">
          {LEVELS.map((item, i) => (
            <label key={item.id} htmlFor={`hl-level-${item.id}`} data-on={i === level || undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}/${item.photo}.webp`} alt="" width={900} height={1350} draggable={false} decoding="async" />
            </label>
          ))}
        </div>
        <fieldset className="hl-levels">
          <legend className="sx-sr">Stylist level</legend>
          <div className="hl-tabs" style={{ "--on": level } as CSSProperties}>
            {LEVELS.map((item, i) => (
              <label key={item.id} data-on={i === level || undefined}>
                <input id={`hl-level-${item.id}`} type="radio" className="sx-sr" name="hl-level" value={item.id} checked={i === level} onChange={() => setLevel(i)} />
                <span className="hl-tab-level">
                  {item.name}
                  <span className="sx-sr">,</span>
                </span>
                <span className="hl-tab-who">{item.who}</span>
              </label>
            ))}
            <span className="hl-tabs-rule" aria-hidden="true" />
          </div>
        </fieldset>
        <div className="hl-who">
          <div className="hl-who-photos" aria-hidden="true">
            {LEVELS.map((item, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={item.id} src={`${IMG}/${item.photo}.webp`} alt="" width={900} height={1350} data-on={i === level || undefined} draggable={false} decoding="async" />
            ))}
          </div>
          <p>
            <Swap lines={abouts} on={level} />
          </p>
        </div>
      </div>

      <div className="hl-groups">
        {GROUPS.map((group) => (
          <section key={group.name} className="hl-group" aria-labelledby={`hl-group-${group.malay}`}>
            <Reveal className="hl-photo hl-group-photo" style={{ "--at": group.position } as CSSProperties}>
              <Photo src={`${IMG}/${group.photo}.webp`} alt={group.alt} width={group.width} height={group.height} />
            </Reveal>
            <h3 id={`hl-group-${group.malay}`}>
              {group.name}
              <span lang="ms">{group.malay}</span>
            </h3>
            <ul>
              {group.services.map((service) => {
                const marked = service.shade === shade.id;
                return (
                  <li key={service.name} data-on={marked || undefined}>
                    <span className="hl-service">
                      {service.name}
                      {/* A space and not a margin, so that when the mark drops to a second line it starts at the edge. */}
                      {service.shade && " "}
                      {service.shade && (
                        <span className="hl-service-shade" aria-hidden={!marked}>
                          {marked ? `For ${shade.name}` : ""}
                        </span>
                      )}
                    </span>
                    <span className="hl-time">{service.time}</span>
                    <span className="hl-price">
                      RM <Roll value={String(service.prices[level])} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <p className="hl-groups-foot">
          Every price includes the wash. Long or very thick hair takes more colour, RM 40 to RM 120 of it, and we tell you which before we mix the bowl.
        </p>
      </div>
    </section>
  );
}
