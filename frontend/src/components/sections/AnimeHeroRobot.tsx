'use client';

import React, { useEffect, useState } from 'react';

export function AnimeHeroRobot() {
  const [isWelcoming, setIsWelcoming] = useState(true);
  const [isExcited, setIsExcited] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsWelcoming(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const handlePlayfulTap = () => {
    setIsExcited(true);
    setTimeout(() => setIsExcited(false), 1600);
  };

  return (
    <div
      className="pointer-events-none select-none z-[12] absolute bottom-4 right-3 sm:bottom-8 sm:right-6 lg:bottom-14 lg:right-10 xl:right-16"
      aria-hidden="true"
    >
      {/* Horizontal patrol stage: smooth left-to-right and right-to-left movement */}
      <div className={`anime-robot-patrol ${isWelcoming ? 'is-welcoming' : ''}`}>
        {/* Welcome entrance + float/bounce wrapper */}
        <div
          onClick={handlePlayfulTap}
          className={`pointer-events-auto cursor-pointer relative w-24 h-28 sm:w-32 sm:h-36 lg:w-40 lg:h-48 anime-robot-float ${
            isWelcoming ? 'is-welcoming' : ''
          } ${isExcited ? 'is-excited' : ''}`}
          title="Humorphic Companion Unit"
        >
          {/* Floating cybernetic halo / aura */}
          <div className="absolute inset-x-3 top-2 bottom-6 rounded-full bg-[#97D7FF]/15 blur-xl anime-robot-aura" />

          {/* Hovering ground thruster shadow */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 sm:w-20 lg:w-24 h-2.5 rounded-full bg-[#97D7FF]/35 blur-[4px] anime-robot-shadow" />

          {/* Cute Futuristic Anime/Cartoon Robot SVG */}
          <svg
            viewBox="0 0 180 210"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full drop-shadow-[0_10px_22px_rgba(5,19,29,0.7)]"
          >
            <defs>
              <linearGradient id="animeBodyGrad" x1="45" y1="70" x2="135" y2="170" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#4D8DBA" />
                <stop offset="50%" stopColor="#086288" />
                <stop offset="100%" stopColor="#05131D" />
              </linearGradient>
              <linearGradient id="animeHeadGrad" x1="40" y1="20" x2="140" y2="105" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#97D7FF" stopOpacity="0.32" />
                <stop offset="35%" stopColor="#4D8DBA" />
                <stop offset="100%" stopColor="#086288" />
              </linearGradient>
              <linearGradient id="animeVisorGrad" x1="45" y1="42" x2="135" y2="90" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0D2B3E" />
                <stop offset="100%" stopColor="#05131D" />
              </linearGradient>
              <linearGradient id="animeThrusterGrad" x1="90" y1="162" x2="90" y2="195" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFEFC4" />
                <stop offset="55%" stopColor="#97D7FF" />
                <stop offset="100%" stopColor="#086288" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Body + Limbs Group (subtle body rotation & playful gestures) */}
            <g className="anime-robot-body">
              {/* Jetpack / Hover Thruster Plume */}
              <g className="anime-robot-thruster">
                <ellipse cx="74" cy="175" rx="7" ry="15" fill="url(#animeThrusterGrad)" opacity="0.85" />
                <ellipse cx="106" cy="175" rx="7" ry="15" fill="url(#animeThrusterGrad)" opacity="0.85" />
                <ellipse cx="90" cy="178" rx="5" ry="11" fill="#FFEFC4" opacity="0.7" />
              </g>

              {/* Cute Hover Feet / Thruster Pods */}
              <g>
                <rect x="63" y="152" width="20" height="16" rx="8" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="2" />
                <rect x="97" y="152" width="20" height="16" rx="8" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="2" />
                <circle cx="73" cy="160" r="3" fill="#FFEFC4" />
                <circle cx="107" cy="160" r="3" fill="#FFEFC4" />
              </g>

              {/* Left Arm (gentle playful counter-balance sway) */}
              <g className="anime-robot-left-arm">
                <circle cx="52" cy="112" r="7" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="2" />
                <path
                  d="M49 116 C37 124, 34 138, 40 147 C44 152, 52 150, 54 143 C56 135, 57 126, 56 118 Z"
                  fill="url(#animeBodyGrad)"
                  stroke="#97D7FF"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle cx="44" cy="144" r="4.5" fill="#0D2B3E" stroke="#FFEFC4" strokeWidth="1.5" />
              </g>

              {/* Torso Chassis */}
              <rect
                x="56"
                y="98"
                width="68"
                height="58"
                rx="24"
                fill="url(#animeBodyGrad)"
                stroke="#97D7FF"
                strokeWidth="2.2"
              />
              {/* Torso Chest Plate */}
              <rect
                x="67"
                y="108"
                width="46"
                height="34"
                rx="14"
                fill="#05131D"
                stroke="#4D8DBA"
                strokeWidth="1.6"
              />
              {/* Glowing Reactor Heart Core */}
              <circle cx="90" cy="125" r="10" fill="#086288" stroke="#97D7FF" strokeWidth="1.8" />
              <circle cx="90" cy="125" r="5.5" fill="#97D7FF" className="anime-robot-core" />
              <circle cx="90" cy="125" r="2.5" fill="#FFEFC4" />

              {/* Shoulder Collar Ring */}
              <rect x="74" y="92" width="32" height="9" rx="4.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="1.6" />

              {/* Right Arm (Waving to welcome visitors) */}
              <g className="anime-robot-wave-arm">
                {/* Shoulder joint */}
                <circle cx="128" cy="112" r="7.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="2" />
                {/* Upper & lower arm raised in friendly wave */}
                <path
                  d="M130 109 C143 97, 151 82, 148 67 C146 60, 138 60, 135 67 C131 79, 127 91, 124 104 Z"
                  fill="url(#animeBodyGrad)"
                  stroke="#97D7FF"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {/* Articulated Cute Waving Hand */}
                <g className="anime-robot-wave-hand">
                  <circle cx="142" cy="64" r="9.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="2" />
                  {/* Little robotic fingers */}
                  <rect x="134" y="51" width="4.5" height="10" rx="2.2" fill="#4D8DBA" stroke="#97D7FF" strokeWidth="1.2" />
                  <rect x="140" y="49" width="4.5" height="12" rx="2.2" fill="#4D8DBA" stroke="#97D7FF" strokeWidth="1.2" />
                  <rect x="146" y="52" width="4.5" height="9.5" rx="2.2" fill="#4D8DBA" stroke="#97D7FF" strokeWidth="1.2" />
                  {/* Glowing palm emitter */}
                  <circle cx="142" cy="64" r="3.5" fill="#FFEFC4" />
                </g>
              </g>

              {/* Head Group (Natural head movement & looking around) */}
              <g className="anime-robot-head">
                {/* Cute Anime Antenna / Sensor Ears */}
                <g className="anime-robot-antenna">
                  <path d="M54 34 L42 15" stroke="#97D7FF" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="41" cy="13" r="4.5" fill="#FFEFC4" stroke="#086288" strokeWidth="1.5" />
                  <path d="M126 34 L138 15" stroke="#97D7FF" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="139" cy="13" r="4.5" fill="#FFEFC4" stroke="#086288" strokeWidth="1.5" />
                </g>

                {/* Side Headphone / Ear Pods */}
                <rect x="33" y="49" width="11" height="24" rx="5.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="2" />
                <rect x="136" y="49" width="11" height="24" rx="5.5" fill="#0D2B3E" stroke="#97D7FF" strokeWidth="2" />
                <circle cx="38.5" cy="61" r="2.5" fill="#FFEFC4" />
                <circle cx="141.5" cy="61" r="2.5" fill="#FFEFC4" />

                {/* Rounded Futuristic Anime Helmet */}
                <rect
                  x="41"
                  y="28"
                  width="98"
                  height="68"
                  rx="32"
                  fill="url(#animeHeadGrad)"
                  stroke="#97D7FF"
                  strokeWidth="2.4"
                />

                {/* Top Forehead Crest */}
                <path
                  d="M78 30 H102 L97 36 H83 Z"
                  fill="#FFEFC4"
                  opacity="0.9"
                />

                {/* Glossy Dark Visor */}
                <rect
                  x="50"
                  y="40"
                  width="80"
                  height="46"
                  rx="21"
                  fill="url(#animeVisorGrad)"
                  stroke="#4D8DBA"
                  strokeWidth="1.8"
                />

                {/* Visor Glass Reflection */}
                <path
                  d="M58 46 Q90 41 122 46"
                  stroke="#97D7FF"
                  strokeOpacity="0.35"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* Expressive Eyes & Smile Group (looks around + blinks) */}
                <g className="anime-robot-face">
                  {/* Left Anime Eye */}
                  <g className="anime-robot-eye-left">
                    <ellipse cx="72" cy="60" rx="8.5" ry="10.5" fill="#97D7FF" />
                    <ellipse cx="72" cy="61" rx="5" ry="6.5" fill="#05131D" opacity="0.25" />
                    {/* Anime eye sparkles */}
                    <circle cx="69" cy="56" r="3" fill="#FFEFC4" />
                    <circle cx="75" cy="64" r="1.5" fill="#FFFFFF" />
                  </g>

                  {/* Right Anime Eye */}
                  <g className="anime-robot-eye-right">
                    <ellipse cx="108" cy="60" rx="8.5" ry="10.5" fill="#97D7FF" />
                    <ellipse cx="108" cy="61" rx="5" ry="6.5" fill="#05131D" opacity="0.25" />
                    {/* Anime eye sparkles */}
                    <circle cx="105" cy="56" r="3" fill="#FFEFC4" />
                    <circle cx="111" cy="64" r="1.5" fill="#FFFFFF" />
                  </g>

                  {/* Cute Blush Cheeks */}
                  <ellipse cx="59" cy="70" rx="4.5" ry="2.2" fill="#FFEFC4" opacity="0.45" />
                  <ellipse cx="121" cy="70" rx="4.5" ry="2.2" fill="#FFEFC4" opacity="0.45" />

                  {/* Friendly Happy Smile */}
                  <path
                    d="M83 71 Q90 77 97 71"
                    stroke="#FFEFC4"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
