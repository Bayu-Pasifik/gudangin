import { lazy, Suspense } from 'react';

const Scene = lazy(() => import('./three/Scene'));

export function App() {
  return (
    <main style={{ height: '100vh' }}>
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
    </main>
  );
}
