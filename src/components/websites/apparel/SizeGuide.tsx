"use client";

import { useState, type CSSProperties } from "react";
import { Roll } from "@/components/websites/parts";

/** Measured flat, in centimetres: pit to pit, and collar seam to hem. */
const SIZES = [
  { size: "S", chest: 56, length: 68 },
  { size: "M", chest: 59, length: 70 },
  { size: "L", chest: 62, length: 72 },
  { size: "XL", chest: 65, length: 74 },
];

/**
 * A size table wired to a flat sketch of the tee, drawn like a pattern cutter's spec: point at or pick a size
 * and the outline scales to it while the two dimension lines redraw with the new numbers.
 */
export function SizeGuide() {
  const [at, setAt] = useState(1);
  const pick = SIZES[at];
  const largest = SIZES[SIZES.length - 1];
  const shape = { "--sx": (pick.chest / largest.chest).toFixed(3), "--sy": (pick.length / largest.length).toFixed(3) } as CSSProperties;

  return (
    <div className="sg-guide">
      <div className="sg-tee" style={shape} aria-hidden="true">
        <svg viewBox="14 34 272 236">
          <g className="sg-tee-body">
            <path d="M118 42Q150 66 182 42L262 70L278 128L232 140V262H68V140L22 128L38 70Z" />
            <path d="M118 42Q150 82 182 42" />
            <g key={at} className="sg-tee-lines">
              <path pathLength={1} d="M68 164H232M68 157V171M232 157V171" />
              <path pathLength={1} d="M196 50V262M189 50H203M189 262H203" />
            </g>
          </g>
        </svg>
        <p className="sg-measure sg-measure-chest">
          <Roll value={String(pick.chest)} /> cm
        </p>
        <p className="sg-measure sg-measure-length">
          <Roll value={String(pick.length)} /> cm
        </p>
      </div>

      <div className="sg-guide-side">
        <table className="sg-table">
          <caption className="sx-sr">Size guide for the tees, in centimetres</caption>
          <thead>
            <tr>
              <th scope="col">Size</th>
              <th scope="col">Chest, pit to pit</th>
              <th scope="col">Length</th>
            </tr>
          </thead>
          <tbody>
            {SIZES.map((row, i) => (
              <tr key={row.size} data-on={i === at || undefined} onPointerEnter={() => setAt(i)} onClick={() => setAt(i)}>
                <th scope="row">
                  <label>
                    <input type="radio" className="sx-sr" name="sg-guide-size" checked={i === at} onChange={() => setAt(i)} />
                    <span>{row.size}</span>
                  </label>
                </th>
                <td>{row.chest}</td>
                <td>{row.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sg-guide-note">Measured flat. It is cut boxy, so take your usual size. Go one down if you want it neater on the shoulder.</p>
      </div>
    </div>
  );
}
