'use client';

import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
  glow?: 'primary' | 'orange' | 'gold' | 'cyan' | 'none';
}

export const Card = ({
  className,
  children,
  hoverEffect = true,
  glow = 'none',
  onMouseMove,
  onMouseLeave,
  ...props
}: CardProps) => {
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, mx: 50, my: 50, active: false });

  const glowStyles = {
    primary: 'hover:border-[#97D7FF]/70 hover:shadow-glow-sky',
    orange: 'hover:border-[#97D7FF]/70 hover:shadow-glow-sky',
    gold: 'hover:border-[#FFEFC4]/70 hover:shadow-glow-cream',
    cyan: 'hover:border-[#4D8DBA]/80 hover:shadow-glow-steel',
    none: '',
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseMove?.(e);
    if (!hoverEffect || !innerRef.current) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const rect = innerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -4.2;
    const rotateY = ((x - centerX) / centerX) * 4.2;
    const mx = (x / rect.width) * 100;
    const my = (y / rect.height) * 100;

    setTilt({ rotateX, rotateY, mx, my, active: true });
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(e);
    if (!hoverEffect) return;
    setTilt({ rotateX: 0, rotateY: 0, mx: 50, my: 50, active: false });
  };

  return (
    <div data-scroll-card="true" className="h-full" {...props}>
      <motion.div
        ref={innerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={
          hoverEffect
            ? {
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
                y: tilt.active ? -4 : 0,
              }
            : undefined
        }
        whileTap={hoverEffect ? { scale: 0.985 } : undefined}
        transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.6 }}
        style={{ transformPerspective: 950 }}
        className={cn(
          'relative h-full rounded-xl border border-cyber-border/80 bg-cyber-card/75 p-6 backdrop-blur-xl transition-colors duration-300 will-change-transform overflow-hidden',
          hoverEffect && 'hover:border-[#97D7FF]/60',
          glowStyles[glow],
          className
        )}
      >
        {/* Dynamic cursor-reactive spotlight */}
        {hoverEffect && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 1 : 0,
              background: `radial-gradient(280px circle at ${tilt.mx}% ${tilt.my}%, rgba(151, 215, 255, 0.14), transparent 70%)`,
            }}
          />
        )}

        {/* Subtle corner accents */}
        <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#97D7FF]/40 rounded-tl-sm pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#97D7FF]/40 rounded-br-sm pointer-events-none" />
        {children}
      </motion.div>
    </div>
  );
};
