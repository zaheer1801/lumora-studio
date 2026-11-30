import type { SVGProps } from "react";

/**
 * Inline icons. Drawn here rather than pulled from an icon package so the site
 * ships no extra JS, and so the stroke weight matches the hairlines used
 * everywhere else. All are decorative by default — set `aria-hidden={false}`
 * and pass a title only where an icon carries meaning on its own.
 */

type IconProps = SVGProps<SVGSVGElement>;

const stroke = {
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Svg({ children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" {...props}>
      {children}
    </svg>
  );
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" {...props}>
      <path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.48 1.34 5l-1.42 5.2 5.33-1.4a9.95 9.95 0 0 0 4.7 1.2h.01c5.5 0 9.96-4.47 9.96-9.97A9.9 9.9 0 0 0 19.1 4.9A9.9 9.9 0 0 0 12.04 2Zm0 1.84c2.17 0 4.2.85 5.74 2.38a8.08 8.08 0 0 1 2.38 5.75c0 4.49-3.65 8.13-8.13 8.13a8.2 8.2 0 0 1-4.15-1.13l-.3-.18-3.08.81.82-3-.19-.31a8.12 8.12 0 0 1-1.24-4.32c0-4.48 3.65-8.13 8.15-8.13Zm-3.2 4.3c-.2 0-.52.07-.8.37-.27.3-1.03 1-1.03 2.45s1.05 2.84 1.2 3.04c.15.2 2.06 3.14 5 4.28.7.3 1.24.48 1.67.61.72.23 1.38.2 1.9.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.98-.95 1.18-.17.2-.35.22-.65.08-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.65-1.6-.9-2.18-.2-.47-.4-.48-.57-.49h-.54Z" />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" {...stroke} />
      <circle cx="12" cy="12" r="4.1" {...stroke} />
      <circle cx="17.2" cy="6.8" r="1.15" fill="currentColor" />
    </Svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="2.8" y="5" width="18.4" height="14" rx="2.6" {...stroke} />
      <path d="m4.4 7.6 6.3 4.7a2.2 2.2 0 0 0 2.6 0l6.3-4.7" {...stroke} />
    </Svg>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M7.4 3.6h-.9A2.6 2.6 0 0 0 4 6.3c0 7.6 6.1 13.7 13.7 13.7a2.6 2.6 0 0 0 2.6-2.6v-.9a1.3 1.3 0 0 0-1-1.27l-3-.68a1.3 1.3 0 0 0-1.34.5l-.8 1.07a11 11 0 0 1-5.3-5.3l1.07-.8a1.3 1.3 0 0 0 .5-1.35l-.68-3a1.3 1.3 0 0 0-1.27-1Z"
        {...stroke}
      />
    </Svg>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 21s6.8-5.6 6.8-11A6.8 6.8 0 0 0 5.2 10c0 5.4 6.8 11 6.8 11Z" {...stroke} />
      <circle cx="12" cy="9.8" r="2.4" {...stroke} />
    </Svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.3" y="5.2" width="17.4" height="15.5" rx="2.6" {...stroke} />
      <path d="M3.3 9.8h17.4M8.2 3.3v3.4M15.8 3.3v3.4" {...stroke} />
    </Svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m4.8 12.6 4.4 4.3 10-10.4" {...stroke} strokeWidth={2} />
    </Svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.2 4.6 6v6c0 4.3 3 7.6 7.4 8.8 4.4-1.2 7.4-4.5 7.4-8.8V6L12 3.2Z" {...stroke} />
      <path d="m9.1 12.1 2.1 2.1 3.9-4.2" {...stroke} />
    </Svg>
  );
}

export function BoltIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M13.4 2.8 5.6 13.4h4.9l-.9 7.8 7.8-10.6h-4.9l.9-7.8Z" {...stroke} />
    </Svg>
  );
}

export function ChatIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M6.4 4.4h11.2a2.6 2.6 0 0 1 2.6 2.6v6.2a2.6 2.6 0 0 1-2.6 2.6H6.4a2.6 2.6 0 0 1-2.6-2.6V7a2.6 2.6 0 0 1 2.6-2.6Z"
        {...stroke}
      />
      <circle cx="7.7" cy="19.6" r="2.2" fill="currentColor" />
    </Svg>
  );
}

export function GlobeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.8" {...stroke} />
      <path d="M3.2 12h17.6M12 3.2c2.4 2.4 3.6 5.4 3.6 8.8s-1.2 6.4-3.6 8.8c-2.4-2.4-3.6-5.4-3.6-8.8S9.6 5.6 12 3.2Z" {...stroke} />
    </Svg>
  );
}

export function LanguagesIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.4 6.2h8M7.4 4v2.2M9.3 6.2c0 3.4-2 6.2-5.9 7.6M5 10.3c.9 1.9 2.7 3.1 5.3 3.7" {...stroke} />
      <path d="m12.6 20.6 3.8-9.4 3.8 9.4M14.1 17.4h4.6" {...stroke} />
    </Svg>
  );
}

export function ServerIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.4" y="4" width="17.2" height="6" rx="2.2" {...stroke} />
      <rect x="3.4" y="14" width="17.2" height="6" rx="2.2" {...stroke} />
      <path d="M7 7h.01M7 17h.01" {...stroke} strokeWidth={2.4} />
    </Svg>
  );
}

export function DroneIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="9" y="9" width="6" height="6" rx="1.8" {...stroke} />
      <path d="M9.4 9.4 6.2 6.2M14.6 9.4l3.2-3.2M9.4 14.6l-3.2 3.2M14.6 14.6l3.2 3.2" {...stroke} />
      <circle cx="4.6" cy="4.6" r="2" {...stroke} />
      <circle cx="19.4" cy="4.6" r="2" {...stroke} />
      <circle cx="4.6" cy="19.4" r="2" {...stroke} />
      <circle cx="19.4" cy="19.4" r="2" {...stroke} />
    </Svg>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7.5 16.5l9-9M9 7.5h7.5V15" {...stroke} />
    </Svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 12h14M13.5 7l5 5-5 5" {...stroke} />
    </Svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m6.5 9.5 5.5 5.5 5.5-5.5" {...stroke} strokeWidth={1.8} />
    </Svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 7.5h16M4 16.5h16" {...stroke} strokeWidth={1.8} />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" {...stroke} strokeWidth={1.8} />
    </Svg>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9L12 3.5Z" {...stroke} />
      <path d="M18.6 16.4l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9Z" {...stroke} />
    </Svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.8" {...stroke} />
      <path d="M12 7.2V12l3.4 2" {...stroke} />
    </Svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="9.2" cy="8.4" r="3.4" {...stroke} />
      <path d="M3.4 20.2c0-3.2 2.6-5.8 5.8-5.8s5.8 2.6 5.8 5.8" {...stroke} />
      <path d="M16.2 5.4a3.4 3.4 0 0 1 0 6M17.6 14.8a5.8 5.8 0 0 1 3 5.4" {...stroke} />
    </Svg>
  );
}
