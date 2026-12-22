import { lazy, Suspense } from 'react';
import { loaded, preloadStavePage } from './stavePageLoader';

const LazyStavePage = lazy(() => preloadStavePage().then((C) => ({ default: C })));

export function StaveRoute() {
  const Loaded = loaded;
  if (Loaded) return <Loaded />;
  return (
    <Suspense fallback={<main id="main" className="reader" aria-busy="true" />}>
      <LazyStavePage />
    </Suspense>
  );
}
