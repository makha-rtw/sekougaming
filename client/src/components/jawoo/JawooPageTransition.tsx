import React, { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import {
  gsap,
  markPageCovered,
  notifyPageChange,
  notifyPageReveal,
  registerPageTransitionHandler,
  TransitionRequest,
} from '../../animations/jawooEngine.js';

/**
 * Optimized GPU-composited curtain transition:
 * - Uses strict GPU compositor hints (will-change, translateZ(0), contain) so slides stay 60/120fps.
 * - Executes state swap + scroll reset while fully covered, allowing two animation frames
 *   for React commit & layout BEFORE launching the exit slide.
 * - Defers notifyPageReveal() until the curtain is nearly off-screen (no mid-slide layout thrash!).
 */
export const JawooPageTransition: React.FC = () => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLSpanElement>(null);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const rafIdsRef = useRef<number[]>([]);
  const [label, setLabel] = useState('SekouGaming');
  const [subtitle, setSubtitle] = useState('PORTAIL OFFICIEL');
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  useEffect(() => {
    const overlay = overlayRef.current;
    if (overlay) {
      gsap.set(overlay, { xPercent: 100, autoAlpha: 0, force3D: true });
    }
    return () => {
      activeTlRef.current?.kill();
      rafIdsRef.current.forEach((id) => window.cancelAnimationFrame(id));
      rafIdsRef.current = [];
    };
  }, []);

  useEffect(() => {
    const cancelPendingFrames = () => {
      rafIdsRef.current.forEach((id) => window.cancelAnimationFrame(id));
      rafIdsRef.current = [];
    };

    const handleTransition = (req: TransitionRequest) => {
      const overlay = overlayRef.current;
      const title = titleRef.current;
      const sub = subtitleRef.current;

      if (!overlay || !title) {
        req.onSwap();
        notifyPageChange();
        notifyPageReveal();
        return;
      }

      activeTlRef.current?.kill();
      cancelPendingFrames();
      gsap.killTweensOf([overlay, title, sub]);

      markPageCovered();
      setLabel(req.label);
      setSubtitle(req.subtitle || 'SEKOUGAMING // SALON EN DIRECT');

      const enterTl = gsap.timeline({
        defaults: { force3D: true, overwrite: 'auto' },
      });
      activeTlRef.current = enterTl;

      // Phase 1 (Cover): crisp GPU-only slide from right to center
      enterTl
        .set(overlay, {
          xPercent: 100,
          autoAlpha: 1,
          pointerEvents: 'auto',
          force3D: true,
        })
        .set(title, { yPercent: 110, force3D: true })
        .set(sub, { yPercent: 110, force3D: true })
        .to(overlay, {
          xPercent: 0,
          duration: 0.58,
          ease: 'expo.inOut',
        })
        .to(
          title,
          {
            yPercent: 0,
            duration: 0.48,
            ease: 'expo.out',
          },
          '-=0.22'
        )
        .to(
          sub,
          {
            yPercent: 0,
            duration: 0.42,
            ease: 'expo.out',
          },
          '-=0.38'
        )
        .add(() => {
          // Swap active game / portal while 100% covered
          req.onSwap();

          if (lenisRef.current) {
            lenisRef.current.scrollTo(0, { immediate: true, force: true });
          }
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });

          // Let React commit & the browser finish style/layout in the covered state
          // before starting the exit slide (prevents frame drops during slide-out!).
          const r1 = window.requestAnimationFrame(() => {
            const r2 = window.requestAnimationFrame(() => {
              notifyPageChange();

              let revealFired = false;
              const fireRevealOnce = () => {
                if (revealFired) return;
                revealFired = true;
                notifyPageReveal();
              };

              const exitTl = gsap.timeline({
                delay: 0.14,
                defaults: { force3D: true, overwrite: 'auto' },
                onComplete: () => {
                  gsap.set(overlay, {
                    autoAlpha: 0,
                    pointerEvents: 'none',
                    xPercent: 100,
                  });
                  fireRevealOnce();
                  activeTlRef.current = null;
                },
              });
              activeTlRef.current = exitTl;

              // Phase 2 (Reveal): pure GPU slide center -> left (no mid-flight layout thrash)
              exitTl.to(overlay, {
                xPercent: -100,
                duration: 0.64,
                ease: 'expo.inOut',
              });

              // Offscreen sections stay lazy in observeElementReveal, so kicking off
              // visible hero reveal as the curtain clears avoids both jank and any blank flash.
              exitTl.add(fireRevealOnce, 0.36);
            });
            rafIdsRef.current.push(r2);
          });
          rafIdsRef.current.push(r1);
        });
    };

    registerPageTransitionHandler(handleTransition);
    return () => {
      cancelPendingFrames();
      registerPageTransitionHandler(null);
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      style={{
        willChange: 'transform',
        transform: 'translate3d(100%, 0, 0)',
        backfaceVisibility: 'hidden',
        contain: 'layout style paint',
      }}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#181818] text-white pointer-events-none select-none px-6 border-x-4 border-[#EF4C05]"
    >
      <span className="block overflow-hidden mb-3">
        <span
          ref={subtitleRef}
          style={{ willChange: 'transform' }}
          className="block font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-[#EF4C05]"
        >
          &gt; {subtitle}
        </span>
      </span>

      <span className="block overflow-hidden py-3">
        <span
          ref={titleRef}
          style={{ willChange: 'transform' }}
          className="block text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white text-center"
        >
          {label}
        </span>
      </span>
    </div>
  );
};
