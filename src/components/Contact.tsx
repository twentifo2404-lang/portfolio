"use client";

import type { ReactNode } from "react";
import { email, whatsappLink } from "@/content/portfolio";
import { SocialIcon } from "@/components/SocialIcon";

/**
 * The ways to reach me, as links that always do something the visitor can see.
 */

let closing = 0;

/** Says one thing at the foot of the screen, and reads it out. The parts in odd places are set in bold and can be copied. */
function say(parts: string[]) {
  let note = document.querySelector<HTMLElement>(".contact-note");
  if (!note) {
    note = document.createElement("p");
    note.className = "contact-note";
    note.setAttribute("role", "status");
    document.body.append(note);
  }
  const box = note;
  // The note has to be on the page before its words change, or a screen reader does not read them.
  requestAnimationFrame(() => {
    box.replaceChildren(
      ...parts.map((part, i) => {
        if (i % 2 === 0) return document.createTextNode(part);
        const strong = document.createElement("strong");
        strong.textContent = part;
        return strong;
      }),
    );
    box.setAttribute("data-open", "");
  });
  window.clearTimeout(closing);
  closing = window.setTimeout(() => box.removeAttribute("data-open"), 9000);
}

/**
 * A link that starts an email. A mail link only does something on a device with a mail app set up: on any other, the
 * click does nothing at all. So the address is copied as well, and a note says so, whatever the device does next.
 */
export function EmailLink({ subject, className, children }: { subject?: string; className?: string; children: ReactNode }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      say(["Copied ", email, ". If your email app did not open, paste it into a new message."]);
    } catch {
      // No clipboard here, so the address is shown to be copied by hand.
      say(["My address is ", email, ", in case your email app did not open."]);
    }
  };

  return (
    <a className={className} href={`mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`} onClick={() => void copy()}>
      {children}
    </a>
  );
}

/** A link that opens a WhatsApp chat with a first message already typed. It is left out while no number is set. */
export function WhatsAppLink({ message, className, children }: { message: string; className?: string; children: ReactNode }) {
  const href = whatsappLink(message);
  if (!href) return null;
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      <SocialIcon name="WhatsApp" className="wa-mark" />
      {children}
    </a>
  );
}
