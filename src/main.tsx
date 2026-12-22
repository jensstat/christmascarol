import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { registerOffline } from './features/offline/register';
import './styles/global.css';
import './components/components.css';

// Quizen er fjernet; rydd bort lagrede svar fra tidligere besøk.
localStorage.removeItem('carol-progress');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerOffline();
