import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { usePlayer } from '../store/player';
import { useProgress } from '../store/progress';
import { useSettings } from '../store/settings';

const initial = {
  settings: useSettings.getState(),
  progress: useProgress.getState(),
  player: usePlayer.getState(),
};

// jsdom mangler scrollIntoView og scrollTo.
Element.prototype.scrollIntoView = () => {};
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  localStorage.clear();
  useSettings.setState(initial.settings, true);
  useProgress.setState(initial.progress, true);
  usePlayer.setState(initial.player, true);
});
