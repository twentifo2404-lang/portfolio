import { useEffect, useRef, type PointerEvent } from "react";

/**
 * Pointing at one of several things with a mouse: it has come onto the thing by its own movement and rested there a moment.
 * Crossing a row of them does not point at each on the way. Nor does a pointer that is lying still while things slide
 * along under it, or while the page is scrolled: the browser reports both as the pointer coming onto something new.
 */
export function useRest(onRest: (index: number) => void, ms = 70) {
  const pointer = useRef([-1, -1]);
  const waiting = useRef(-1);
  const timer = useRef(0);
  const call = useRef(onRest);
  useEffect(() => {
    call.current = onRest;
  });
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const forget = () => {
    window.clearTimeout(timer.current);
    waiting.current = -1;
  };

  /**
   * Tell it where the pointer is: the index of the thing under it, or -1 when that is nothing, or the one already chosen.
   * Answers whether a mouse has really moved.
   */
  const move = (event: PointerEvent, index: number) => {
    const [x, y] = pointer.current;
    pointer.current = [event.clientX, event.clientY];
    if (event.pointerType !== "mouse" || (event.clientX === x && event.clientY === y)) return false;
    if (index < 0) forget();
    else if (index !== waiting.current) {
      forget();
      waiting.current = index;
      timer.current = window.setTimeout(() => {
        waiting.current = -1;
        call.current(index);
      }, ms);
    }
    return true;
  };

  return { move, forget };
}
