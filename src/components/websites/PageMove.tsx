"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";

/**
 * Up to this width a sample is laid out much as a phone shows it: one column, the same things in the same order. There,
 * the picture that grows into a sample (and that the sample comes back into) is the small phone on its card, not the wide
 * screen, because the phone's picture is what arrives. A narrow window beside something else counts as well as a phone.
 */
export const AS_A_PHONE = "(max-width: 700px)";

/**
 * How a page under /websites leaves and arrives when a sample is opened: the page being left is held under the sample's
 * growing screen until that covers the window, and the sample is there under it from then on. Any other move swaps the
 * pages at once, and on the way back to the list the picture of the sample settles into its screen over the list itself.
 * See "moving between" in globals.css.
 */
export function PageMove({ children }: { children: ReactNode }) {
  return (
    <ViewTransition key={usePathname()} default="none" enter={{ "sample-open": "page-arrive", default: "none" }} exit={{ "sample-open": "page-held", default: "none" }}>
      {children}
    </ViewTransition>
  );
}
