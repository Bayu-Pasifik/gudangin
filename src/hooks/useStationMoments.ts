import { gsap } from 'gsap';
import { useLayoutEffect, type RefObject } from 'react';
import type { Range } from '../data/types';
import { useReducedMotion } from './useReducedMotion';

interface Options {
  /** The first panel is visible on load; the last one stays at the end. */
  enter: boolean;
  exit: boolean;
}

/** Registers the enter, detail, metric and exit moments on the master timeline. */
export function useStationMoments(
  ref: RefObject<HTMLElement | null>,
  timeline: gsap.core.Timeline,
  [from, to]: Range,
  { enter, exit }: Options,
) {
  const still = useReducedMotion();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const span = to - from;
    const tweens: gsap.core.Tween[] = [];
    // Reduced motion fades only; nothing slides.
    const slide = still ? 0 : 28;
    const hidden = { autoAlpha: 0, y: slide };
    const shown = { autoAlpha: 1, y: 0 };

    const add = (tween: gsap.core.Tween, at: number) => {
      timeline.add(tween, from + span * at);
      tweens.push(tween);
    };
    const reveal = (selector: string, at: number) => {
      const items = root.querySelectorAll(selector);
      if (items.length === 0) return;
      const vars = { ...shown, duration: span * 0.1, stagger: span * 0.05, ease: 'power3.out' };
      add(gsap.fromTo(items, hidden, vars), at);
    };

    if (enter) {
      add(gsap.fromTo(root, hidden, { ...shown, duration: span * 0.15, ease: 'power3.out' }), 0);
      reveal('[data-moment="detail"]', 0.18);
      reveal('[data-moment="metric"]', 0.4);
    }
    if (exit) {
      const away = { autoAlpha: 0, y: -slide, duration: span * 0.12, immediateRender: false };
      add(gsap.fromTo(root, shown, { ...away, ease: 'power2.inOut' }), 0.88);
    }

    return () => tweens.forEach((tween) => tween.revert());
  }, [ref, timeline, from, to, enter, exit, still]);
}
