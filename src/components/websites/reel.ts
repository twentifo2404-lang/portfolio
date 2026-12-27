/**
 * The reels: short films of the sample websites being used, played on a sample's screen on the list of samples, under
 * every sample (the next one's), and in the tiles on the portfolio's own page. See `reel` in src/content/websites.ts.
 *
 * Every screen that can play one shows a still picture underneath, and the film only covers it once it is really
 * playing. So wherever a film does not start, the picture is what stays.
 */

/** The film of a sample: the larger one for a big screen on the list, the smaller one everywhere else. */
export const reelFile = (slug: string, small: boolean) => `/websites/reels/${slug}${small ? "-s" : ""}.mp4`;

/** The picture of a sample's first screen as a phone shows it: on a phone, this is what a screen of it grows into. */
export const phoneShot = (slug: string) => `/websites/shots/${slug}-mobile.webp`;

/** The same on a wide screen: the still of the sample's reel, which is its first screen. */
export const wideShot = (slug: string) => `/websites/reels/${slug}.webp`;

const ahead = new Map<string, HTMLImageElement>();

/**
 * Fetches the picture a sample's screen grows into, ahead of the move, once, and keeps hold of it, so that the move
 * finds it ready: the phone's picture on a screen as narrow as `phone`, the wide one otherwise. Not where the visitor
 * is saving data or has asked for less motion.
 */
export function fetchShot(slug: string, phone: string) {
  const file = window.matchMedia(phone).matches ? phoneShot(slug) : wideShot(slug);
  if (ahead.has(file) || sparing()) return;
  const picture = new Image();
  picture.decoding = "sync";
  picture.src = file;
  ahead.set(file, picture);
}

/** True where films should not start by themselves: the visitor has asked for less motion, or to save data. */
export function sparing() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
}

/**
 * Starts a film. A browser may refuse one that nobody pressed anything for: Safari does while the device is saving
 * power (Low Power Mode). That is the visitor's choice, so a refusal is left alone and nothing is tried again; a film
 * asked for with a press still plays there.
 */
export function startFilm(film: HTMLVideoElement) {
  film.play().catch(() => {});
}
