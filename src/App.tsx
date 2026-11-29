import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FlatTour } from './components/FlatTour';
import { Packages } from './components/Packages';
import { Tour } from './components/Tour';
import { hasWebGL2 } from './three/hasWebGL';

export function App() {
  const [webgl] = useState(hasWebGL2);

  return (
    <main>
      {webgl ? (
        <ErrorBoundary fallback={<FlatTour />}>
          <Tour />
        </ErrorBoundary>
      ) : (
        <FlatTour />
      )}
      <Packages />
    </main>
  );
}
