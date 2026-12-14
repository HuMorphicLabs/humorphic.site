'use client';

import React from 'react';

export interface MiniRobotSvgProps {
  variant?: 'scout' | 'buddy' | 'walker' | 'jumper';
  waving?: boolean;
  walking?: boolean;
  eyeOffset?: { x: number; y: number };
  className?: string;
}

export function MiniRobotSvg({
  variant = 'scout',
  waving = true,
  walking = false,
  eyeOffset = { x: 0, y: 0 },
  className = 'w-14 h-16',
}: MiniRobotSvgProps) {
  const accentColor =
    variant === 'buddy'
      ? '#FFEFC4'
      : variant === 'jumper'
      ? '#97D7FF'
      : variant === 'walker'
      ? '#38BDF8'
      : '#97D7FF';

  return (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id={`miniMetal-${variant}`} x1="15" y1="10" x2="85" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="35%" stopColor="#4D8DBA" />
          <stop offset="80%" stopColor="#086288" />
          <stop offset="100%" stopColor="#05131D" />
        </linearGradient>
        <linearGradient id={`miniVisor-${variant}`} x1="26" y1="26" x2="74" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D2B3E" />
          <stop offset="100%" stopColor="#03071E" />
        </linearGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="50" cy="113" rx="22" ry="4" fill="#97D7FF" fillOpacity="0.22" />

      {/* Articulated Legs */}
      <g className={walking ? 'mini-robot-legs-walk' : ''}>
        {/* Left Leg */}
        <g className={walking ? 'mini-robot-leg-l' : ''}>
          <rect x="34" y="88" width="11" height="17" rx="5.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="1.6" />
          <rect x="31" y="101" width="15" height="7" rx="3.5" fill={`url(#miniMetal-${variant})`} stroke="#97D7FF" strokeWidth="1.4" />
        </g>
        {/* Right Leg */}
        <g className={walking ? 'mini-robot-leg-r' : ''}>
          <rect x="55" y="88" width="11" height="17" rx="5.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="1.6" />
          <rect x="54" y="101" width="15" height="7" rx="3.5" fill={`url(#miniMetal-${variant})`} stroke="#97D7FF" strokeWidth="1.4" />
        </g>
      </g>

      {/* Left Arm */}
      <g className="mini-robot-arm-l">
        <circle cx="24" cy="65" r="4.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="1.5" />
        <rect x="16" y="66" width="9" height="19" rx="4.5" fill={`url(#miniMetal-${variant})`} stroke="#97D7FF" strokeWidth="1.5" />
      </g>

      {/* Right Arm (Waving or idle) */}
      <g className={waving ? 'mini-robot-arm-wave' : 'mini-robot-arm-r'}>
        <circle cx="76" cy="65" r="4.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="1.5" />
        <rect
          x="75"
          y={waving ? '44' : '66'}
          width="9"
          height="21"
          rx="4.5"
          fill={`url(#miniMetal-${variant})`}
          stroke="#97D7FF"
          strokeWidth="1.5"
        />
        <circle cx="79.5" cy={waving ? '44' : '86'} r="3.8" fill={accentColor} stroke="#05131D" strokeWidth="1" />
      </g>

      {/* Metallic 3D Torso */}
      <rect
        x="28"
        y="57"
        width="44"
        height="34"
        rx="13"
        fill={`url(#miniMetal-${variant})`}
        stroke="#97D7FF"
        strokeWidth="1.8"
      />
      <rect x="35" y="64" width="30" height="20" rx="8" fill="#05131D" stroke="#4D8DBA" strokeWidth="1.2" />
      {/* Glowing Core */}
      <circle cx="50" cy="74" r="5.5" fill={accentColor} className="anime-robot-core" />
      <circle cx="50" cy="74" r="2.2" fill="#05131D" />

      {/* Articulated Head */}
      <g className="mini-robot-head">
        {/* Antenna */}
        <line x1="50" y1="16" x2="50" y2="7" stroke="#97D7FF" strokeWidth="2" strokeLinecap="round" />
        <circle cx="50" cy="6" r="3.5" fill="#FFEFC4" stroke="#086288" strokeWidth="1.2" />

        {/* Ear Pods */}
        <rect x="17" y="30" width="7" height="16" rx="3.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="1.5" />
        <rect x="76" y="30" width="7" height="16" rx="3.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="1.5" />

        {/* Helmet */}
        <rect
          x="22"
          y="16"
          width="56"
          height="40"
          rx="18"
          fill={`url(#miniMetal-${variant})`}
          stroke="#97D7FF"
          strokeWidth="2"
        />
        {/* Visor */}
        <rect
          x="28"
          y="24"
          width="44"
          height="24"
          rx="11"
          fill={`url(#miniVisor-${variant})`}
          stroke="#4D8DBA"
          strokeWidth="1.4"
        />
        {/* Eyes (can track cursor!) */}
        <g
          style={{
            transform: `translate3d(${eyeOffset.x}px, ${eyeOffset.y}px, 0)`,
            transition: 'transform 120ms ease-out',
          }}
        >
          <ellipse cx="40" cy="35" rx="4.5" ry="5.5" fill={accentColor} className="mini-robot-eye" />
          <ellipse cx="60" cy="35" rx="4.5" ry="5.5" fill={accentColor} className="mini-robot-eye" />
          <circle cx="38.5" cy="33" r="1.6" fill="#FFFFFF" />
          <circle cx="58.5" cy="33" r="1.6" fill="#FFFFFF" />
        </g>
        {/* Happy Smile */}
        <path d="M45 42 Q50 45.5 55 42" stroke="#FFEFC4" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}
