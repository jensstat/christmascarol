import { Route, Routes } from 'react-router';
import { TitlePage } from '../features/title/TitlePage';
import { Layout } from './Layout';
import { NotFound } from './NotFound';
import { StaveRoute } from './StaveRoute';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TitlePage />} />
        <Route path="stave/:n" element={<StaveRoute />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
