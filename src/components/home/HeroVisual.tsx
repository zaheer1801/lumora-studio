"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckIcon } from "@/components/ui/icons";

/**
 * The hero's decorative visual: a browser frame with a chat exchange floating
 * over it — a website and an assistant, which is the whole offer in one image.
 *
 * Entirely decorative, so the whole thing is hidden from assistive technology:
 * every word in it is said properly in the headline beside it and in the real
 * demo further down the page. With reduced motion it simply sits still with
 * both bubbles already shown.
 */
export function HeroVisual() {
  const reduce = useReducedMotion();
  const [cycled, setReplied] = useState(false);

  // With reduced motion the reply is simply shown, derived during render
  // rather than written into state from an effect.
  const replied = reduce ? true : cycled;

  useEffect(() => {
    if (reduce) return;
    const timers = [
      setTimeout(() => setReplied(true), 2200),
      setInterval(() => setReplied((v) => !v), 5200),
    ];
    return () => {
      clearTimeout(timers[0] as ReturnType<typeof setTimeout>);
      clearInterval(timers[1] as ReturnType<typeof setInterval>);
    };
  }, [reduce]);

  const float = reduce
    ? {}
    : {
        animate: { y: [0, -9, 0] },
        transition: { duration: 7.5, repeat: Infinity, ease: "easeInOut" as const },
      };

  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-xl select-none">
      <div
        className="glow-amber-soft pointer-events-none absolute -inset-12 -z-10 blur-3xl"
      />

      <motion.div {...float} className="relative">
        {/* --- browser frame --- */}
        <div className="rounded-2xl bg-[linear-gradient(170deg,#28315c_0%,#141d40_60%,#0d1430_100%)] p-2 shadow-[0_1px_0_0_rgba(184,194,217,0.22)_inset,0_40px_80px_-32px_rgba(0,0,0,0.8)]">
          {/* chrome bar */}
          <div className="flex items-center gap-2 px-2 pb-2.5 pt-1">
            <span className="flex gap-1.5">
              <span className="h-2 w-2 rounded-full bg-mist/30" />
              <span className="h-2 w-2 rounded-full bg-mist/30" />
              <span className="h-2 w-2 rounded-full bg-mist/30" />
            </span>
            <span className="ml-2 flex-1 rounded-full bg-ink/70 px-3 py-1 text-[0.5625rem] tracking-wide text-mist-dim">
              yourbusiness.mu
            </span>
          </div>

          {/* abstract page */}
          <div className="overflow-hidden rounded-xl bg-ink ring-1 ring-black/40">
            <div className="relative px-5 pb-5 pt-6 sm:px-7 sm:pb-7 sm:pt-8">
              <div className="glow-amber pointer-events-none absolute inset-x-0 -top-8 h-28 opacity-70" />

              <div className="relative">
                <span className="block h-1 w-9 rounded-full bg-amber" />
                <span className="mt-3.5 block h-3 w-[72%] rounded-full bg-mist/30" />
                <span className="mt-2 block h-3 w-[52%] rounded-full bg-mist/30" />
                <span className="mt-3.5 block h-1.5 w-[84%] rounded-full bg-mist/12" />
                <span className="mt-1.5 block h-1.5 w-[66%] rounded-full bg-mist/12" />

                <span className="mt-5 flex gap-2">
                  <span className="h-5 w-20 rounded-full bg-amber/90" />
                  <span className="h-5 w-16 rounded-full ring-1 ring-mist/25" />
                </span>

                <span className="mt-6 grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="block h-14 rounded-lg bg-navy-raised/80 ring-1 ring-mist/10 sm:h-16"
                    />
                  ))}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* --- floating chat exchange --- */}
        <div className="absolute -bottom-10 -right-2 w-[16.5rem] sm:-right-6 sm:w-[17.5rem]">
          <div className="space-y-2 rounded-2xl bg-navy/90 p-3 ring-1 ring-[color-mix(in_srgb,#B8C2D9_16%,transparent)] backdrop-blur-md shadow-[0_26px_60px_-26px_rgba(0,0,0,0.85)]">
            <div className="flex justify-end">
              <p className="m-0 max-w-[88%] rounded-2xl rounded-br-md bg-navy-raised px-3 py-2 text-[0.75rem] leading-snug text-white ring-1 ring-[color-mix(in_srgb,#B8C2D9_12%,transparent)]">
                Can I come Friday at 3?
              </p>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {replied ? (
                <motion.div
                  key="reply"
                  initial={reduce ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
                  animate={reduce ? undefined : { opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex justify-start"
                >
                  <p className="m-0 flex max-w-[92%] items-start gap-1.5 rounded-2xl rounded-bl-md bg-amber px-3 py-2 text-[0.75rem] font-medium leading-snug text-ink">
                    <CheckIcon className="mt-[0.1rem] h-3.5 w-3.5 shrink-0" />
                    Friday 3:00 pm is free — booked.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="typing"
                  initial={reduce ? undefined : { opacity: 0 }}
                  animate={reduce ? undefined : { opacity: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex justify-start"
                >
                  <span className="flex items-end gap-1 rounded-2xl rounded-bl-md bg-navy-raised px-3.5 py-3 ring-1 ring-[color-mix(in_srgb,#B8C2D9_12%,transparent)]">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-amber"
                        style={{ animation: `lumora-dot 1.25s ease-in-out ${i * 0.16}s infinite` }}
                      />
                    ))}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
