import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useReducedMotion } from './useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const SCRUB_SECONDS = 0.6;

function createMasterTimeline() {
  const timeline = gsap.timeline({ paused: true });
  // Fixes the length at 1 so every position on the timeline equals tour progress.
  timeline.to({}, { duration: 1 }, 0);
  return timeline;
}

/** One master timeline, scrubbed by one ScrollTrigger over the tall tour container. */
export function useScrollProgress(container: RefObject<HTMLElement | null>) {
  const [timeline] = useState(createMasterTimeline);
  const lenisRef = useRef<Lenis | null>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    // Reduced motion keeps the native scroll: no smoothing and no scrub lag.
    const lenis = still ? null : new Lenis({ autoRaf: false });
    lenisRef.current = lenis;
    const raf = (seconds: number) => lenis?.raf(seconds * 1000);
    lenis?.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: 'top top',
      end: 'bottom bottom',
      scrub: still ? true : SCRUB_SECONDS,
      animation: timeline,
    });

    return () => {
      trigger.kill();
      gsap.ticker.remove(raf);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [container, timeline, still]);

  const getProgress = useCallback(() => timeline.time(), [timeline]);

  const scrollToProgress = useCallback(
    (progress: number) => {
      const element = container.current;
      if (!element) return;
      const top = element.getBoundingClientRect().top + window.scrollY;
      const distance = element.offsetHeight - window.innerHeight;
      const target = top + progress * distance;
      if (lenisRef.current) lenisRef.current.scrollTo(target, { duration: 1.6 });
      else window.scrollTo(0, target);
    },
    [container],
  );

  return { timeline, getProgress, scrollToProgress };
}
