'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Lightfall from '@/components/ui/Lightfall';
import { useTheme } from '@/context/ThemeContext';

const WELCOME_MESSAGE = 'WELCOME TO OUR ROBOT WORLD 🤖';
const INTRO_STORAGE_KEY = 'humorphic_intro_seen_v1';

export interface GradientAsciiIntroProps {
  onComplete?: () => void;
}

export function GradientAsciiIntro({ onComplete }: GradientAsciiIntroProps = {}) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const startTimeRef = useRef<number>(0);

  const [shouldShow, setShouldShow] = useState(false);
  const [showText, setShowText] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const [typedWelcome, setTypedWelcome] = useState('');

  // Notify parent component when intro finishes
  useEffect(() => {
    if (isDone) {
      onComplete?.();
    }
  }, [isDone, onComplete]);

  // Initialize intro display
  useEffect(() => {
    try {
      const search = window.location.search;
      void search.includes('intro');
      void sessionStorage.getItem(INTRO_STORAGE_KEY);
    } catch {
      // Ignore sessionStorage restrictions
    }
    setShouldShow(true);
  }, []);

  // Listen for programmatic replay events: window.dispatchEvent(new CustomEvent('replay-intro'))
  useEffect(() => {
    const handleReplay = () => {
      setIsDone(false);
      setIsExiting(false);
      setShowText(false);
      setTypedWelcome('');
      setProgress(0);
      setShouldShow(true);
      startTimeRef.current = performance.now();
    };

    if (typeof window !== 'undefined') {
      (window as unknown as { replayIntro: () => void }).replayIntro = () => {
        window.dispatchEvent(new CustomEvent('replay-intro'));
      };
    }

    window.addEventListener('replay-intro', handleReplay);
    return () => window.removeEventListener('replay-intro', handleReplay);
  }, []);

  // Body scroll lock while intro is active
  useEffect(() => {
    if (shouldShow && !isDone) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [shouldShow, isDone]);

  // Handle immediate dismissal (Skip / Esc key)
  const handleSkip = useCallback(() => {
    if (isExiting || isDone) return;
    setIsExiting(true);
    setTimeout(() => {
      setIsDone(true);
    }, 700);
  }, [isExiting, isDone]);

  // Keyboard shortcut listener (Escape, Space, Enter skips)
  useEffect(() => {
    if (!shouldShow || isDone) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shouldShow, isDone, handleSkip]);

  // Main Intro Sequence & Progress Timers
  useEffect(() => {
    if (!shouldShow || isDone) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setShowText(true);
      setTypedWelcome(WELCOME_MESSAGE);
      setProgress(100);
      const reducedTimer = setTimeout(() => {
        handleSkip();
      }, 1200);
      return () => clearTimeout(reducedTimer);
    }

    startTimeRef.current = performance.now();

    // Step 1: Reveal brand text & start letter-by-letter typing
    const textTimer = setTimeout(() => {
      setShowText(true);
    }, 250);

    const chars = Array.from(WELCOME_MESSAGE);
    let charIdx = 0;
    const typeInterval = setInterval(() => {
      charIdx += 1;
      setTypedWelcome(chars.slice(0, charIdx).join(''));
      if (charIdx >= chars.length) {
        clearInterval(typeInterval);
      }
    }, 55);

    // Smooth telemetry progress update
    let progressRaf = 0;
    const tickProgress = (now: number) => {
      const elapsed = (now - startTimeRef.current) * 0.001;
      const p = Math.min(100, Math.round((elapsed / 2.6) * 100));
      setProgress(p);
      if (p < 100) {
        progressRaf = requestAnimationFrame(tickProgress);
      }
    };
    progressRaf = requestAnimationFrame(tickProgress);

    // Step 2: Keep visible, then smooth exit fade
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 3250);

    // Step 3: Complete transition and unmount overlay
    const doneTimer = setTimeout(() => {
      setIsDone(true);
    }, 3950);

    // Step 4: Safety fallback
    const fallbackTimer = setTimeout(() => {
      setIsExiting(true);
      setIsDone(true);
    }, 4800);

    return () => {
      clearTimeout(textTimer);
      clearInterval(typeInterval);
      cancelAnimationFrame(progressRaf);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
      clearTimeout(fallbackTimer);
    };
  }, [shouldShow, isDone, handleSkip]);

  if (isDone) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-[9999] select-none overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isLight ? 'bg-[#FFF9F2]' : 'bg-[#202734]'
      } ${
        isExiting ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100 pointer-events-auto'
      }`}
      style={{ willChange: 'opacity, transform' }}
      aria-label="Humorphic Lab Opening Experience"
      role="banner"
    >
      {/* React Bits Lightfall Background */}
      <div className="absolute inset-0 z-0 w-full h-full">
        <Lightfall
          colors={isLight ? ['#D45060', '#800020', '#F3E6D5'] : ['#E0F8C7', '#B7D894', '#36415A']}
          backgroundColor={isLight ? '#FFF9F2' : '#202734'}
          lightMode={isLight}
          speed={0.45}
          streakCount={4}
          streakWidth={0.85}
          streakLength={1.15}
          glow={1.1}
          density={0.75}
          twinkle={0.35}
          zoom={2.8}
          backgroundGlow={0.14}
          headGlow={0.75}
          depth={0.55}
          bloom={0.45}
          opacity={0.95}
          mouseInteraction={true}
          mouseStrength={0.4}
          mouseRadius={0.45}
          intro={true}
        />
      </div>

      {/* Subtle Vignette for crisp Welcome Text contrast */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background: isLight
            ? 'radial-gradient(circle at center, rgba(255, 249, 242, 0.25) 0%, rgba(243, 230, 213, 0.72) 100%)'
            : 'radial-gradient(circle at center, rgba(32, 39, 52, 0.25) 0%, rgba(32, 39, 52, 0.78) 100%)',
        }}
      />

      {/* Discrete Skip button for quick user interaction */}
      <button
        onClick={handleSkip}
        type="button"
        className={`absolute top-5 right-5 sm:top-7 sm:right-7 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border transition-all duration-200 backdrop-blur-md shadow-lg group cursor-pointer text-xs font-mono tracking-widest uppercase ${
          isLight
            ? 'border-[#D45060]/40 bg-[#F3E6D5]/90 hover:bg-[#F3E6D5] hover:border-[#D45060] text-[#800020]'
            : 'border-[#B7D894]/40 bg-[#36415A]/80 hover:bg-[#36415A] hover:border-[#B7D894] text-[#E0F8C7]'
        }`}
        title="Skip intro animation (Esc)"
      >
        <span>SKIP</span>
        <span className={`${isLight ? 'text-[#D45060]' : 'text-[#B7D894]'} text-[10px] opacity-90 group-hover:opacity-100`}>
          [ESC]
        </span>
      </button>

      {/* =========================================================================
          CENTER ANIMATED BRAND REVEAL (PRESERVED EXACTLY)
          ========================================================================= */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none px-4 sm:px-6 text-center">
        
        {/* Top Robotics Telemetry Pill */}
        <div
          className={`transition-all duration-700 ease-out transform ${
            showText ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
          }`}
        >
          <div
            className={`inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full border backdrop-blur-xl mb-3 sm:mb-4 ${
              isLight
                ? 'border-[#D45060]/50 bg-[#F3E6D5]/90 shadow-[0_0_24px_rgba(212,80,96,0.22)]'
                : 'border-[#B7D894]/50 bg-[#36415A]/85 shadow-[0_0_24px_rgba(183,216,148,0.28)]'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full animate-ping ${isLight ? 'bg-[#D45060]' : 'bg-[#B7D894]'}`} />
            <span
              className={`text-[10px] sm:text-xs font-mono font-medium tracking-[0.22em] sm:tracking-[0.28em] uppercase ${
                isLight ? 'text-[#800020]' : 'text-[#E0F8C7]'
              }`}
            >
              <span className={`${isLight ? 'text-[#D45060]' : 'text-[#B7D894]'} font-bold`}>HUMORPHIC</span> // 32-DOF BIO-SYSTEMS
            </span>
          </div>
        </div>

        {/* Futuristic Typing Welcome Message */}
        <div
          className={`mb-3 sm:mb-4 min-h-[28px] sm:min-h-[34px] transition-opacity duration-500 ${
            showText ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p
            className={`font-mono font-bold text-sm sm:text-lg md:text-xl tracking-[0.18em] sm:tracking-[0.26em] ${
              isLight
                ? 'text-[#D45060] drop-shadow-[0_0_12px_rgba(212,80,96,0.35)]'
                : 'text-[#B7D894] drop-shadow-[0_0_16px_rgba(183,216,148,0.65)]'
            }`}
          >
            <span>{typedWelcome}</span>
            <span
              className={`inline-block w-2 h-4 sm:h-5 ml-1 animate-pulse align-middle ${
                isLight ? 'bg-[#800020]' : 'bg-[#E0F8C7]'
              }`}
            />
          </p>
        </div>

        {/* Main Brand Heading: HUMORPHIC LAB */}
        <h1
          className={`font-display font-black tracking-[0.18em] sm:tracking-[0.28em] md:tracking-[0.34em] uppercase text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-none transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] transform ${
            showText ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-7 scale-95'
          }`}
          style={{
            background: isLight
              ? 'linear-gradient(135deg, #800020 0%, #D45060 65%, #F3E6D5 100%)'
              : 'linear-gradient(135deg, #E0F8C7 0%, #B7D894 60%, #36415A 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: isLight
              ? 'drop-shadow(0 4px 18px rgba(212, 80, 96, 0.28))'
              : 'drop-shadow(0 0 25px rgba(183, 216, 148, 0.5)) drop-shadow(0 4px 18px rgba(32, 39, 52, 0.95))',
          }}
        >
          HUMORPHIC LAB
        </h1>

        {/* Tagline: ENGINEERING THE FUTURE */}
        <div
          className={`flex items-center gap-3 sm:gap-6 mt-4 sm:mt-6 transition-all duration-1000 delay-200 ease-out transform ${
            showText ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div
            className={`h-[1px] w-8 sm:w-16 md:w-24 bg-gradient-to-r from-transparent ${
              isLight ? 'via-[#D45060]/70 to-[#800020]' : 'via-[#B7D894]/70 to-[#E0F8C7]'
            }`}
          />
          <span
            className={`text-xs sm:text-sm md:text-base font-mono font-semibold tracking-[0.35em] sm:tracking-[0.52em] uppercase ${
              isLight
                ? 'text-[#800020] drop-shadow-[0_0_10px_rgba(212,80,96,0.25)]'
                : 'text-[#E0F8C7] drop-shadow-[0_0_15px_rgba(183,216,148,0.5)]'
            }`}
          >
            ENGINEERING THE FUTURE
          </span>
          <div
            className={`h-[1px] w-8 sm:w-16 md:w-24 bg-gradient-to-l from-transparent ${
              isLight ? 'via-[#D45060]/70 to-[#800020]' : 'via-[#B7D894]/70 to-[#E0F8C7]'
            }`}
          />
        </div>

        {/* Cinematic Telemetry Loading Line */}
        <div
          className={`w-40 sm:w-64 h-[2px] rounded-full mt-7 sm:mt-9 overflow-hidden transition-all duration-700 delay-300 ${
            isLight ? 'bg-[#F3E6D5]' : 'bg-[#36415A]'
          } ${showText ? 'opacity-100' : 'opacity-0'}`}
        >
          <div
            className={`h-full transition-all duration-75 ease-linear ${
              isLight
                ? 'bg-gradient-to-r from-[#F3E6D5] via-[#D45060] to-[#800020] shadow-[0_0_12px_#D45060]'
                : 'bg-gradient-to-r from-[#36415A] via-[#B7D894] to-[#E0F8C7] shadow-[0_0_12px_#B7D894]'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Micro-telemetry Status */}
        <div
          className={`mt-3 text-[9px] sm:text-[10px] font-mono tracking-widest transition-all duration-700 delay-400 ${
            isLight ? 'text-[#800020]/80' : 'text-[#E0F8C7]/80'
          } ${showText ? 'opacity-100' : 'opacity-0'}`}
        >
          INITIALIZING KINEMATIC SIMULATION [{progress}%]
        </div>

      </div>

    </div>
  );
}
export default GradientAsciiIntro;
