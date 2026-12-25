import { Reveal, ScrollScene } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";

/**
 * A photograph in the page. It is unveiled from the middle outwards, the way the house's double shutters
 * part, while the picture inside eases back from a closer crop; after that it drifts a little inside its
 * frame as the page scrolls. Without JavaScript it is simply there.
 */
export function Frame({ src, alt, shape = "", caption }: { src: string; alt: string; shape?: "" | "wide" | "tall"; caption?: string }) {
  return (
    <Reveal as="figure" className={`tb-frame${shape ? ` tb-frame-${shape}` : ""}`} margin="0px 0px -16% 0px">
      <ScrollScene className="tb-frame-clip">
        <div className="tb-frame-zoom">
          <Photo src={src} alt={alt} width={1536} height={1024} />
        </div>
      </ScrollScene>
      {caption && <figcaption>{caption}</figcaption>}
    </Reveal>
  );
}
