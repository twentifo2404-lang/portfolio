import { LEVELS, type Level, type Tone } from "./data";

/**
 * The one drawn thing on the page: a spring, as a single hairline that zigzags. Its colour is its weight
 * (yellow light, blue medium, red heavy), so it only ever appears where it says something, and always
 * with the word beside it. No hooks here: these render on the server and inside client components alike.
 */

/** The zigzag for a box 100 wide and 10 high, with a straight lead at each end. */
export function coilPoints(teeth: number) {
  const points = ["0,5", "6,5"];
  for (let i = 0; i < teeth * 2; i++) points.push(`${(6 + ((i + 0.5) / (teeth * 2)) * 88).toFixed(2)},${i % 2 ? 8.6 : 1.4}`);
  points.push("94,5", "100,5");
  return points.join(" ");
}

const SMALL = coilPoints(5);

export function Coil({ tone, teeth, className }: { tone: Tone; teeth?: number; className?: string }) {
  return (
    <svg className={`ln-coil${className ? ` ${className}` : ""}`} data-tone={tone} viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={teeth ? coilPoints(teeth) : SMALL} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A level by name, with its spring. */
export function LevelMark({ level, gloss = false }: { level: Level; gloss?: boolean }) {
  const info = LEVELS[level];
  return (
    <span className="ln-level">
      <Coil tone={info.tone} />
      <span>
        {info.name}
        {gloss && <span className="ln-level-gloss"> {info.english}</span>}
      </span>
    </span>
  );
}
