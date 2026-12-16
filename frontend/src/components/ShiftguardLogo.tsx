interface LogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

export function ShiftguardLogo({ size = 36, animated = false, className = "" }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="16" fill="#1D5B47" />
      <path
        d="M32 10L50 17.5V31.5C50 42.8 42.3 51.6 32 55C21.7 51.6 14 42.8 14 31.5V17.5L32 10Z"
        fill="#F6F2E9"
        fillOpacity="0.14"
        stroke="#F6F2E9"
        strokeWidth="2.6"
        strokeLinejoin="round"
        className={animated ? "sg-anim-shield" : undefined}
      />
      <path
        d="M21 35.5L28 28.5L33 33.5L43 23"
        stroke="#F6F2E9"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? "sg-anim-pulse" : undefined}
      />
      <circle cx="43" cy="23" r="3.6" fill="#D97742" />
    </svg>
  );
}
