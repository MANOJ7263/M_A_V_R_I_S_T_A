// Inline SVG logo component for Mavrista Technologies
// Uses the brand colours: teal (#0EA5E9), indigo/navy (#0F1B3C), violet gradient

interface MavristaLogoProps {
  /** Show just the M icon without the text wordmark */
  iconOnly?: boolean;
  /** Height in pixels — width scales proportionally */
  height?: number;
  /** Override text colour for the wordmark (default: inherited / dark navy) */
  textColor?: string;
  /** For use on dark backgrounds — flips wordmark to white */
  light?: boolean;
  className?: string;
}

export function MavristaLogo({
  iconOnly = false,
  height = 40,
  light = false,
  className = "",
}: MavristaLogoProps) {
  const textFill = light ? "#ffffff" : "#0F1B3C";
  const techFill = light ? "#67e8f9" : "#0ea5e9";

  if (iconOnly) {
    return (
      <svg
        width={height}
        height={height}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mavrista Technologies icon"
        className={className}
        role="img"
      >
        <defs>
          <linearGradient id="mIconGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
          <linearGradient id="swooshGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        {/* Swoosh orbit */}
        <ellipse cx="22" cy="26" rx="18" ry="8" stroke="url(#swooshGrad)" strokeWidth="2" fill="none" strokeDasharray="0" transform="rotate(-15 22 26)" />
        {/* M letterform */}
        <path
          d="M8 36V14l10 13 10-13v22"
          stroke="url(#mIconGrad)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Circuit dots */}
        <circle cx="38" cy="10" r="2" fill="#06b6d4" />
        <circle cx="34" cy="7" r="1.5" fill="#6366f1" />
        <circle cx="42" cy="14" r="1.5" fill="#8b5cf6" />
        <line x1="28" y1="14" x2="36" y2="10" stroke="#06b6d4" strokeWidth="1.2" />
        <line x1="36" y1="10" x2="38" y2="10" stroke="#06b6d4" strokeWidth="1.2" />
        <line x1="36" y1="10" x2="34" y2="7" stroke="#6366f1" strokeWidth="1.2" />
        <line x1="36" y1="10" x2="42" y2="14" stroke="#8b5cf6" strokeWidth="1.2" />
      </svg>
    );
  }

  const iconH = height;
  const totalWidth = iconH * 4.4; // approximate aspect ratio

  return (
    <svg
      width={totalWidth}
      height={iconH}
      viewBox="0 0 210 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mavrista Technologies"
      className={className}
      role="img"
    >
      <defs>
        <linearGradient id="mGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="50%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id="swooshGradH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="techTextGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>

      {/* ── Icon area (0–52px) ── */}
      {/* Swoosh orbit */}
      <ellipse cx="22" cy="26" rx="18" ry="8" stroke="url(#swooshGradH)" strokeWidth="2" fill="none" transform="rotate(-15 22 26)" />
      {/* M letterform */}
      <path
        d="M8 36V14l10 13 10-13v22"
        stroke="url(#mGrad)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Circuit dots */}
      <circle cx="38" cy="10" r="2" fill="#06b6d4" />
      <circle cx="34" cy="7" r="1.5" fill="#6366f1" />
      <circle cx="42" cy="14" r="1.5" fill="#8b5cf6" />
      <line x1="28" y1="14" x2="36" y2="10" stroke="#06b6d4" strokeWidth="1.2" />
      <line x1="36" y1="10" x2="38" y2="10" stroke="#06b6d4" strokeWidth="1.2" />
      <line x1="36" y1="10" x2="34" y2="7" stroke="#6366f1" strokeWidth="1.2" />
      <line x1="36" y1="10" x2="42" y2="14" stroke="#8b5cf6" strokeWidth="1.2" />

      {/* ── Wordmark ── */}
      {/* "Mavrista" — bold, dark */}
      <text
        x="52"
        y="29"
        fontFamily="'Space Grotesk', 'Inter', sans-serif"
        fontWeight="700"
        fontSize="20"
        fill={textFill}
        letterSpacing="-0.5"
      >
        Mavrist
      </text>
      {/* The "a" is gradient */}
      <text
        x="138"
        y="29"
        fontFamily="'Space Grotesk', 'Inter', sans-serif"
        fontWeight="700"
        fontSize="20"
        fill="url(#techTextGrad)"
        letterSpacing="-0.5"
      >
        a
      </text>

      {/* "TECHNOLOGIES" — small, gradient, below */}
      {/* Left dash */}
      <line x1="52" y1="36" x2="62" y2="36" stroke="url(#techTextGrad)" strokeWidth="1.2" />
      <text
        x="65"
        y="40"
        fontFamily="'IBM Plex Sans', 'Inter', sans-serif"
        fontWeight="600"
        fontSize="7.5"
        fill={techFill}
        letterSpacing="2.5"
      >
        TECHNOLOGIES
      </text>
      {/* Right dash */}
      <line x1="157" y1="36" x2="167" y2="36" stroke="url(#techTextGrad)" strokeWidth="1.2" />
    </svg>
  );
}
