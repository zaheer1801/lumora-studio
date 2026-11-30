"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { Logo } from "@/components/brand/Mark";
import { ButtonAnchor } from "@/components/ui/Button";
import { CloseIcon, MenuIcon, WhatsAppIcon } from "@/components/ui/icons";
import { nav, waMessages, whatsappLink } from "@/config/site";

/** `trailingSlash: true` means pathnames arrive as "/work/". */
function normalise(path: string) {
  if (path === "/") return "/";
  return path.replace(/\/+$/, "");
}

export function Navbar() {
  const pathname = usePathname();
  const current = normalise(pathname ?? "/");

  /**
   * The menu remembers which page it was opened on, rather than being closed
   * by an effect watching `pathname`. Navigating anywhere therefore closes it
   * during the same render that changes the route — including on browser back
   * and forward — with no second render to undo.
   */
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn !== null && openedOn === pathname;
  const setOpen = (next: boolean) => setOpenedOn(next ? pathname : null);

  const [lifted, setLifted] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  /* The bar only grows a border and a blur once the page has moved. */
  useEffect(() => {
    const onScroll = () => setLifted(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Escape closes, focus returns to the toggle, and the page cannot scroll
     behind the panel. */
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // `setOpenedOn` rather than the `setOpen` helper: the state setter is
        // stable, so the effect does not need to re-bind on every render.
        setOpenedOn(null);
        toggleRef.current?.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    // Move focus into the panel so the next Tab lands on a menu item.
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-amber focus:px-5 focus:py-3 focus:text-sm focus:font-medium focus:text-ink"
      >
        Skip to content
      </a>

      <header
        className={clsx(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300",
          lifted || open
            ? "glass-nav border-b border-[color-mix(in_srgb,#B8C2D9_14%,transparent)]"
            : "border-b border-transparent",
        )}
      >
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
          {/* No aria-label: the wordmark's own text is the accessible name,
              which keeps it matching the visible label. */}
          <Link
            href="/"
            className="-ml-1 rounded-lg px-1 py-2 transition-opacity duration-200 hover:opacity-80"
          >
            <Logo tone="light" />
          </Link>

          {/* --- desktop nav --- */}
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => {
                const active =
                  item.href === "/" ? current === "/" : current.startsWith(normalise(item.href));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "tap relative rounded-full px-3.5 text-[0.9375rem] transition-colors duration-200",
                        active ? "text-white" : "text-mist hover:text-white",
                      )}
                    >
                      {item.label}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3.5 bottom-[0.55rem] h-px bg-amber"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {/* Wrapped rather than given `hidden sm:inline-flex`: the button's
                own base class already sets `inline-flex`, and Tailwind's
                canonical ordering lets that win over `hidden`. */}
            <div className="hidden sm:block">
              <ButtonAnchor href={whatsappLink(waMessages.call)} variant="primary" size="md">
                <WhatsAppIcon className="h-4 w-4" />
                Book a call
              </ButtonAnchor>
            </div>

            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="grid h-11 w-11 place-items-center rounded-full border border-[color-mix(in_srgb,#B8C2D9_22%,transparent)] text-white transition-colors duration-200 hover:border-amber hover:text-amber lg:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* --- mobile panel --- */}
        <div
          id="mobile-menu"
          ref={panelRef}
          hidden={!open}
          className="glass-nav border-t border-[color-mix(in_srgb,#B8C2D9_12%,transparent)] lg:hidden"
        >
          <nav aria-label="Main" className="container-page py-4">
            <ul className="flex flex-col">
              {nav.map((item) => {
                const active =
                  item.href === "/" ? current === "/" : current.startsWith(normalise(item.href));
                return (
                  <li key={item.href} className="rule-dark first:border-t-0">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "flex min-h-[3.25rem] items-center justify-between text-[1.0625rem]",
                        active ? "text-amber" : "text-white",
                      )}
                    >
                      {item.label}
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-amber" />}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <ButtonAnchor
              href={whatsappLink(waMessages.call)}
              variant="primary"
              size="lg"
              className="mt-5 w-full"
            >
              <WhatsAppIcon className="h-4.5 w-4.5" />
              Book a free call
            </ButtonAnchor>
          </nav>
        </div>
      </header>
    </>
  );
}
