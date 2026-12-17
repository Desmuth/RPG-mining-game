import React from 'react';

export function ForgeCrestSvg({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {/* Dark shield outline */}
      <path
        d="M5 4h22v12c0 6-11 12-11 12S5 22 5 16V4z"
        fill="#241c24"
        stroke="#f59e0b"
        strokeWidth="2"
      />
      {/* Ember glow behind anvil */}
      <circle cx="16" cy="14" r="7" fill="#ea580c" opacity="0.28" />
      {/* Pixel Anvil */}
      <path
        d="M8 12h16v3h-3v2h-3v3h3v2H11v-2h3v-3h-3v-2H8v-3z"
        fill="#cbd5e1"
        stroke="#0f0c12"
        strokeWidth="1"
      />
      {/* Crossed Hammer */}
      <path d="M13 6h6v3h-2v4h-2V9h-2V6z" fill="#fbbf24" stroke="#0f0c12" strokeWidth="1" />
    </svg>
  );
}

export function SwordIcon({
  color = '#cbd5e1',
  accent = '#f8fafc',
  className = 'w-6 h-6',
}: {
  color?: string;
  accent?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {/* Tapered blade with sharp point, crossguard & grip */}
      <path
        d="M21 3l-4.5 1.2L9 11.7l-1.8-1.8-1.6 1.6 1.9 1.9-3.5 3.5 2.1 2.1 3.5-3.5 1.9 1.9 1.6-1.6-1.8-1.8 7.5-7.5L21 3z"
        fill={color}
        stroke="#120d10"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Metallic edge bevel up to the sharp point */}
      <path d="M19.8 4.2L10.5 13.5" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
      {/* Glint star near blade point */}
      <path d="M17.5 3.5v3M16 5h3" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function PickaxeIcon({
  color = '#94a3b8',
  accent = '#e2e8f0',
  className = 'w-6 h-6',
}: {
  color?: string;
  accent?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M4 20l9-9"
        stroke="#a16207"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M7 5c5 0 10 3 12 8l-3 1c-1.5-3.5-5-5.5-9-6V5z"
        fill={color}
        stroke="#120d10"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9 6.5c3.5.5 6.5 2.5 8 5.5" stroke={accent} strokeWidth="1.3" fill="none" />
    </svg>
  );
}

export function ArmorIcon({
  color = '#7c4d34',
  accent = '#f59e0b',
  className = 'w-6 h-6',
}: {
  color?: string;
  accent?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M7 4l5 2 5-2 3 4-2 3v9H6v-9L4 8l3-4z"
        fill={color}
        stroke="#120d10"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.3" fill={accent} stroke="#120d10" strokeWidth="1" />
    </svg>
  );
}

export function OreGemIcon({
  color,
  highlight,
  className = 'w-4 h-4',
}: {
  color: string;
  highlight: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <polygon
        points="5,2 11,2 14,6 12,13 4,13 2,6"
        fill={color}
        stroke="#120d10"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon points="5,3 9,3 7,7 4,6" fill={highlight} />
    </svg>
  );
}

export function AlloyIngotIcon({
  color,
  highlight,
  className = 'w-4 h-4',
}: {
  color: string;
  highlight: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <polygon
        points="2,9 5,4 13,4 14,9 11,13 3,13"
        fill={color}
        stroke="#120d10"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon points="5,5 12,5 11,8 4,8" fill={highlight} />
    </svg>
  );
}

export function ElementGemIcon({
  color,
  highlight,
  evolved = false,
  className = 'w-5 h-5',
}: {
  color: string;
  highlight: string;
  evolved?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      {evolved && (
        <>
          <polygon
            points="8,0 15.5,6 8,16 0.5,6"
            fill="none"
            stroke="#fef08a"
            strokeWidth="1.2"
          />
          <rect x="7" y="0" width="2" height="2" fill="#ffffff" />
          <rect x="0" y="5" width="2" height="2" fill="#fef08a" />
          <rect x="14" y="5" width="2" height="2" fill="#fef08a" />
        </>
      )}
      <polygon
        points="8,1 14,6 8,15 2,6"
        fill={color}
        stroke="#120d10"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon points="8,2 11,6 8,9 5,6" fill={highlight} />
    </svg>
  );
}

export function EssenceOrbIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <circle
        cx="8"
        cy="8"
        r="5.5"
        fill="#a855f7"
        stroke="#120d10"
        strokeWidth="1.5"
      />
      <circle cx="6.5" cy="6.5" r="2" fill="#f0abfc" />
    </svg>
  );
}

export function HeartPixelIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path
        d="M4.5 2.5C2.6 2.5 1.5 4 1.5 5.8c0 3.3 6.5 7.7 6.5 7.7s6.5-4.4 6.5-7.7c0-1.8-1.1-3.3-3-3.3-1.4 0-2.7.8-3.5 2-.8-1.2-2.1-2-3.5-2z"
        fill="#ef4444"
        stroke="#120d10"
        strokeWidth="1.4"
      />
      <rect x="4" y="4.5" width="2" height="2" fill="#fca5a5" />
    </svg>
  );
}
