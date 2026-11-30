import Image from "next/image";
import clsx from "clsx";
import type { Shot } from "@/config/site";

/**
 * Laptop and phone frames, drawn entirely in CSS — no third-party mockup
 * images. Each frame fixes its own aspect ratio so the screenshot inside can
 * never cause layout shift while it loads.
 */

function ScreenImage({
  shot,
  sizes,
  priority,
  className,
}: {
  shot: Shot;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={shot.src}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      className={clsx("block h-full w-full object-cover object-top", className)}
    />
  );
}

export function LaptopFrame({
  shot,
  className,
  priority,
  sizes = "(max-width: 768px) 92vw, (max-width: 1280px) 60vw, 720px",
}: {
  shot: Shot;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <figure className={clsx("m-0 w-full", className)}>
      {/* Lid */}
      <div
        className={clsx(
          "rounded-[0.9rem] p-[0.55rem] sm:rounded-[1.15rem] sm:p-[0.7rem]",
          "bg-[linear-gradient(170deg,#28315c_0%,#141d40_55%,#0d1430_100%)]",
          "shadow-[0_1px_0_0_rgba(184,194,217,0.22)_inset,0_28px_60px_-28px_rgba(0,0,0,0.75)]",
        )}
      >
        <div className="overflow-hidden rounded-[0.45rem] bg-ink ring-1 ring-black/40 sm:rounded-[0.6rem]">
          <div className="aspect-[1440/900]">
            <ScreenImage shot={shot} sizes={sizes} priority={priority} />
          </div>
        </div>
      </div>

      {/* Base + hinge */}
      <div className="relative mx-auto h-[0.6rem] w-[112%] max-w-none -translate-y-[1px] rounded-b-[0.5rem] bg-[linear-gradient(180deg,#232c52_0%,#121a3c_70%,#0a1128_100%)] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.8)] sm:h-[0.75rem]">
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-0 h-[0.18rem] w-[14%] -translate-x-1/2 rounded-b-full bg-black/45"
        />
      </div>

      {shot.caption && (
        <figcaption className="mt-5 text-sm leading-relaxed text-mist-dim">{shot.caption}</figcaption>
      )}
    </figure>
  );
}

export function PhoneFrame({
  shot,
  className,
  priority,
  sizes = "(max-width: 768px) 60vw, 260px",
}: {
  shot: Shot;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <figure className={clsx("m-0 w-full", className)}>
      <div
        className={clsx(
          "relative rounded-[1.9rem] p-[0.42rem]",
          "bg-[linear-gradient(165deg,#2b3461_0%,#161f44_55%,#0c1330_100%)]",
          "shadow-[0_1px_0_0_rgba(184,194,217,0.25)_inset,0_26px_55px_-26px_rgba(0,0,0,0.8)]",
        )}
      >
        {/* Side buttons */}
        <span
          aria-hidden="true"
          className="absolute -right-[2px] top-[22%] h-[7%] w-[2px] rounded-r-full bg-mist/25"
        />
        <span
          aria-hidden="true"
          className="absolute -right-[2px] top-[33%] h-[11%] w-[2px] rounded-r-full bg-mist/25"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[2px] top-[26%] h-[8%] w-[2px] rounded-l-full bg-mist/25"
        />

        <div className="relative overflow-hidden rounded-[1.55rem] bg-ink ring-1 ring-black/40">
          <div className="aspect-[390/844]">
            <ScreenImage shot={shot} sizes={sizes} priority={priority} />
          </div>

          {/* Notch pill */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-[0.45rem] h-[0.45rem] w-[26%] -translate-x-1/2 rounded-full bg-black/80"
          />
        </div>
      </div>

      {shot.caption && (
        <figcaption className="mt-5 text-sm leading-relaxed text-mist-dim">{shot.caption}</figcaption>
      )}
    </figure>
  );
}

/** Picks the right frame from the shot's own `device` field. */
export function DeviceShot({
  shot,
  className,
  priority,
}: {
  shot: Shot;
  className?: string;
  priority?: boolean;
}) {
  return shot.device === "phone" ? (
    <PhoneFrame shot={shot} className={className} priority={priority} />
  ) : (
    <LaptopFrame shot={shot} className={className} priority={priority} />
  );
}
