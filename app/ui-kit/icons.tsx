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

export function GithubIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </Svg>
  );
}

export function LinkedinIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect height={12} width={4} x={2} y={9} />
      <circle cx={4} cy={4} r={2} />
    </Svg>
  );
}

export function WhatsappIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M21 11.5A8.5 8.5 0 0 1 8.4 18.8L3.5 20.5l1.7-4.8A8.5 8.5 0 1 1 21 11.5z" />
      <path d="M8.8 8.5c-.5 3 2.2 6.2 5.3 6.6.9.1 1.6-.4 1.7-1.3v-.4c0-.5-.4-.9-.9-1l-1.2-.3c-.4-.1-.8.1-1 .5l-.2.4a5.2 5.2 0 0 1-2-2l.4-.2c.4-.2.6-.6.5-1l-.3-1.2c-.1-.5-.5-.9-1-.8h-.4c-.6.1-1 .8-.9 1.7z" />
    </Svg>
  );
}

export function TelegramIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M21.5 4.2 3 11.3c-.7.3-.7 1.2.1 1.4l4.5 1.5 1.7 5c.2.7 1.1.8 1.5.2l2.4-3.1 4.5 3.3c.6.4 1.4 0 1.5-.7z" />
      <path d="M7.6 14.2 18.6 6.6" />
    </Svg>
  );
}

export function PortraitIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx={12} cy={9} r={3.5} />
      <path d="M5 20c1.2-3.2 3.8-4.8 7-4.8s5.8 1.6 7 4.8" />
    </Svg>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}
