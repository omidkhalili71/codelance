import type { ReactNode } from "react";

type IconProps = { className?: string };

function Svg({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      aria-hidden
      className={className}
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
      viewBox="0 0 24 24"
    >
      {children}
    </svg>
  );
}

export function WindowIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect height={14} rx={2.5} width={18} x={3} y={5} />
      <path d="M3 9.5h18" />
      <path d="M6.5 7.25h.01M9 7.25h.01" />
    </Svg>
  );
}

export function FrameIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M6 3v18M18 3v18M3 6h18M3 18h18" />
      <rect height={7} rx={1} width={7} x={8.5} y={8.5} />
    </Svg>
  );
}

export function GaugeIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 18a8 8 0 1 1 16 0" />
      <path d="M12 18l4.5-5" />
      <path d="M12 18h.01" />
    </Svg>
  );
}

export function LanguagesIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 6h9M8.5 4v2M11 6c-.7 4.5-3.4 7.5-7 9" />
      <path d="M6.5 11.5c1.4 2 3.3 3.4 5.5 4" />
      <path d="M13 20l4-9 4 9M14.6 17.2h4.8" />
    </Svg>
  );
}
