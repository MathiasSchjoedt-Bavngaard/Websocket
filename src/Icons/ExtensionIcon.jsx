import React from 'react';

const ExtensionIcon = ({
  size = 512,
  backgroundColor = "#0f172a",
  accentColor = "#c8102e",
  primaryColor = "#f8fafc",
  className = "",
  style = {},
  ...props
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      {...props}
    >
      <defs>
        <linearGradient id="wsDkBg" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor={backgroundColor} />
        </linearGradient>
      </defs>

      {/* Rounded square background */}
      <rect width="512" height="512" rx="104" fill="url(#wsDkBg)" />

      {/* Subtle Nordic cross accent bars in Dannebrog crimson */}
      <rect x="164" y="0" width="44" height="512" fill={accentColor} fillOpacity="0.22" />
      <rect x="0" y="234" width="512" height="44" fill={accentColor} fillOpacity="0.22" />

      {/* Crisp crimson border ring */}
      <rect
        x="14"
        y="14"
        width="484"
        height="484"
        rx="92"
        stroke={accentColor}
        strokeWidth="16"
        strokeOpacity="0.85"
      />

      {/* Bidirectional WebSocket pulse wave */}
      <path
        d="M84 256H146L190 144L256 368L318 188L362 256H428"
        stroke={primaryColor}
        strokeWidth="34"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Dannebrog crimson endpoint nodes */}
      <circle cx="84" cy="256" r="24" fill={accentColor} stroke={primaryColor} strokeWidth="10" />
      <circle cx="428" cy="256" r="24" fill={accentColor} stroke={primaryColor} strokeWidth="10" />
    </svg>
  );
};

export default ExtensionIcon;
