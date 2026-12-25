"use client";

import { createContext, useCallback, useContext, useMemo, useReducer, type CSSProperties, type ReactNode } from "react";
import { shadeOf, type Shade, type ShadeId } from "./data";

/**
 * The root of the page. It holds the one thing the whole page depends on: the shade that is chosen.
 * The accent colour, the portrait, the marked price and the aftercare all follow from it.
 */

/** One photograph on the pile. The same shade can be on it twice: chosen, left, and chosen again. */
export type Layer = { key: number; shade: ShadeId };

type State = { shade: ShadeId; layers: Layer[]; next: number; said: boolean };
type Action = { type: "choose"; shade: ShadeId; quiet: boolean } | { type: "settle"; key: number };

const START: State = { shade: "hitam", layers: [{ key: 0, shade: "hitam" }], next: 1, said: false };
/** More changes than this in flight at once and the oldest is let go: it is all but covered by then. */
const PILE = 7;

function reducer(state: State, action: Action): State {
  if (action.type === "settle") {
    // Everything under a photograph that has fully arrived can go.
    const at = state.layers.findIndex((layer) => layer.key === action.key);
    return at > 0 ? { ...state, layers: state.layers.slice(at) } : state;
  }
  // Choosing the shade that is already on is still the visitor's own choice: from then on the page chooses nothing for them.
  if (action.shade === state.shade) return action.quiet || state.said ? state : { ...state, said: true };
  return {
    shade: action.shade,
    layers: [...state.layers, { key: state.next, shade: action.shade }].slice(-PILE),
    next: state.next + 1,
    said: state.said || !action.quiet,
  };
}

type Salon = {
  shade: Shade;
  layers: Layer[];
  /** False until the visitor has chosen for themselves, so nothing is read out before then. */
  said: boolean;
  /** `quiet` is for the page's own change on arrival, which is not announced. */
  choose: (shade: ShadeId, quiet?: boolean) => void;
  settle: (key: number) => void;
};

const Context = createContext<Salon | null>(null);

export function useSalon() {
  const salon = useContext(Context);
  if (!salon) throw new Error("useSalon needs <Salon> above it");
  return salon;
}

export function Salon({ className, children }: { className: string; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, START);
  const choose = useCallback((shade: ShadeId, quiet = false) => dispatch({ type: "choose", shade, quiet }), []);
  const settle = useCallback((key: number) => dispatch({ type: "settle", key }), []);
  const shade = shadeOf(state.shade);
  const salon = useMemo(
    () => ({ shade, layers: state.layers, said: state.said, choose, settle }),
    [shade, state.layers, state.said, choose, settle],
  );
  return (
    <Context value={salon}>
      <div className={className} data-shade={shade.id} style={{ "--hl-shade": shade.deep, "--hl-hair": shade.hair } as CSSProperties}>
        {children}
      </div>
    </Context>
  );
}
