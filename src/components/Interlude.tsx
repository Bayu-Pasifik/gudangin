import { useRef } from 'react';
import type { Range } from '../data/types';
import { useStationMoments } from '../hooks/useStationMoments';
import './Interlude.css';

interface Props {
  text: string;
  range: Range;
  timeline: gsap.core.Timeline;
}

/** Short line shown in the gap between two stations so the scroll never feels empty. */
export function Interlude({ text, range, timeline }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  useStationMoments(ref, timeline, range, { enter: true, exit: true });
  return (
    <p ref={ref} className="interlude">
      {text}
    </p>
  );
}
