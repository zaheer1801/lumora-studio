"use client";

import { useId, useState } from "react";
import clsx from "clsx";
import { ChevronDownIcon } from "@/components/ui/icons";

/**
 * FAQ accordion.
 *
 * Built on real buttons with aria-expanded / aria-controls rather than
 * <details>, so the open/close can be animated and only one panel is open at a
 * time. Panels stay in the DOM but are hidden with `hidden` when closed, which
 * keeps them out of the accessibility tree and out of tab order.
 */
export function Accordion({
  items,
  tone = "light",
  className,
}: {
  items: readonly { q: string; a: string }[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();

  const isLight = tone === "light";

  return (
    <div
      className={clsx(
        "overflow-hidden rounded-2xl",
        isLight ? "hairline-light bg-paper-raised" : "hairline bg-navy-raised",
        className,
      )}
    >
      {items.map((item, i) => {
        const expanded = open === i;
        const buttonId = `${base}-q-${i}`;
        const panelId = `${base}-a-${i}`;

        return (
          <div
            key={item.q}
            className={clsx(
              i > 0 && (isLight ? "rule-light" : "rule-dark"),
            )}
          >
            <h3 className="m-0">
              <button
                type="button"
                id={buttonId}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : i)}
                className={clsx(
                  "flex w-full items-start justify-between gap-5 px-5 py-5 text-left sm:px-7",
                  "font-sans text-[1.0625rem] font-medium leading-snug transition-colors duration-200",
                  isLight
                    ? "text-navy hover:bg-[color-mix(in_srgb,#0F1B3D_4%,transparent)]"
                    : "text-white hover:bg-[color-mix(in_srgb,#B8C2D9_6%,transparent)]",
                )}
              >
                <span>{item.q}</span>
                <ChevronDownIcon
                  className={clsx(
                    "mt-0.5 h-5 w-5 shrink-0 transition-transform duration-300 ease-[var(--ease-out-soft)]",
                    expanded && "rotate-180",
                    isLight ? "text-amber-ink" : "text-amber",
                  )}
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!expanded}
              className="px-5 pb-6 sm:px-7"
            >
              <p className={clsx("max-w-2xl text-[0.9375rem] leading-relaxed", isLight ? "text-slate" : "text-mist")}>
                {item.a}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
