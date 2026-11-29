import { gsap } from 'gsap';
import { useEffect, useRef } from 'react';
import { formatNumber } from '../data/format';
import type { Metric } from '../data/types';
import { useLiveData } from '../hooks/useLiveData';
import { useReducedMotion } from '../hooks/useReducedMotion';
import './MetricCard.css';

const COUNT_SECONDS = 0.6;

export function MetricCard({ metric }: { metric: Metric }) {
  const value = useLiveData((snapshot) => snapshot.metrics[metric.key]);
  const number = useRef<HTMLSpanElement>(null);
  const shown = useRef({ value });
  const decimals = metric.decimals ?? 0;
  const still = useReducedMotion();

  // React renders the first value only; later values are tweened straight into the node.
  const initial = useRef(formatNumber(value, decimals));

  useEffect(() => {
    const tween = gsap.to(shown.current, {
      value,
      duration: still ? 0 : COUNT_SECONDS,
      ease: 'power2.out',
      onUpdate: () => {
        if (number.current) {
          number.current.textContent = formatNumber(shown.current.value, decimals);
        }
      },
    });
    return () => {
      tween.kill();
    };
  }, [value, decimals, still]);

  const unit = metric.unit && (metric.unit === '%' ? '%' : ` ${metric.unit}`);

  return (
    <li className="metric" data-moment="metric">
      <p className="metric__value">
        <span ref={number}>{initial.current}</span>
        {unit && <span className="metric__unit">{unit}</span>}
      </p>
      <p className="metric__label">
        <span className="metric__dot" aria-hidden="true" />
        {metric.label}
      </p>
    </li>
  );
}
