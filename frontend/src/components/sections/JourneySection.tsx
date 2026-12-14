'use client';

import React, { useState } from 'react';
import { motion, LayoutGroup } from 'framer-motion';
import { TIMELINE_MILESTONES } from '@/config/site';
import { Layers, Minimize2, Sparkles, MousePointerClick } from 'lucide-react';

// Distinct overlapping stack offsets for the 8 cards when grouped together
const STACK_OFFSETS = [
  { x: 0, y: 0, rotate: 0, scale: 1, zIndex: 8 },
  { x: 14, y: 10, rotate: 2.8, scale: 0.97, zIndex: 7 },
  { x: -16, y: 18, rotate: -3.2, scale: 0.94, zIndex: 6 },
  { x: 22, y: 26, rotate: 4.5, scale: 0.91, zIndex: 5 },
  { x: -24, y: 32, rotate: -4.8, scale: 0.88, zIndex: 4 },
  { x: 16, y: 38, rotate: 3.4, scale: 0.85, zIndex: 3 },
  { x: -12, y: 42, rotate: -2.4, scale: 0.82, zIndex: 2 },
  { x: 8, y: 46, rotate: 1.8, scale: 0.79, zIndex: 1 },
];

export function JourneySection() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isStackHovered, setIsStackHovered] = useState(false);

  return (
    <section id="journey" className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3 reveal-fade-up">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-humorphic-orange tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-humorphic-orange animate-pulse" />
            04 // CHRONOLOGICAL MILESTONES // [ROADMAP]
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-white tracking-wide uppercase reveal-blur-sharp">
            OUR <span className="text-humorphic-orange">DEVELOPMENT</span> JOURNEY
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            From initial mathematical theory and kinematic simulation to fully articulated physical humanoid prototype.
          </p>
        </div>

        {/* Interactive Expand / Collapse Status Bar */}
        <div className="flex justify-center mb-8">
          <motion.button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-[#97D7FF]/50 bg-cyber-card/90 backdrop-blur-xl text-xs font-mono font-semibold tracking-wider text-[#97D7FF] hover:border-[#FFEFC4] hover:text-[#FFEFC4] shadow-glow-sky transition-colors cursor-pointer"
          >
            {isExpanded ? (
              <>
                <Minimize2 className="h-4 w-4" />
                <span>COLLAPSE ROADMAP STACK</span>
              </>
            ) : (
              <>
                <Layers className="h-4 w-4 animate-pulse" />
                <span>CLICK TO EXPAND ALL {TIMELINE_MILESTONES.length} PHASES</span>
                <Sparkles className="h-3.5 w-3.5 text-[#FFEFC4]" />
              </>
            )}
          </motion.button>
        </div>

        <LayoutGroup id="journey-roadmap-cards">
          {!isExpanded ? (
            /* =========================================================================
               INITIAL STATE: ONE COMPACT, OVERLAPPING GROUPED CARD STACK
               ========================================================================= */
            <div className="relative py-6 pb-16 flex flex-col items-center justify-center">
              <div
                role="button"
                tabIndex={0}
                aria-label="Expand Development Journey Cards"
                onClick={() => setIsExpanded(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsExpanded(true);
                  }
                }}
                onMouseEnter={() => setIsStackHovered(true)}
                onMouseLeave={() => setIsStackHovered(false)}
                className="relative w-full max-w-[340px] sm:max-w-[390px] h-[310px] sm:h-[330px] cursor-pointer select-none"
                style={{ perspective: '1200px' }}
              >
                {/* Ambient glow under the stacked deck */}
                <div
                  className={`absolute -inset-4 rounded-3xl bg-[#086288]/25 blur-2xl transition-opacity duration-500 pointer-events-none ${
                    isStackHovered ? 'opacity-90' : 'opacity-50'
                  }`}
                />

                {TIMELINE_MILESTONES.map((item, idx) => {
                  const offset = STACK_OFFSETS[idx] || STACK_OFFSETS[STACK_OFFSETS.length - 1];
                  const isTopCard = idx === 0;
                  // Slight fan-out preview when hovering the grouped stack
                  const hoverSpreadX = isStackHovered ? offset.x * 1.45 : offset.x;
                  const hoverSpreadY = isStackHovered ? offset.y * 1.15 - (isTopCard ? 8 : 0) : offset.y;
                  const hoverRotate = isStackHovered ? offset.rotate * 1.55 : offset.rotate;

                  return (
                    <motion.div
                      key={item.step}
                      layoutId={`journey-card-${item.step}`}
                      data-journey-card="true"
                      animate={{
                        x: hoverSpreadX,
                        y: hoverSpreadY,
                        rotateZ: hoverRotate,
                        scale: offset.scale,
                      }}
                      transition={{
                        layout: {
                          type: 'spring',
                          stiffness: 185,
                          damping: 22,
                          delay: (TIMELINE_MILESTONES.length - 1 - idx) * 0.035,
                        },
                        type: 'spring',
                        stiffness: 240,
                        damping: 22,
                      }}
                      style={{
                        zIndex: offset.zIndex,
                        transformOrigin: 'center center',
                      }}
                      className={`absolute inset-0 rounded-2xl border p-6 flex flex-col justify-between backdrop-blur-xl transition-colors duration-300 ${
                        isTopCard
                          ? 'bg-cyber-card/95 border-[#97D7FF]/70 shadow-glow-sky'
                          : 'bg-cyber-card/85 border-cyber-border/90 shadow-card'
                      }`}
                    >
                      {/* Subtle corner accents */}
                      <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-[#97D7FF]/50 rounded-tl-sm pointer-events-none" />
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-[#97D7FF]/50 rounded-br-sm pointer-events-none" />

                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="h-10 w-10 rounded-lg bg-cyber-bg border border-[#97D7FF]/50 flex items-center justify-center font-display font-black text-sm text-[#97D7FF] shadow-glow-sky">
                            0{item.step}
                          </div>
                          <span className="text-[10px] font-mono text-slate-300 bg-cyber-bg/70 px-2.5 py-1 rounded-full border border-white/10">
                            {isTopCard ? `${TIMELINE_MILESTONES.length} PHASES STACKED` : item.phase}
                          </span>
                        </div>

                        <h3 className="text-xl font-display font-bold text-white mb-2">
                          {item.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
                          {item.desc}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                        {isTopCard ? (
                          <span className="inline-flex items-center gap-1.5 text-[#FFEFC4] font-bold animate-pulse">
                            <MousePointerClick className="h-3.5 w-3.5 text-[#97D7FF]" />
                            CLICK TO SPREAD CARDS
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-emerald-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            COMPLETED
                          </span>
                        )}
                        <span className="text-slate-400">REV.V5</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* =========================================================================
               EXPANDED STATE: STAGGERED MULTI-DIRECTIONAL INDIVIDUAL CARDS
               ========================================================================= */
            <div className="space-y-8">
              <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                style={{ perspective: '1200px' }}
              >
                {TIMELINE_MILESTONES.map((item, idx) => (
                  <motion.div
                    key={item.step}
                    layoutId={`journey-card-${item.step}`}
                    data-journey-card="true"
                    initial={{ rotateY: idx % 2 === 0 ? -10 : 10, scale: 0.92 }}
                    animate={{ rotateY: 0, scale: 1 }}
                    whileHover={{
                      y: -7,
                      scale: 1.025,
                      rotateX: -2,
                      rotateY: idx % 2 === 0 ? 2.5 : -2.5,
                    }}
                    whileTap={{ scale: 0.98 }}
                    transition={{
                      layout: {
                        type: 'spring',
                        stiffness: 170,
                        damping: 21,
                        delay: idx * 0.045,
                      },
                      type: 'spring',
                      stiffness: 260,
                      damping: 22,
                    }}
                    className="relative rounded-xl border border-cyber-border/80 bg-cyber-card/85 p-6 flex flex-col justify-between backdrop-blur-xl group hover:border-[#97D7FF]/75 hover:shadow-glow-sky transition-colors duration-300 will-change-transform"
                  >
                    {/* Subtle corner accents */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#97D7FF]/40 rounded-tl-sm pointer-events-none" />
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#97D7FF]/40 rounded-br-sm pointer-events-none" />

                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="h-9 w-9 rounded-lg bg-cyber-bg border border-[#97D7FF]/40 flex items-center justify-center font-display font-black text-sm text-[#97D7FF] group-hover:scale-110 transition-transform shadow-glow-sky">
                          0{item.step}
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {item.phase}
                        </span>
                      </div>

                      <h3 className="text-lg font-display font-bold text-white mb-2 group-hover:text-[#FFEFC4] transition-colors">
                        {item.title}
                      </h3>

                      <p className="text-xs text-slate-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-emerald-400">
                      <span className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        COMPLETED
                      </span>
                      <span className="text-slate-500">REV.V5</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </LayoutGroup>

      </div>
    </section>
  );
}
