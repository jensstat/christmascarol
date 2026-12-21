import { Route, Routes } from 'react-router';
import { StavePage } from '../features/reader/StavePage';
import { TitlePage } from '../features/title/TitlePage';
import { Layout } from './Layout';
import { NotFound } from './NotFound';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TitlePage />} />
        <Route path="stave/:n" element={<StavePage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
