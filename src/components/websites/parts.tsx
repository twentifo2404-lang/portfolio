import type { CSSProperties, ReactNode } from "react";

/**
 * Small pieces shared by the sample websites. No hooks here, so they render on the server
 * and can also be used inside client components.
 */

/** A photo from /public. The site is a static export, so images are plain files sized ahead of time. */
export function Photo({
  src,
  alt,
  width,
  height,
  className,
  eager = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  /** For the image at the top of the page: load it straight away. */
  eager?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      draggable={false}
    />
  );
}

/**
 * Text broken into words (or letters) that the stylesheet can stagger with `--i`.
 * Screen readers get the sentence once, whole.
 */
export function Split({ text, by = "word", className }: { text: string; by?: "word" | "char"; className?: string }) {
  const words = text.split(" ");
  let index = 0;
  return (
    <span className={`sx-split${className ? ` ${className}` : ""}`}>
      <span className="sx-sr">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <span key={w}>
            <span className="w">
              {by === "word" ? (
                <span className="wi" style={{ "--i": index++ } as CSSProperties}>
                  {word}
                </span>
              ) : (
                Array.from(word).map((char, c) => (
                  <span key={c} className="c" style={{ "--i": index++ } as CSSProperties}>
                    {char}
                  </span>
                ))
              )}
            </span>
            {w < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </span>
  );
}

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * A number that rolls like an odometer when it changes. Pass it already formatted ("12:04", "RM 3.20");
 * anything that is not a digit is printed as is.
 */
export function Roll({ value, className }: { value: string; className?: string }) {
  const chars = Array.from(value);
  return (
    <span className={`sx-roll${className ? ` ${className}` : ""}`}>
      <span className="sx-sr">{value}</span>
      <span aria-hidden="true" className="sx-roll-row">
        {chars.map((char, i) => {
          // Key from the right, so "9" becoming "10" keeps the units column rolling in place.
          const key = chars.length - i;
          const digit = DIGITS.indexOf(char);
          if (digit === -1) return <span key={key}>{char}</span>;
          return (
            <span key={key} className="sx-roll-cell" data-d={digit}>
              <span className="sx-roll-strip" style={{ transform: `translateY(${-digit * 10}%)` }}>
                {DIGITS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

/** A band of content that scrolls sideways forever. The copy that makes it seamless is hidden from screen readers. */
export function Marquee({ children, className, reverse = false }: { children: ReactNode; className?: string; reverse?: boolean }) {
  return (
    <div className={`sx-marquee${className ? ` ${className}` : ""}`} data-reverse={reverse || undefined}>
      <div className="sx-marquee-track">
        <div className="sx-marquee-set">{children}</div>
        <div className="sx-marquee-set" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
