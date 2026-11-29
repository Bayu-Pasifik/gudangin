import { lazy, Suspense, useRef } from 'react';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { LoadingScreen } from './LoadingScreen';
import './Tour.css';

const Scene = lazy(() => import('../three/Scene'));

export function Tour() {
  const container = useRef<HTMLDivElement>(null);
  const { getProgress } = useScrollProgress(container);

  return (
    <div className="tour" ref={container}>
      <div className="tour__stage">
        <Suspense fallback={<LoadingScreen progress={0} />}>
          <Scene getProgress={getProgress} />
        </Suspense>
      </div>
    </div>
  );
}
