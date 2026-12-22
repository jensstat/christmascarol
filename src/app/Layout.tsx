import { Outlet } from 'react-router';
import { Header } from '../features/reader/Header';
import { useFireSound } from '../features/fire/useFireSound';
import { useApplySettings } from './useApplySettings';

export function Layout() {
  useApplySettings();
  useFireSound();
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
