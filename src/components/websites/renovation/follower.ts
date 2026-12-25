/**
 * Trails a value a little behind the one it is given, so that the steps of a mouse wheel come out as one movement.
 * While something is held it closes on the hand over a few frames and then stays exactly under it.
 */
export function createFollower(draw: (value: number) => void) {
  /** How far behind it runs, as the time constant of an exponential, in milliseconds. */
  const LAG = 95;
  let target = 0;
  let value = 0;
  let begun = false;
  let held = false;
  let lag = LAG;
  let last = 0;
  let raf = 0;

  const step = (now: number) => {
    const dt = Math.min(50, now - last);
    last = now;
    if (held) lag = Math.max(0, lag - dt * 0.6);
    const gap = target - value;
    value = lag < 1 || Math.abs(gap) < 0.0001 ? target : value + gap * (1 - Math.exp(-dt / lag));
    draw(value);
    raf = value === target ? 0 : requestAnimationFrame(step);
  };

  return {
    /** The first value lands exactly, and so does every one when `at` is "once". */
    to(next: number, at: "ease" | "once") {
      target = next;
      if (!begun || at === "once") {
        begun = true;
        cancelAnimationFrame(raf);
        raf = 0;
        value = next;
        draw(value);
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    },
    hold(on: boolean) {
      held = on;
      lag = LAG;
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
