'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MiniRobotSvg } from '@/components/ui/MiniRobotSvg';

gsap.registerPlugin(ScrollTrigger);

const BUDDY_QUIPS = [
  'BEEP BOOP!',
  '32-DOF ONLINE',
  'SCANNING UI...',
  'NICE CLICK!',
  'HELLO HUMAN!',
  'SYSTEMS: 100%',
];

const EXPLORER_NOTES: { id: string; text: string }[] = [
  { id: 'features', text: 'EXPLORING AI CORE' },
  { id: 'anatomy', text: 'SCANNING ANATOMY' },
  { id: 'challenges', text: 'SOLVING KINEMATICS' },
  { id: 'journey', text: 'TRACING ROADMAP' },
  { id: 'our-work', text: 'LAB HARDWARE!' },
  { id: 'stats', text: 'READING TELEMETRY' },
];

export function TinyRobotCrew() {
  const explorerRef = useRef<HTMLDivElement | null>(null);
  const buddyRef = useRef<HTMLDivElement | null>(null);

  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [buddyQuip, setBuddyQuip] = useState<string | null>(null);
  const [buddyJumping, setBuddyJumping] = useState(false);
  const [explorerNote, setExplorerNote] = useState<string>('EXPLORING LAB...');
  const [explorerVisible, setExplorerVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Cursor eye-tracking & click reaction for Cursor Buddy Robot
  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion) return;

    let rafId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const updateEyeAndTilt = () => {
      if (buddyRef.current) {
        const rect = buddyRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = lastX - cx;
        const dy = lastY - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const maxOffset = 3.2;
        setEyeOffset({
          x: (dx / dist) * maxOffset,
          y: (dy / dist) * maxOffset,
        });
      }
      rafId = null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateEyeAndTilt);
      }
    };

    const handleInteractiveClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest('button, a, [role="button"]')) {
        setBuddyJumping(true);
        const randomQuip = BUDDY_QUIPS[Math.floor(Math.random() * BUDDY_QUIPS.length)];
        setBuddyQuip(randomQuip);
        setTimeout(() => setBuddyJumping(false), 650);
        setTimeout(() => setBuddyQuip(null), 1800);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('click', handleInteractiveClick, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('click', handleInteractiveClick);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  // GSAP ScrollTrigger: Explorer robot walks across bottom-bar as user scrolls sections
  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (explorerRef.current) {
        gsap.to(explorerRef.current, {
          x: () => Math.min(window.innerWidth * 0.52, 620),
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.9,
            onUpdate: (self) => {
              setExplorerVisible(self.progress > 0.06 && self.progress < 0.97);
            },
          },
        });
      }

      EXPLORER_NOTES.forEach(({ id, text }) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 60%',
          end: 'bottom 40%',
          onEnter: () => setExplorerNote(text),
          onEnterBack: () => setExplorerNote(text),
        });
      });
    });

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleBuddyTap = () => {
    setBuddyJumping(true);
    const randomQuip = BUDDY_QUIPS[Math.floor(Math.random() * BUDDY_QUIPS.length)];
    setBuddyQuip(randomQuip);
    setTimeout(() => setBuddyJumping(false), 650);
    setTimeout(() => setBuddyQuip(null), 2000);
  };

  return (
    <>
      {/* 1. Cursor-Reactive Buddy Robot (Bottom-Left) */}
      <div
        ref={buddyRef}
        className="fixed bottom-4 left-3 sm:bottom-6 sm:left-6 z-30 pointer-events-none select-none"
        aria-hidden="true"
      >
        <div
          onClick={handleBuddyTap}
          className={`pointer-events-auto cursor-pointer relative flex flex-col items-start transition-transform duration-300 ${
            buddyJumping ? '-translate-y-4 scale-110' : 'hover:-translate-y-1.5'
          }`}
          title="Unit-02 Cursor Buddy (Click me!)"
        >
          {buddyQuip && (
            <div className="mb-1.5 px-2.5 py-1 rounded-lg bg-[#05131D]/90 border border-[#97D7FF]/60 text-[10px] font-mono font-bold text-[#FFEFC4] shadow-glow-sky whitespace-nowrap animate-in fade-in zoom-in-95 duration-200">
              {buddyQuip}
            </div>
          )}
          <div className="tiny-robot-bob">
            <MiniRobotSvg
              variant="buddy"
              waving
              eyeOffset={eyeOffset}
              className="w-12 h-14 sm:w-14 sm:h-16 drop-shadow-[0_6px_14px_rgba(8,98,136,0.55)]"
            />
          </div>
        </div>
      </div>

      {/* 2. Scroll-Triggered Explorer Robot (Walks along bottom track as user scrolls) */}
      <div
        ref={explorerRef}
        className={`fixed bottom-2 left-20 sm:left-28 z-30 pointer-events-none select-none hidden md:flex flex-col items-center transition-opacity duration-300 ${
          explorerVisible ? 'opacity-95' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <span className="mb-0.5 px-2 py-0.5 rounded-full bg-[#05131D]/85 border border-[#97D7FF]/40 text-[9px] font-mono tracking-wider text-[#97D7FF] backdrop-blur-md">
          {explorerNote}
        </span>
        <div className="tiny-robot-walk-bounce">
          <MiniRobotSvg
            variant="walker"
            walking
            waving={false}
            className="w-12 h-14 drop-shadow-[0_6px_12px_rgba(5,19,29,0.65)]"
          />
        </div>
      </div>
    </>
  );
}
