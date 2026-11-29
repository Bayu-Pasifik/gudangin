import { lazy, Suspense, useRef } from 'react';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { LoadingScreen } from './LoadingScreen';
import { SceneFade } from './SceneFade';
import { TourOverlay } from './TourOverlay';
import './Tour.css';

const Scene = lazy(() => import('../three/Scene'));

export function Tour() {
  const container = useRef<HTMLDivElement>(null);
  const { timeline, getProgress, scrollToProgress } = useScrollProgress(container);
  const inView = useInView(container);
  const still = useReducedMotion();

  return (
    <div className="tour" ref={container}>
      <div className="tour__stage">
        <Suspense fallback={<LoadingScreen progress={0} />}>
          <Scene getProgress={getProgress} active={inView} />
        </Suspense>
        {still && <SceneFade getProgress={getProgress} />}
        <TourOverlay
          timeline={timeline}
          getProgress={getProgress}
          scrollToProgress={scrollToProgress}
        />
      </div>
    </div>
  );
}
