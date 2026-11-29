import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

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

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const lenis = new Lenis({ autoRaf: false });
    lenisRef.current = lenis;
    const raf = (seconds: number) => lenis.raf(seconds * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: 'top top',
      end: 'bottom bottom',
      scrub: SCRUB_SECONDS,
      animation: timeline,
    });

    return () => {
      trigger.kill();
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [container, timeline]);

  const getProgress = useCallback(() => timeline.time(), [timeline]);

  const scrollToProgress = useCallback(
    (progress: number) => {
      const element = container.current;
      if (!element) return;
      const top = element.getBoundingClientRect().top + window.scrollY;
      const distance = element.offsetHeight - window.innerHeight;
      lenisRef.current?.scrollTo(top + progress * distance, { duration: 1.6 });
    },
    [container],
  );

  return { timeline, getProgress, scrollToProgress };
}
