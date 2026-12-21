import { Navigate, Route, Routes } from 'react-router';
import { StavePage } from '../features/reader/StavePage';
import { Layout } from './Layout';
import { NotFound } from './NotFound';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/stave/1" replace />} />
        <Route path="stave/:n" element={<StavePage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
