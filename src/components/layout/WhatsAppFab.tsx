"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WhatsAppIcon } from "@/components/ui/icons";
import { waMessages, whatsappLink } from "@/config/site";

/**
 * Floating WhatsApp button.
 *
 * Appears once the visitor has scrolled past roughly the first screen, so it
 * never competes with the hero's own call to action. The `/ai` landing page
 * does not render this at all — it has its own sticky bottom bar.
 */
export function WhatsAppFab() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href={whatsappLink(waMessages.general)}
          target="_blank"
          rel="noopener noreferrer"
          initial={reduce ? undefined : { opacity: 0, scale: 0.8, y: 12 }}
          animate={reduce ? undefined : { opacity: 1, scale: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, scale: 0.8, y: 12 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="group fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-amber text-ink shadow-[0_12px_32px_-10px_rgba(245,166,35,0.75)] transition-colors duration-200 hover:bg-amber-soft sm:bottom-7 sm:right-7"
        >
          <span className="sr-only">Message Lumora Studio on WhatsApp</span>
          <WhatsAppIcon className="h-7 w-7" />
          {!reduce && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-amber"
              style={{ animation: "lumora-pulse-ring 3s ease-out infinite" }}
            />
          )}
        </motion.a>
      )}
    </AnimatePresence>
  );
}
