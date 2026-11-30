"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WhatsAppIcon } from "@/components/ui/icons";
import { landing, waMessages, whatsappLink } from "@/config/site";

/**
 * The landing page's sticky bottom bar, mobile only.
 *
 * It appears once the visitor has scrolled past the hero — the hero already has
 * its own button, and stacking a second one on top of it just covers the copy.
 * Hidden from `sm` upward, where the header CTA stays in view anyway.
 */
export function StickyCta() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={reduce ? undefined : { y: 90 }}
          animate={reduce ? undefined : { y: 0 }}
          exit={reduce ? undefined : { y: 90 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="glass-nav fixed inset-x-0 bottom-0 z-50 border-t border-[color-mix(in_srgb,#B8C2D9_16%,transparent)] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:hidden"
        >
          <a
            href={whatsappLink(waMessages.booking)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[3.25rem] w-full items-center justify-center gap-2.5 rounded-full bg-amber text-base font-medium text-ink shadow-[0_1px_0_0_rgba(255,255,255,0.35)_inset,0_-2px_18px_-6px_rgba(245,166,35,0.6)] transition-colors duration-200 active:bg-amber-soft"
          >
            <WhatsAppIcon className="h-5 w-5" />
            {landing.ctaPrimary}
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
