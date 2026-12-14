'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function splitTextIntoWords(element: HTMLElement): HTMLElement[] {
  if (element.dataset.wordsSplit === 'true') {
    return Array.from(element.querySelectorAll<HTMLElement>('.scroll-word'));
  }

  const wordNodes: HTMLElement[] = [];

  const processNode = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || '';
      if (!text.trim()) return;

      const fragment = document.createDocumentFragment();
      const parts = text.split(/(\s+)/);

      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          fragment.appendChild(document.createTextNode(part));
        } else {
          const span = document.createElement('span');
          span.className = 'scroll-word inline-block will-change-transform';
          span.textContent = part;
          fragment.appendChild(span);
          wordNodes.push(span);
        }
      });

      node.parentNode?.replaceChild(fragment, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      if (el.tagName === 'SPAN' && el.className.includes('text-')) {
        el.classList.add('scroll-highlight-glow');
      }
      Array.from(el.childNodes).forEach(processNode);
    }
  };

  Array.from(element.childNodes).forEach(processNode);
  element.dataset.wordsSplit = 'true';
  return wordNodes;
}

export function useScrollReveal(enabled: boolean = true) {
  useEffect(() => {
    if (typeof window === 'undefined' || !enabled) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      document
        .querySelectorAll('.reveal-fade-up, .reveal-blur-sharp, .reveal-stagger-parent')
        .forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
          } else {
            entry.target.classList.remove('is-revealed');
          }
        });
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -20px 0px',
      }
    );

    const elements = document.querySelectorAll(
      '.reveal-fade-up, .reveal-blur-sharp, .reveal-stagger-parent'
    );
    elements.forEach((el) => observer.observe(el));

    const ctx = gsap.context(() => {
      // 1. Bidirectional Scroll-Linked Card Movement, 3D Tilt, Scale & Layered Parallax
      const cards = gsap.utils.toArray<HTMLElement>('[data-scroll-card="true"]');
      cards.forEach((card, idx) => {
        const staggerDelayOffset = (idx % 3) * 14;
        const parallaxDrift = (idx % 2 === 0 ? -10 : -20) - (idx % 3) * 4;
        const tiltStart = idx % 2 === 0 ? 5 : -4;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 98%',
            end: 'bottom 2%',
            scrub: 0.75,
          },
        });

        tl.fromTo(
          card,
          {
            y: 36 + staggerDelayOffset,
            scale: 0.94,
            rotateX: tiltStart,
            opacity: 0.2,
            transformPerspective: 900,
          },
          {
            y: 0,
            scale: 1.0,
            rotateX: 0,
            opacity: 1,
            ease: 'power2.out',
            duration: 0.3,
          }
        )
          .to(card, {
            y: parallaxDrift * 0.5,
            scale: 1.02,
            opacity: 1,
            ease: 'none',
            duration: 0.4,
          })
          .to(card, {
            y: parallaxDrift - 20,
            scale: 0.97,
            opacity: 0.4,
            ease: 'power1.in',
            duration: 0.3,
          });
      });

      // 2. Word-by-Word Progressive Reveals for Section Headings & Card Titles
      const headings = gsap.utils.toArray<HTMLElement>(
        'section h2, [data-scroll-card="true"] h3, [data-scroll-card="true"] h4'
      );
      headings.forEach((heading) => {
        if (heading.closest('[data-journey-card="true"]')) return;
        const words = splitTextIntoWords(heading);
        if (words.length === 0) return;

        gsap.fromTo(
          words,
          {
            y: 16,
            opacity: 0,
            filter: 'blur(4px)',
          },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.55,
            stagger: 0.04,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: heading,
              start: 'top 92%',
              end: 'bottom 8%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });

      // 3. Smooth Slide-Up & Fade-In for Descriptions & Paragraphs
      const paragraphs = gsap.utils.toArray<HTMLElement>(
        'section p, [data-scroll-card="true"] p'
      );
      paragraphs.forEach((p) => {
        // Skip hero typing paragraph and journey morph cards
        if (p.closest('section')?.querySelector('h1')) return;
        if (p.closest('[data-journey-card="true"]')) return;

        gsap.fromTo(
          p,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: p,
              start: 'top 93%',
              end: 'bottom 7%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });

      // 4. Subtle Parallax on Hero Background Robot Chamber
      gsap.utils.toArray<HTMLElement>('.hero-robot-chamber').forEach((chamber) => {
        gsap.to(chamber, {
          y: 56,
          scale: 1.04,
          ease: 'none',
          scrollTrigger: {
            trigger: chamber,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      });
    });

    // Ensure ScrollTrigger measurements stay accurate after layout/images settle
    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      clearTimeout(refreshTimer);
      observer.disconnect();
      ctx.revert();
    };
  }, [enabled]);
}
