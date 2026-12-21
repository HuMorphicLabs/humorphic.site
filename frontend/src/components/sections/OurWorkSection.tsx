'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { OUR_WORK_PHOTOS, WorkPhoto } from '@/config/workGallery';
import {
  Camera,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  SlidersHorizontal,
  ExternalLink,
  Cpu,
  Film,
} from 'lucide-react';

export function OurWorkSection() {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);
  const [activeReelIndex, setActiveReelIndex] = useState<number>(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const reelRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  // Filter photos based on category
  const filteredPhotos = OUR_WORK_PHOTOS.filter((photo) => {
    if (activeCategory === 'ALL') return true;
    return photo.category === activeCategory;
  });

  const bipedalCount = OUR_WORK_PHOTOS.filter((p) => p.category === 'BIPEDAL').length;
  const kinematicsCount = OUR_WORK_PHOTOS.filter((p) => p.category === 'KINEMATICS').length;
  const systemsCount = OUR_WORK_PHOTOS.filter((p) => p.category === 'SYSTEMS').length;

  const categories = [
    { id: 'ALL', label: `ALL WORK (${OUR_WORK_PHOTOS.length})` },
    { id: 'BIPEDAL', label: `BIPEDAL & LOCOMOTION (${bipedalCount})` },
    { id: 'KINEMATICS', label: `ARMS & MANIPULATION (${kinematicsCount})` },
    { id: 'SYSTEMS', label: `LAB RIG & TELEMETRY (${systemsCount})` },
  ];

  // Update scroll arrows & active reel indicator
  const updateReelScrollState = useCallback(() => {
    const el = reelRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 12);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 12);

    if (filteredPhotos.length > 0) {
      const maxScroll = Math.max(1, scrollWidth - clientWidth);
      const ratio = Math.min(1, Math.max(0, scrollLeft / maxScroll));
      const idx = Math.round(ratio * (filteredPhotos.length - 1));
      setActiveReelIndex(idx);
    }
  }, [filteredPhotos.length]);

  useEffect(() => {
    updateReelScrollState();
    window.addEventListener('resize', updateReelScrollState);
    return () => window.removeEventListener('resize', updateReelScrollState);
  }, [updateReelScrollState, activeCategory]);

  // Scroll reel smoothly to a specific direction or card index
  const scrollReelBy = (direction: 'left' | 'right') => {
    const el = reelRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.78, 380);
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  const scrollToReelCard = (idx: number) => {
    const el = reelRef.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  // Mouse-wheel vertical-to-horizontal scroll when hovering over reel
  const handleReelWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = reelRef.current;
    if (!el) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 && e.deltaY > 0;
      if (!atStart && !atEnd) {
        e.preventDefault();
        el.scrollBy({ left: e.deltaY * 1.15, behavior: 'auto' });
      }
    }
  };

  // Smooth click-and-drag momentum scrolling
  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const el = reelRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    const el = reelRef.current;
    if (!state.isDown || !el) return;
    const dx = e.clientX - state.startX;
    if (Math.abs(dx) > 6) {
      state.moved = true;
    }
    el.scrollLeft = state.scrollLeft - dx * 1.25;
  };

  const handleDragEnd = () => {
    dragStateRef.current.isDown = false;
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 60);
  };

  // Lightbox navigation helpers
  const openLightbox = (index: number) => {
    if (dragStateRef.current.moved) return;
    setActiveLightboxIndex(index);
    setActiveReelIndex(index);
  };

  const closeLightbox = () => {
    setActiveLightboxIndex(null);
  };

  const goToPrevious = useCallback(() => {
    if (activeLightboxIndex === null || filteredPhotos.length === 0) return;
    setActiveLightboxIndex((prev) =>
      prev! === 0 ? filteredPhotos.length - 1 : prev! - 1
    );
  }, [activeLightboxIndex, filteredPhotos.length]);

  const goToNext = useCallback(() => {
    if (activeLightboxIndex === null || filteredPhotos.length === 0) return;
    setActiveLightboxIndex((prev) =>
      prev! === filteredPhotos.length - 1 ? 0 : prev! + 1
    );
  }, [activeLightboxIndex, filteredPhotos.length]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeLightboxIndex === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goToPrevious();
      if (e.key === 'ArrowRight') goToNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLightboxIndex, goToPrevious, goToNext]);

  // Prevent background scrolling when lightbox is open
  useEffect(() => {
    if (activeLightboxIndex !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeLightboxIndex]);

  const currentLightboxPhoto: WorkPhoto | null =
    activeLightboxIndex !== null ? filteredPhotos[activeLightboxIndex] ?? null : null;

  return (
    <section id="our-work" className="py-24 relative overflow-hidden bg-cyber-bg">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[850px] h-[450px] bg-[#086288]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#1e4e6d_1px,transparent_1px)] [background-size:28px_28px] opacity-25 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 space-y-4 reveal-fade-up">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#97D7FF] tracking-wider bg-cyber-card/80 border border-[#97D7FF]/30 px-3.5 py-1.5 rounded-full shadow-glow-sky">
            <span className="h-2 w-2 rounded-full bg-[#97D7FF] animate-pulse" />
            Our work
          </div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-white tracking-wide uppercase reveal-blur-sharp">Our work and prototypes</h2>
          
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Authentic photographic documentation from the Humorphic Lab workbench — full bipedal humanoid skeleton, dual-leg servo kinematics, articulated robotic arms, biomorphic end-effectors, and live telemetry testing.
          </p>

          {/* Telemetry summary pills */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-2">
            <Badge variant="active" pulse>
              AUTHENTIC LAB BUILDS
            </Badge>
            <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5 bg-cyber-card/70 px-3 py-1 rounded-full border border-cyber-border">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              100% REAL HARDWARE
            </span>
            <span className="text-xs font-mono text-[#FFEFC4] flex items-center gap-1.5 bg-cyber-card/70 px-3 py-1 rounded-full border border-cyber-border">
              <Camera className="h-3.5 w-3.5 text-[#FFEFC4]" />
              {OUR_WORK_PHOTOS.length} VERIFIED CAPTURES
            </span>
            <span className="text-xs font-mono text-[#97D7FF] flex items-center gap-1.5 bg-cyber-card/70 px-3 py-1 rounded-full border border-cyber-border hidden sm:inline-flex">
              <Cpu className="h-3.5 w-3.5 text-[#97D7FF]" />
              ACTIVE LAB STATUS
            </span>
          </div>
        </div>

        {/* Category Filters */}
        {OUR_WORK_PHOTOS.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8 sm:mb-10">
            <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-slate-400 mr-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#97D7FF]" />
              <span>SUBSYSTEM FILTER:</span>
            </div>
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setActiveReelIndex(0);
                    if (reelRef.current) reelRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                  }}
                  className={`text-xs font-mono uppercase tracking-wider px-4 py-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#086288] border-[#97D7FF] text-white shadow-glow-sky font-semibold scale-105'
                      : 'bg-cyber-card/70 border-cyber-border/80 text-slate-400 hover:text-white hover:border-[#4D8DBA]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Empty State Fallback */}
        {filteredPhotos.length === 0 && (
          <Card className="max-w-xl mx-auto p-12 text-center border-cyber-border/80 bg-cyber-card/50 rounded-2xl">
            <div className="h-14 w-14 rounded-full bg-cyber-bg border border-[#97D7FF]/40 flex items-center justify-center mx-auto mb-4 text-[#97D7FF] shadow-glow">
              <Camera className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-display font-bold text-white mb-2">
              NO HARDWARE CAPTURES FOUND
            </h3>
            <p className="text-xs font-mono text-slate-400 leading-relaxed mb-6">
              No photographic records found for the selected category.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveCategory('ALL')}
            >
              RESET FILTER
            </Button>
          </Card>
        )}

        {/* =========================================================================
            REEL-STYLE HORIZONTAL PHOTO GALLERY
            ========================================================================= */}
        {filteredPhotos.length > 0 && (
          <div className="relative group/reel">
            {/* Reel Header Indicator */}
            <div className="flex items-center justify-between mb-4 px-1">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono text-[#97D7FF]/90 tracking-wider">
                <Film className="h-3.5 w-3.5 text-[#FFEFC4]" />
                <span>REEL VIEW // SWIPE, DRAG OR SCROLL HORIZONTALLY</span>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollReelBy('left')}
                  disabled={!canScrollLeft}
                  aria-label="Scroll reel left"
                  className="p-2 rounded-full border border-cyber-border bg-cyber-card/85 text-white hover:border-[#97D7FF] hover:text-[#97D7FF] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-md cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollReelBy('right')}
                  disabled={!canScrollRight}
                  aria-label="Scroll reel right"
                  className="p-2 rounded-full border border-cyber-border bg-cyber-card/85 text-white hover:border-[#97D7FF] hover:text-[#97D7FF] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-md cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Subtle Left/Right Floating Arrows on Desktop */}
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => scrollReelBy('left')}
                aria-label="Previous reel photos"
                className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center rounded-full bg-[#05131D]/85 border border-[#97D7FF]/60 text-[#97D7FF] hover:bg-[#086288] hover:text-white shadow-glow-sky backdrop-blur-xl transition-all cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            {canScrollRight && (
              <button
                type="button"
                onClick={() => scrollReelBy('right')}
                aria-label="Next reel photos"
                className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center rounded-full bg-[#05131D]/85 border border-[#97D7FF]/60 text-[#97D7FF] hover:bg-[#086288] hover:text-white shadow-glow-sky backdrop-blur-xl transition-all cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}

            {/* Horizontal Scrollable Reel Track */}
            <div
              ref={reelRef}
              onScroll={updateReelScrollState}
              onWheel={handleReelWheel}
              onPointerDown={handleDragStart}
              onPointerMove={handleDragMove}
              onPointerUp={handleDragEnd}
              onPointerLeave={handleDragEnd}
              className="flex gap-5 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth py-4 px-2 sm:px-4 cursor-grab active:cursor-grabbing select-none"
            >
              {filteredPhotos.map((photo, index) => {
                const isSelected = activeLightboxIndex === index || activeReelIndex === index;
                return (
                  <motion.article
                    key={photo.id}
                    initial={{ opacity: 0, y: 26, scale: 0.94 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    transition={{
                      type: 'spring',
                      stiffness: 220,
                      damping: 22,
                      delay: Math.min(index * 0.06, 0.35),
                    }}
                    onClick={() => openLightbox(index)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${photo.title} in high resolution`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openLightbox(index);
                      }
                    }}
                    className={`group relative flex-shrink-0 w-[275px] sm:w-[315px] lg:w-[335px] h-[440px] sm:h-[480px] snap-center rounded-2xl overflow-hidden border bg-gradient-to-b from-[#FFF9F2] to-[#F3E6D5] transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? 'border-[#D45060] shadow-[0_16px_40px_-10px_rgba(212,80,96,0.32)]'
                        : 'border-[#D45060]/35 hover:border-[#D45060] shadow-[0_10px_28px_-10px_rgba(128,0,32,0.16)] hover:shadow-[0_16px_36px_-10px_rgba(212,80,96,0.28)]'
                    }`}
                  >
                    {/* Ambient Blurred Photo Backdrop */}
                    <img
                      src={photo.image}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-20 saturate-125 scale-125 pointer-events-none"
                    />

                    {/* Main Unstretched Prototype Photo with Balanced Color Grading & Hover Zoom */}
                    <div className="relative z-10 w-full h-full flex items-center justify-center p-3">
                      <img
                        src={photo.image}
                        alt={photo.title}
                        loading="lazy"
                        draggable={false}
                        className="max-h-full max-w-full object-contain rounded-xl shadow-[0_12px_30px_-8px_rgba(128,0,32,0.25)] brightness-[1.06] contrast-[1.08] saturate-[1.15] group-hover:brightness-[1.09] group-hover:saturate-[1.22] group-hover:scale-110 transition-all duration-700 ease-out"
                      />
                    </div>

                    {/* Subtle Warm-Rose Harmonic Tint */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 z-15 bg-gradient-to-tr from-[#D45060]/10 via-transparent to-[#FFF9F2]/15 mix-blend-soft-light pointer-events-none"
                    />

                    {/* Soft Light-Themed Frosted Bottom Scrim (keeps upper hardware photo bright & crisp) */}
                    <div className="absolute inset-x-0 bottom-0 h-56 z-20 bg-gradient-to-t from-[#FFF9F2] via-[#F3E6D5]/92 to-transparent opacity-95 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                    {/* Top Reel Badges */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 z-30 flex items-center justify-between gap-2 pointer-events-none">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFF9F2]/92 border border-[#D45060]/45 text-[10px] font-mono font-semibold text-[#800020] backdrop-blur-md shadow-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D45060] animate-pulse" />
                        {photo.categoryLabel}
                      </span>
                      <span className="text-[10px] font-mono font-semibold text-[#800020] bg-[#FFF9F2]/90 border border-[#D45060]/35 px-2 py-0.5 rounded-md backdrop-blur-md shadow-sm">
                        0{index + 1} / 0{filteredPhotos.length}
                      </span>
                    </div>

                    {/* Bottom Reel Info & Hover Fade-In Overlay */}
                    <div className="absolute inset-x-0 bottom-0 z-30 p-5 flex flex-col justify-end space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#D45060] font-semibold">
                        <span>{photo.tag}</span>
                        <span className="text-[#800020]/75">{photo.date}</span>
                      </div>

                      <h3 className="text-base sm:text-lg font-display font-bold text-[#800020] group-hover:text-[#D45060] transition-colors leading-snug line-clamp-2">
                        {photo.title}
                      </h3>

                      <p className="text-xs text-[#800020]/85 leading-relaxed line-clamp-2 opacity-90 group-hover:opacity-100 transition-opacity duration-300">
                        {photo.description}
                      </p>

                      {/* Hover Reveal Action Bar */}
                      <div className="pt-1 flex items-center justify-between opacity-90 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-300">
                        <span className="text-[10px] font-mono text-[#D45060] tracking-wider uppercase font-bold">
                          CLICK TO INSPECT CAPTURE
                        </span>
                        <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-[#D45060] border border-[#FFF9F2]/80 text-[#FFF9F2] group-hover:scale-110 transition-transform shadow-[0_4px_14px_rgba(212,80,96,0.4)]">
                          <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Reel Pagination Dots */}
            {filteredPhotos.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-4">
                {filteredPhotos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => scrollToReelCard(idx)}
                    aria-label={`Jump to ${photo.title}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeReelIndex
                        ? 'w-7 bg-[#97D7FF] shadow-[0_0_10px_#97D7FF]'
                        : 'w-2 bg-slate-600 hover:bg-[#4D8DBA]'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* FULLSCREEN CINEMATIC LIGHTBOX MODAL */}
      <AnimatePresence>
        {currentLightboxPhoto && (
          <motion.div
            key="our-work-lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-2xl p-3 sm:p-6"
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-label={currentLightboxPhoto.title}
          >
            {/* Modal Container */}
            <motion.div
              key={currentLightboxPhoto.id}
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={{ type: 'spring', stiffness: 250, damping: 24 }}
              className="relative max-w-5xl w-full max-h-[96vh] flex flex-col rounded-2xl border border-[#086288]/80 bg-[#071824]/95 shadow-[0_0_60px_rgba(8,98,136,0.45)] overflow-hidden backdrop-blur-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[#1C4E6D]/80 bg-[#05131D]/90">
                <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                  <div className="h-2 w-2 rounded-full bg-[#97D7FF] animate-ping" />
                  <span className="text-xs font-mono text-[#97D7FF] tracking-wider font-semibold">
                    {currentLightboxPhoto.tag}
                  </span>
                  <span className="text-[#4D8DBA] font-mono text-xs hidden sm:inline">|</span>
                  <span className="text-xs font-mono text-slate-300">
                    CAPTURE [{activeLightboxIndex! + 1} / {filteredPhotos.length}]
                  </span>
                  <span className="hidden md:inline-flex text-[11px] font-mono text-slate-400">
                    (Use ← / → arrows or click thumbnails)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={currentLightboxPhoto.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#97D7FF] hover:bg-white/10 transition-colors hidden sm:flex items-center gap-1 text-xs font-mono"
                    title="Open full resolution in new tab"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>RAW FILE</span>
                  </a>
                  <button
                    onClick={closeLightbox}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    aria-label="Close photo inspection"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Photo Viewport */}
              <div className="relative flex-1 min-h-[260px] max-h-[58vh] w-full bg-black flex items-center justify-center overflow-hidden p-3 sm:p-4">
                <img
                  src={currentLightboxPhoto.image}
                  alt={currentLightboxPhoto.title}
                  className="max-h-[54vh] max-w-full object-contain rounded-lg shadow-2xl transition-all duration-300"
                />

                {/* Navigation arrows */}
                {filteredPhotos.length > 1 && (
                  <>
                    <button
                      onClick={goToPrevious}
                      className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#05131D]/80 border border-[#1C4E6D] text-white hover:border-[#97D7FF] hover:text-[#97D7FF] transition-all backdrop-blur-md shadow-lg cursor-pointer"
                      aria-label="Previous capture"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={goToNext}
                      className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#05131D]/80 border border-[#1C4E6D] text-white hover:border-[#97D7FF] hover:text-[#97D7FF] transition-all backdrop-blur-md shadow-lg cursor-pointer"
                      aria-label="Next capture"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Interactive Thumbnail Filmstrip */}
              {filteredPhotos.length > 1 && (
                <div className="px-4 py-2 bg-[#040e16] border-t border-white/5 flex items-center justify-center gap-2 overflow-x-auto">
                  {filteredPhotos.map((thumb, idx) => (
                    <button
                      key={thumb.id}
                      onClick={() => setActiveLightboxIndex(idx)}
                      className={`relative h-12 w-16 rounded-md overflow-hidden border transition-all flex-shrink-0 cursor-pointer ${
                        idx === activeLightboxIndex
                          ? 'border-[#97D7FF] ring-2 ring-[#97D7FF]/50 scale-105'
                          : 'border-white/10 opacity-50 hover:opacity-100 hover:border-white/40'
                      }`}
                      title={thumb.title}
                    >
                      <img
                        src={thumb.image}
                        alt={thumb.title}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Metadata Footer Panel */}
              <div className="p-4 sm:p-5 border-t border-cyber-border bg-cyber-surface/90 space-y-3 overflow-y-auto max-h-[30vh]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-base sm:text-lg font-display font-bold text-white">
                      {currentLightboxPhoto.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono text-slate-400 mt-0.5">
                      <span className="text-[#FFEFC4] font-semibold">{currentLightboxPhoto.categoryLabel}</span>
                      <span>•</span>
                      <span>{currentLightboxPhoto.date}</span>
                      <span>•</span>
                      <span className="text-[#85A9BE] text-[11px] truncate max-w-xs sm:max-w-md">
                        Source: {currentLightboxPhoto.originalFileName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="active" pulse>
                      AUTHENTIC LAB RECORD
                    </Badge>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {currentLightboxPhoto.description}
                </p>

                {/* Specs inline grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10 text-[11px] font-mono">
                  {currentLightboxPhoto.specs.map((sp, idx) => (
                    <div key={idx} className="bg-cyber-bg/70 p-2 rounded-lg border border-white/5">
                      <div className="text-slate-400 text-[10px] uppercase">{sp.label}</div>
                      <div className="text-slate-200 font-semibold truncate">{sp.val}</div>
                    </div>
                  ))}
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </section>
  );
}
