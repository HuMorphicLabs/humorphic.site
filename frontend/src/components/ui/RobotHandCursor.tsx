'use client';

import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR = [
  'a',
  'button',
  '[role="button"]',
  'input[type="submit"]',
  'input[type="button"]',
  'input[type="checkbox"]',
  'input[type="radio"]',
  'select',
  'label[for]',
  '[data-interactive="true"]',
  '.cursor-pointer',
].join(', ');

interface TouchPulse {
  id: number;
  x: number;
  y: number;
}

export function RobotHandCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ x: -120, y: -120 });
  const targetRef = useRef({ x: -120, y: -120 });
  const rafRef = useRef<number | null>(null);
  const isVisibleRef = useRef(false);
  const pulseIdRef = useRef(0);

  const [enabled, setEnabled] = useState(false);
  const [isTouchMode, setIsTouchMode] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [touchPulses, setTouchPulses] = useState<TouchPulse[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateCapabilities = () => {
      const isFine = finePointerMq.matches;
      setEnabled(isFine);
      setIsTouchMode(!isFine);
      setPrefersReducedMotion(reducedMotionMq.matches);

      if (isFine) {
        document.documentElement.classList.add('has-robot-cursor');
      } else {
        document.documentElement.classList.remove('has-robot-cursor');
      }
    };

    updateCapabilities();
    finePointerMq.addEventListener('change', updateCapabilities);
    reducedMotionMq.addEventListener('change', updateCapabilities);

    return () => {
      document.documentElement.classList.remove('has-robot-cursor');
      finePointerMq.removeEventListener('change', updateCapabilities);
      reducedMotionMq.removeEventListener('change', updateCapabilities);
    };
  }, []);

  // Touch ripple interaction for mobile / tablet devices
  useEffect(() => {
    if (!isTouchMode || prefersReducedMotion) return;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const id = ++pulseIdRef.current;
      setTouchPulses((prev) => [...prev.slice(-3), { id, x: touch.clientX, y: touch.clientY }]);
      setTimeout(() => {
        setTouchPulses((prev) => prev.filter((p) => p.id !== id));
      }, 550);
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    return () => window.removeEventListener('touchstart', handleTouchStart);
  }, [isTouchMode, prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const checkInteractive = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      if (target.closest(INTERACTIVE_SELECTOR)) return true;
      const computed = window.getComputedStyle(target).cursor;
      return computed === 'pointer';
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        document.documentElement.classList.remove('has-robot-cursor');
        setEnabled(false);
        setIsTouchMode(true);
        return;
      }

      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;

      if (!isVisibleRef.current) {
        posRef.current.x = e.clientX;
        posRef.current.y = e.clientY;
        isVisibleRef.current = true;
        setIsVisible(true);
      }

      setIsHovering(checkInteractive(e.target));
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      setIsClicking(true);
    };

    const handlePointerUp = () => {
      setIsClicking(false);
    };

    const handleMouseLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
      setIsHovering(false);
      setIsClicking(false);
    };

    const lerpFactor = prefersReducedMotion ? 1 : 0.28;

    const animate = () => {
      const dx = targetRef.current.x - posRef.current.x;
      const dy = targetRef.current.y - posRef.current.y;

      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        posRef.current.x += dx * lerpFactor;
        posRef.current.y += dy * lerpFactor;
      } else {
        posRef.current.x = targetRef.current.x;
        posRef.current.y = targetRef.current.y;
      }

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`;
      }

      rafRef.current = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    rafRef.current = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [enabled, prefersReducedMotion]);

  if (isTouchMode) {
    return (
      <div className="fixed inset-0 pointer-events-none z-[99998]" aria-hidden="true">
        {touchPulses.map((pulse) => (
          <span
            key={pulse.id}
            className="robot-touch-pulse"
            style={{
              left: `${pulse.x}px`,
              top: `${pulse.y}px`,
            }}
          />
        ))}
      </div>
    );
  }

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`robot-cursor-root ${isVisible ? 'opacity-100' : 'opacity-0'}`}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 99999,
        pointerEvents: 'none',
        willChange: 'transform',
        transition: 'opacity 150ms ease',
      }}
    >
      {/* Fingertip click shockwave feedback */}
      <span
        className={`robot-cursor-ripple ${isClicking ? 'is-clicking' : ''} ${
          isHovering ? 'is-hovering' : ''
        }`}
      />

      {/* Slightly Oversized Realistic Mechanical Robot Hand (48x48) */}
      <div
        className={`robot-cursor-hand ${isHovering ? 'is-hovering' : ''} ${
          isClicking ? 'is-clicking' : ''
        }`}
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="robot-cursor-svg"
        >
          <defs>
            <linearGradient id="mechMetalMain" x1="6" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="30%" stopColor="#4D8DBA" />
              <stop offset="70%" stopColor="#086288" />
              <stop offset="100%" stopColor="#05131D" />
            </linearGradient>
            <linearGradient id="mechSteelPlate" x1="12" y1="18" x2="34" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="50%" stopColor="#4D8DBA" />
              <stop offset="100%" stopColor="#0D2B3E" />
            </linearGradient>
            <linearGradient id="mechFingerSeg" x1="8" y1="6" x2="22" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="45%" stopColor="#97D7FF" />
              <stop offset="100%" stopColor="#086288" />
            </linearGradient>
            <filter id="robotCursorGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.2" floodColor="#97D7FF" floodOpacity="0.8" />
            </filter>
          </defs>

          {/* Subtle energy aura behind fingertip */}
          <circle
            cx="7.5"
            cy="6.5"
            r={isHovering ? 5.8 : 3.5}
            fill={isHovering ? '#FFEFC4' : '#97D7FF'}
            fillOpacity={isHovering ? 0.42 : 0.24}
            className="transition-all duration-200"
          />

          <g filter="url(#robotCursorGlow)">
            {/* Primary Articulated Index Finger (Tip at ~7, 6) */}
            <g
              style={{
                transformOrigin: '15px 19px',
                transform: isClicking ? 'rotate(-8deg) scale(0.95)' : isHovering ? 'rotate(-3deg)' : 'rotate(0deg)',
                transition: 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Distal & Proximal Phalanx */}
              <path
                d="M7 5.5C5.8 6.4 6 8.6 7.3 10.6L14.2 21L18.8 18.2L11.8 7.6C10.4 5.5 8.2 4.6 7 5.5Z"
                fill="url(#mechFingerSeg)"
                stroke="#97D7FF"
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              {/* Metallic Finger Armor Bands */}
              <line x1="9.2" y1="11.2" x2="12.6" y2="9.1" stroke="#05131D" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="11.8" y1="15.2" x2="15.4" y2="13.0" stroke="#05131D" strokeWidth="1.4" strokeLinecap="round" />
              {/* Fingertip precision emitter */}
              <circle cx="8.2" cy="7.2" r="1.7" fill={isHovering ? '#FFEFC4' : '#97D7FF'} />
              {/* Knuckle servo pin */}
              <circle cx="14.2" cy="16.4" r="1.45" fill="#FFEFC4" stroke="#05131D" strokeWidth="0.6" />
            </g>

            {/* Articulated Middle, Ring & Pinky Metallic Fingers */}
            <g
              style={{
                transformOrigin: '22px 23px',
                transform: isClicking
                  ? 'scale(0.76) translate(2.5px, 3.5px) rotate(18deg)'
                  : isHovering
                  ? 'scale(0.84) translate(1.8px, 2.5px) rotate(12deg)'
                  : 'scale(1)',
                transition: 'transform 170ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Middle finger */}
              <path
                d="M19 18.2L17.4 11.8C17 10.3 18.4 9.2 19.9 9.8C21.1 10.3 21.8 11.5 22.2 13.1L23.5 18.8"
                fill="url(#mechMetalMain)"
                stroke="#97D7FF"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="20.4" cy="14.2" r="1.1" fill="#FFEFC4" />

              {/* Ring finger */}
              <path
                d="M23.7 19.2L23.4 13.8C23.3 12.4 24.7 11.6 26 12.3C27 12.8 27.4 14 27.5 15.4L27.8 20.6"
                fill="url(#mechMetalMain)"
                stroke="#4D8DBA"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="25.5" cy="15.8" r="1" fill="#97D7FF" />

              {/* Pinky finger */}
              <path
                d="M28 21L28.7 16.6C28.9 15.5 30.1 15 31.1 15.7C31.9 16.2 32.1 17.3 31.9 18.5L31.4 23.2"
                fill="url(#mechMetalMain)"
                stroke="#4D8DBA"
                strokeWidth="1.15"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Mechanical Thumb */}
            <g
              style={{
                transformOrigin: '16px 26px',
                transform: isHovering ? 'rotate(8deg)' : 'rotate(0deg)',
                transition: 'transform 160ms ease',
              }}
            >
              <path
                d="M14.2 23.4L9.8 22.8C8.3 22.6 7.4 23.8 7.8 25.1C8.2 26.3 9.6 27.1 11.5 27.5L16.6 28.8"
                fill="url(#mechMetalMain)"
                stroke="#97D7FF"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="11.2" cy="25.2" r="1.1" fill="#FFEFC4" />
            </g>

            {/* Main Mechanical Palm Chassis */}
            <path
              d="M14.2 20.8L19.2 18L28.2 20.4C30.8 21.2 32.2 23.4 31.6 26.2L30 33.2C29.4 35.6 27.5 37.3 25 37.7L20 38.5C17.3 38.9 14.9 37.3 14.2 34.6L12.8 28.8C12.3 26 12.7 22.5 14.2 20.8Z"
              fill="url(#mechMetalMain)"
              stroke="#97D7FF"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />

            {/* Brushed Silver Dorsal Armor Plate */}
            <path
              d="M17.5 23.8L26.1 24.7C27.1 24.8 27.7 25.7 27.5 26.6L26.5 31.3C26.3 32.2 25.5 32.9 24.5 33L19.2 33.4C18.2 33.5 17.3 32.8 17.1 31.8L16.2 25.5C16.1 24.5 16.7 23.7 17.5 23.8Z"
              fill="#05131D"
              stroke="url(#mechSteelPlate)"
              strokeWidth="1.15"
            />

            {/* Hydraulic Circuit Lines */}
            <line x1="18.2" y1="28.5" x2="25.6" y2="28.5" stroke="#4D8DBA" strokeWidth="0.9" strokeDasharray="1.5 1.5" />

            {/* Glowing Cybernetic Palm Core */}
            <circle
              cx="21.8"
              cy="28.6"
              r={isHovering ? 2.8 : 2.2}
              fill={isHovering ? '#FFEFC4' : '#97D7FF'}
              className="transition-all duration-200"
            />
            <circle cx="21.8" cy="28.6" r="1" fill="#05131D" />

            {/* Mechanical Wrist Servo Cuff */}
            <rect
              x="17.5"
              y="37.8"
              width="10.5"
              height="4.4"
              rx="1.6"
              transform="rotate(-8 17.5 37.8)"
              fill="#0D2B3E"
              stroke="#97D7FF"
              strokeWidth="1.2"
            />
            <line x1="20.4" y1="39.5" x2="25.5" y2="38.8" stroke="#FFEFC4" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}
