"use client";

import { Reveal, useNow } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";
import { nextFree } from "./clock";
import { IMG, TEAM } from "./data";
import { useSalon } from "./Salon";

/** Three stylists against the same wall, each with the next half-hour they have free. */
export function Team() {
  const { shade } = useSalon();
  const now = useNow(30_000);

  return (
    <section id="team" tabIndex={-1} className="hl-team" aria-labelledby="hl-team-title">
      <Reveal className="hl-team-head">
        <h2 id="hl-team-title" className="hl-h2">
          Who does your hair
        </h2>
      </Reveal>
      <ul className="hl-people">
        {TEAM.map((person) => {
          const free = now ? nextFree(now, person.free) : null;
          return (
            <li key={person.name}>
              <Reveal className="hl-photo hl-person-photo">
                <Photo src={`${IMG}/${person.photo}.webp`} alt={person.alt} width={900} height={1350} />
              </Reveal>
              <div className="hl-person">
                <h3>{person.name}</h3>
                <p className="hl-person-level">{person.level}</p>
                <p className="hl-person-best">{person.best}</p>
                <p className="hl-free">
                  Next free <strong>{free ?? "\u00a0"}</strong>
                </p>
                <a
                  className="hl-btn hl-btn-line"
                  href="#visit"
                  data-demo={`On a real site this opens WhatsApp with “${shade.name} with ${person.name}${free ? `, ${free.replace(/^(Today|Tomorrow)/, (word) => word.toLowerCase())}` : ""}” filled in.`}
                >
                  Book with {person.name}
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
