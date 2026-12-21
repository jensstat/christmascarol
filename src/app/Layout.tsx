import { Outlet } from 'react-router';
import { Header } from '../features/reader/Header';
import { useApplySettings } from './useApplySettings';

export function Layout() {
  useApplySettings();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to text
      </a>
      <Header />
      <Outlet />
    </>
  );
}
