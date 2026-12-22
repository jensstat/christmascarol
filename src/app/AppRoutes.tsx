import { lazy, Suspense, type ReactNode } from 'react';
import { Route, Routes } from 'react-router';
import { TitlePage } from '../features/title/TitlePage';
import { Layout } from './Layout';
import { NotFound } from './NotFound';
import { StaveRoute } from './StaveRoute';

const GalleryPage = lazy(() =>
  import('../features/gallery/GalleryPage').then((m) => ({ default: m.GalleryPage })),
);
const ScenesPage = lazy(() =>
  import('../features/scenes/ScenesPage').then((m) => ({ default: m.ScenesPage })),
);
const MapPage = lazy(() => import('../features/map/MapPage').then((m) => ({ default: m.MapPage })));
const SearchPage = lazy(() =>
  import('../features/search/SearchPage').then((m) => ({ default: m.SearchPage })),
);

const loading = (page: ReactNode) => (
  <Suspense fallback={<main id="main" className="page" aria-busy="true" />}>{page}</Suspense>
);

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TitlePage />} />
        <Route path="stave/:n" element={<StaveRoute />} />
        <Route path="pictures" element={loading(<GalleryPage />)} />
        <Route path="scenes" element={loading(<ScenesPage />)} />
        <Route path="london" element={loading(<MapPage />)} />
        <Route path="search" element={loading(<SearchPage />)} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
