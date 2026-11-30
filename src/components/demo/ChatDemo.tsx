"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import clsx from "clsx";
import { chatDemo, type ChatTurn } from "@/config/site";
import { Mark } from "@/components/brand/Mark";
import { CalendarIcon, SparkIcon } from "@/components/ui/icons";

/**
 * The scripted assistant demo.
 *
 * Everything here is local: there is no network call, no API key and no model
 * behind it. It plays a fixed conversation so a visitor can see the shape of
 * what their own assistant would do, then lets them tap a few suggested
 * questions to get fixed replies.
 *
 * Two things are deliberate:
 *   - It starts when it scrolls into view, not on page load, so nobody misses it.
 *   - With `prefers-reduced-motion` it renders the whole conversation at once,
 *     statically — not the same animation played faster.
 */

const { script, chips, label, businessName, businessStatus } = chatDemo;

/** Fixed clock so server and client markup always agree. */
function chipTime(index: number) {
  const minutes = 50 + index;
  return `21:${String(minutes).padStart(2, "0")}`;
}

export function ChatDemo({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { once: true, amount: 0.35 });

  const [runId, setRunId] = useState(0);
  const [playedStep, setStep] = useState(0);
  const [playedTyping, setTyping] = useState<string | null | false>(false);
  const [playedDone, setDone] = useState(false);
  const [extra, setExtra] = useState<ChatTurn[]>([]);
  const [usedChips, setUsedChips] = useState<number[]>([]);

  /* Reduced motion is derived during render rather than written into state
     from an effect: the visitor sees the finished conversation immediately,
     and there is no first paint of an empty transcript to correct. */
  const step = reduce ? script.length : playedStep;
  const typing = reduce ? false : playedTyping;
  const done = reduce ? true : playedDone;

  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  /* --- the scripted timeline ------------------------------------- */
  useEffect(() => {
    // Nothing to play: reduced motion renders the finished conversation, and
    // the timeline only starts once the phone has scrolled into view.
    if (reduce || !inView) return;

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timers.push(setTimeout(resolve, ms));
      });

    const run = async () => {
      for (let i = 0; i < script.length; i += 1) {
        const turn = script[i];
        if (cancelled) return;

        if (turn.from === "bot") {
          setTyping(turn.thinking ?? null);
          // Longer pause when the assistant is "checking the calendar",
          // and a read-time pause proportional to the reply length.
          await wait(turn.thinking ? 1600 : 700 + Math.min(turn.text.length * 11, 950));
          if (cancelled) return;
          setTyping(false);
        } else {
          await wait(i === 0 ? 500 : 900);
          if (cancelled) return;
        }

        setStep(i + 1);
        await wait(turn.card ? 900 : 380);
      }
      if (!cancelled) setDone(true);
    };

    void run();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [inView, reduce, runId]);

  /* --- keep the transcript pinned to the newest message ---------- */
  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
    // `done` is in the deps because the suggestion chips appear at that moment
    // and shorten the transcript, which would otherwise leave the last message
    // hidden behind them.
  }, [step, typing, extra.length, done, reduce]);

  /* --- suggested questions --------------------------------------- */
  const askChip = useCallback(
    async (index: number) => {
      if (usedChips.includes(index)) return;
      const chip = chips[index];
      const base = extra.length;

      setUsedChips((prev) => [...prev, index]);
      setExtra((prev) => [...prev, { from: "customer", text: chip.q, at: chipTime(base) }]);

      if (reduce) {
        setExtra((prev) => [...prev, { from: "bot", text: chip.a, at: chipTime(base) }]);
        return;
      }

      await new Promise((r) => setTimeout(r, 450));
      if (!alive.current) return;
      setTyping(null);
      await new Promise((r) => setTimeout(r, 650 + Math.min(chip.a.length * 10, 800)));
      if (!alive.current) return;
      setTyping(false);
      setExtra((prev) => [...prev, { from: "bot", text: chip.a, at: chipTime(base + 1) }]);
    },
    [extra.length, reduce, usedChips],
  );

  const replay = () => {
    setStep(0);
    setTyping(false);
    setDone(false);
    setExtra([]);
    setUsedChips([]);
    setRunId((n) => n + 1);
  };

  const shown: ChatTurn[] = [...script.slice(0, step), ...extra];
  const remainingChips = chips.filter((_, i) => !usedChips.includes(i));

  return (
    <div ref={rootRef} className={clsx("relative mx-auto w-full max-w-[22.5rem]", className)}>
      {/* Amber bloom behind the phone */}
      <div
        aria-hidden="true"
        className="glow-amber-soft pointer-events-none absolute -inset-10 -z-10 rounded-full blur-2xl"
      />

      {/* --- phone shell --- */}
      <div className="relative rounded-[2.1rem] bg-[linear-gradient(165deg,#2b3461_0%,#161f44_55%,#0c1330_100%)] p-[0.45rem] shadow-[0_1px_0_0_rgba(184,194,217,0.28)_inset,0_34px_70px_-30px_rgba(0,0,0,0.85)]">
        <span aria-hidden="true" className="absolute -right-[2px] top-[20%] h-[6%] w-[2px] rounded-r-full bg-mist/25" />
        <span aria-hidden="true" className="absolute -right-[2px] top-[30%] h-[10%] w-[2px] rounded-r-full bg-mist/25" />
        <span aria-hidden="true" className="absolute -left-[2px] top-[24%] h-[8%] w-[2px] rounded-l-full bg-mist/25" />

        <div className="relative flex h-[33rem] flex-col overflow-hidden rounded-[1.75rem] bg-ink ring-1 ring-black/40 sm:h-[35rem]">
          {/* --- chat header --- */}
          <header className="relative z-10 flex shrink-0 items-center gap-3 border-b border-[color-mix(in_srgb,#B8C2D9_12%,transparent)] bg-navy/90 px-4 pb-3 pt-6 backdrop-blur">
            <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-raised ring-1 ring-[color-mix(in_srgb,#B8C2D9_18%,transparent)]">
              <Mark variant="outline" className="h-[1.1rem] w-[1.1rem] text-white" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.875rem] font-medium text-white">{businessName}</span>
              <span className="flex items-center gap-1.5 text-[0.6875rem] text-mist-dim">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inset-0 rounded-full bg-amber" />
                  {!reduce && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-amber"
                      style={{ animation: "lumora-pulse-ring 2.4s ease-out infinite" }}
                    />
                  )}
                </span>
                {businessStatus}
              </span>
            </span>
            <span className="eyebrow shrink-0 rounded-full bg-amber/12 px-2.5 py-1 text-[0.5625rem] text-amber ring-1 ring-amber/25">
              AI
            </span>
          </header>

          {/* --- transcript --- */}
          <div
            ref={bodyRef}
            role="log"
            aria-label="Demo conversation with an AI assistant"
            aria-live="polite"
            className="relative flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-3.5 py-4"
          >
            <p className="mx-auto w-fit rounded-full bg-navy-raised/70 px-3 py-1 text-[0.625rem] text-mist-dim ring-1 ring-[color-mix(in_srgb,#B8C2D9_10%,transparent)]">
              Today
            </p>

            <AnimatePresence initial={false}>
              {shown.map((turn, i) => (
                <Bubble key={`${runId}-${i}-${turn.text.slice(0, 12)}`} turn={turn} reduce={Boolean(reduce)} />
              ))}
            </AnimatePresence>

            {typing !== false && <TypingRow thinking={typing} reduce={Boolean(reduce)} />}
          </div>

          {/* --- suggested questions --- */}
          <div className="relative shrink-0 border-t border-[color-mix(in_srgb,#B8C2D9_12%,transparent)] bg-navy/80 px-3.5 py-3 backdrop-blur">
            {done ? (
              <>
                <p className="mb-2 text-[0.625rem] font-medium uppercase tracking-[0.14em] text-mist-dim">
                  {remainingChips.length > 0 ? "Try asking" : "That's the demo"}
                </p>
                {remainingChips.length > 0 ? (
                  // Capped so the suggestions never swallow the transcript
                  // above them; the rest scroll into view.
                  <ul className="flex max-h-[5.25rem] flex-wrap gap-1.5 overflow-y-auto overscroll-contain">
                    {chips.map((chip, i) =>
                      usedChips.includes(i) ? null : (
                        <li key={chip.q}>
                          <button
                            type="button"
                            onClick={() => void askChip(i)}
                            className="tap rounded-full border border-[color-mix(in_srgb,#F5A623_35%,transparent)] px-3 py-1.5 text-left text-[0.8125rem] leading-tight text-amber transition-colors duration-200 hover:bg-amber hover:text-ink"
                          >
                            {chip.q}
                          </button>
                        </li>
                      ),
                    )}
                  </ul>
                ) : (
                  <button
                    type="button"
                    onClick={replay}
                    className="tap rounded-full border border-[color-mix(in_srgb,#B8C2D9_26%,transparent)] px-3.5 py-1.5 text-[0.8125rem] text-white transition-colors duration-200 hover:border-amber hover:text-amber"
                  >
                    Play the conversation again
                  </button>
                )}
              </>
            ) : (
              <p className="flex items-center gap-2 py-2 text-[0.75rem] text-mist-dim">
                <SparkIcon className="h-3.5 w-3.5 text-amber" />
                Answering automatically…
              </p>
            )}
          </div>

          {/* Notch */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-[0.5rem] z-20 h-[0.42rem] w-[26%] -translate-x-1/2 rounded-full bg-black/80"
          />
        </div>
      </div>

      {/* --- honesty label --- */}
      {/* The dot is inline, not a flex sibling: as a sibling it stays pinned
          to the left edge while the text centres, which reads as a mistake. */}
      <p className="mx-auto mt-6 max-w-[20rem] text-center text-[0.8125rem] leading-relaxed text-mist-dim">
        <span
          aria-hidden="true"
          className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-amber align-middle"
        />
        <strong className="font-medium text-mist">{label.split("—")[0].trim()}</strong>
        {" — "}
        {label.split("—").slice(1).join("—").trim()}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Pieces
 * ------------------------------------------------------------------ */

function Bubble({ turn, reduce }: { turn: ChatTurn; reduce: boolean }) {
  const mine = turn.from === "customer";

  const motionProps = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 10, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <motion.div layout={!reduce} className={clsx("flex", mine ? "justify-end" : "justify-start")} {...motionProps}>
      <div
        className={clsx(
          "max-w-[85%] px-3.5 py-2.5 text-[0.8125rem] leading-[1.5]",
          mine
            ? "rounded-2xl rounded-br-md bg-amber text-ink"
            : "rounded-2xl rounded-bl-md bg-navy-raised text-white ring-1 ring-[color-mix(in_srgb,#B8C2D9_12%,transparent)]",
        )}
      >
        <p className="m-0">{turn.text}</p>

        {turn.card && <BookingCard card={turn.card} />}

        <p
          className={clsx(
            "m-0 mt-1 flex items-center justify-end gap-1 text-[0.625rem] tabular-nums",
            mine ? "text-ink/55" : "text-mist-dim",
          )}
        >
          {turn.at}
          {mine && <ReadTicks />}
        </p>
      </div>
    </motion.div>
  );
}

/** Double check marks — "delivered and read". */
function ReadTicks() {
  return (
    <svg viewBox="0 0 18 12" aria-hidden="true" className="h-3 w-[1.1rem]" fill="none">
      <path
        d="M1.5 6.9 4.3 9.7 10 3.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.75"
      />
      <path
        d="M7.6 6.9 10.4 9.7 16.1 3.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.75"
      />
    </svg>
  );
}

/** The mini calendar card, with the booked slot highlighted. */
function BookingCard({ card }: { card: NonNullable<ChatTurn["card"]> }) {
  const week = [
    { d: "M", n: "8" },
    { d: "T", n: "9" },
    { d: "W", n: "10" },
    { d: "T", n: "11" },
    { d: "F", n: card.date },
    { d: "S", n: "13" },
    { d: "S", n: "14" },
  ];

  return (
    <div className="mt-2.5 overflow-hidden rounded-xl bg-ink/70 ring-1 ring-[color-mix(in_srgb,#B8C2D9_14%,transparent)]">
      <div className="flex items-center gap-2 border-b border-[color-mix(in_srgb,#B8C2D9_10%,transparent)] px-3 py-2">
        <CalendarIcon className="h-3.5 w-3.5 text-amber" />
        <span className="text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-mist-dim">
          {card.month}
        </span>
      </div>

      <div className="px-3 pb-3 pt-2.5">
        <ul className="mb-3 grid grid-cols-7 gap-1 text-center">
          {week.map((day) => {
            const booked = day.n === card.date;
            return (
              <li key={day.n} className="flex flex-col items-center gap-1">
                <span className="text-[0.5625rem] uppercase tracking-wide text-mist-dim">{day.d}</span>
                <span
                  className={clsx(
                    "grid h-6 w-6 place-items-center rounded-md text-[0.6875rem] tabular-nums",
                    booked
                      ? "bg-amber font-semibold text-ink ring-2 ring-amber/40 ring-offset-1 ring-offset-ink"
                      : "text-mist",
                  )}
                >
                  {day.n}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="rounded-lg bg-amber/12 px-2.5 py-2 ring-1 ring-amber/25">
          <p className="m-0 text-[0.75rem] font-medium text-white">
            {card.day} · {card.slot}
          </p>
          <p className="m-0 text-[0.6875rem] text-mist">{card.service}</p>
        </div>
      </div>
    </div>
  );
}

/** Typing dots, or a labelled "checking the calendar" status. */
function TypingRow({ thinking, reduce }: { thinking: string | null; reduce: boolean }) {
  return (
    <div className="flex justify-start" aria-hidden="true">
      <div className="flex items-center gap-2 rounded-2xl rounded-bl-md bg-navy-raised px-3.5 py-3 ring-1 ring-[color-mix(in_srgb,#B8C2D9_12%,transparent)]">
        {thinking && <span className="text-[0.75rem] text-mist">{thinking}</span>}
        <span className="flex items-end gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-amber"
              style={
                reduce
                  ? { opacity: 0.6 }
                  : { animation: `lumora-dot 1.25s ease-in-out ${i * 0.16}s infinite` }
              }
            />
          ))}
        </span>
      </div>
    </div>
  );
}
