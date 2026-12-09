import React from 'react';

interface EarthGlobeLogoProps {
  className?: string;
  glow?: boolean;
}

export default function EarthGlobeLogo({ className = 'w-10 h-10', glow = true }: EarthGlobeLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} ${glow ? 'drop-shadow-[0_4px_12px_rgba(14,165,233,0.4)]' : ''} shrink-0`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Logo Mestre das Bandeiras"
    >
      <defs>
        <radialGradient id="oceanGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="45%" stopColor="#0284C7" />
          <stop offset="88%" stopColor="#0369A1" />
          <stop offset="100%" stopColor="#0C4A6E" />
        </radialGradient>
        <linearGradient id="landGrad" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <radialGradient id="specularShine" cx="30%" cy="25%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <clipPath id="globeSphereClip">
          <circle cx="32" cy="32" r="26" />
        </clipPath>
      </defs>

      <circle cx="32" cy="32" r="29" stroke="#38BDF8" strokeOpacity="0.28" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="26" fill="url(#oceanGrad)" />

      <g clipPath="url(#globeSphereClip)">
        <ellipse cx="32" cy="32" rx="13" ry="26" stroke="#BAE6FD" strokeOpacity="0.22" strokeWidth="1" />
        <ellipse cx="32" cy="32" rx="22" ry="26" stroke="#BAE6FD" strokeOpacity="0.16" strokeWidth="1" />
        <path d="M6 23H58M6 32H58M6 41H58" stroke="#BAE6FD" strokeOpacity="0.2" strokeWidth="1" />

        <path d="M11 14C14 11 20 11 23 14C25 16 24 20 22 22C20 24 21 26 19 28C17 29 14 27 12 24C10 21 9 17 11 14Z" fill="url(#landGrad)" />
        <path d="M21 31C24 30 28 33 29 37C30 41 27 47 24 51C22 53 20 51 19 47C18 43 18 37 19 34C19.5 32.5 20 31.5 21 31Z" fill="url(#landGrad)" />
        <path d="M36 12C40 10 47 11 51 15C53 17 52 21 48 22C45 23 43 21 40 22C37 23 35 20 35 17C35 15 35 13 36 12Z" fill="url(#landGrad)" />
        <path d="M36 25C40 24 46 25 49 29C51 32 50 38 47 42C45 45 42 47 40 45C38 43 38 38 36 35C34 32 33 27 36 25Z" fill="url(#landGrad)" />
        <path d="M25 8C27 7 31 7 32 9C33 11 30 12 28 12C26 12 24 10 25 8Z" fill="url(#landGrad)" />

        <circle cx="32" cy="32" r="26" fill="url(#specularShine)" />
        <path d="M15 52C24 58 42 57 51 47C57 40 59 29 55 20C57 31 52 44 41 50C32 55 22 55 15 52Z" fill="#082F49" fillOpacity="0.38" />
      </g>

      <circle cx="32" cy="32" r="26" stroke="#7DD3FC" strokeOpacity="0.45" strokeWidth="1.25" />
    </svg>
  );
}
