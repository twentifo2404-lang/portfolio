import { prefersReducedMotion } from "@/components/websites/motion";
import { shadeOf } from "./data";
import type { Layer } from "./Salon";

/**
 * How a change of shade travels. Every change sends out one wave of the new colour from the crown of her head,
 * down through the hair to the ends and out across the big letters behind her, both on the same front.
 *
 * The new photograph lies on top and is uncovered by the wave; the one below is taken away just behind it. Choosing
 * again before a wave is done sends another one after it, so several can be on their way down at once and none of
 * them ever stops or jumps. The stylesheet draws the edges (see .hl-layer); this only says how far each has got.
 */

/** Where the waves start, as a share of the portrait: her parting. */
const CROWN = { x: 0.545, y: 0.055 };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Sets off at once, keeps an even pace through the lengths and eases into the ends. */
const travel = (t: number) => 0.5 * t * t * (3 - 2 * t) + 0.5 * (1 - (1 - t) ** 2);

export function createWaves(stage: HTMLElement, settle: (key: number) => void) {
  const model = stage.querySelector<HTMLElement>("[data-model]");
  const word = stage.querySelector<HTMLElement>("[data-word]");
  /** When each wave set off. A photograph that is still arriving has no entry yet, and waits at the roots. */
  const began = new Map<number, number>();
  const known = new Set<number>([0]);
  let layers: Layer[] = [];
  let frame = 0;
  let stopped = false;

  const draw = (now: number) => {
    if (!model || !word || !layers.length) return;
    const pile = layers.map((layer) => ({ ...layer, el: model.querySelector<HTMLElement>(`[data-key="${layer.key}"]`) }));
    const still = prefersReducedMotion();

    if (pile.length === 1) {
      word.style.removeProperty("background-image");
      return;
    }

    // How far a wave has to go: to the furthest corner of the letters or of the photograph.
    const p = model.getBoundingClientRect();
    const w = word.getBoundingClientRect();
    const x = p.left + p.width * CROWN.x;
    const y = p.top + p.height * CROWN.y;
    const far = Math.max(...[p, w].map((box) => Math.hypot(Math.max(x - box.left, box.right - x), Math.max(y - box.top, box.bottom - y))));
    const soft = clamp(p.height * 0.2, 80, 170);
    const time = still ? 220 : clamp(700 + far * 0.75, 1000, 1500);

    const share = pile.map(({ key }, i) => {
      if (i === 0) return 1;
      const start = began.get(key);
      return start === undefined ? 0 : clamp((now - start) / time, 0, 1);
    });

    if (still) {
      // No travel: the new photograph simply comes up over the old one.
      pile.forEach(({ el }, i) => {
        el?.style.setProperty("--r", "9999px");
        el?.style.setProperty("--gone", "-999px");
        if (el) el.style.opacity = String(share[i]);
      });
    } else {
      const reach = share.map((t, i) => (i === 0 ? Infinity : travel(t) * (far + soft)));
      const stops: string[] = [];
      let covered = -Infinity; // how far the newer waves have come
      for (let i = pile.length - 1; i >= 0; i--) {
        const { el, shade } = pile[i];
        const r = reach[i];
        el?.style.setProperty("--r", r === Infinity ? "9999px" : `${r.toFixed(1)}px`);
        el?.style.setProperty("--lead", r === Infinity ? "0px" : `${Math.min(r * 0.6, p.height * 0.17).toFixed(1)}px`);
        el?.style.setProperty("--soft", `${soft.toFixed(1)}px`);
        el?.style.setProperty("--gone", covered === -Infinity ? "-999px" : `${(covered - soft).toFixed(1)}px`);
        if (r > covered) {
          const colour = shadeOf(shade).hair;
          if (covered > -Infinity) stops.push(`${colour} ${covered.toFixed(1)}px`);
          if (r !== Infinity) stops.push(`${colour} ${(r - soft).toFixed(1)}px`);
          covered = r;
        }
      }
      if (stops.length > 1) word.style.backgroundImage = `radial-gradient(circle at ${(x - w.left).toFixed(1)}px ${(y - w.top).toFixed(1)}px, ${stops.join(", ")})`;
    }

    const done = share.lastIndexOf(1);
    if (done > 0) settle(pile[done].key);
    if (share.some((t, i) => t < 1 && began.has(pile[i].key))) schedule();
  };

  const schedule = () => {
    if (frame || stopped) return;
    frame = requestAnimationFrame((now) => {
      frame = 0;
      draw(now);
    });
  };

  return {
    /** Takes the pile as it now stands. A photograph that is new to it sets off as soon as it is ready to be drawn. */
    show(next: Layer[]) {
      layers = next;
      for (const { key } of next) {
        if (known.has(key)) continue;
        known.add(key);
        const photo = model?.querySelector<HTMLImageElement>(`[data-key="${key}"] img`);
        const go = () => {
          began.set(key, performance.now());
          schedule();
        };
        if (photo) photo.decode().then(go, go);
        else go();
      }
      draw(performance.now());
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
    },
  };
}
