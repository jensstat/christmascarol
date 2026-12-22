import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { usePlayer } from '../store/player';
import { useReading } from '../store/reading';
import { useSettings } from '../store/settings';

const initial = {
  settings: useSettings.getState(),
  player: usePlayer.getState(),
  reading: useReading.getState(),
};

// jsdom mangler scrollIntoView og scrollTo.
Element.prototype.scrollIntoView = () => {};
window.scrollTo = () => {};
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

afterEach(() => {
  cleanup();
  localStorage.clear();
  useSettings.setState(initial.settings, true);
  usePlayer.setState(initial.player, true);
  useReading.setState(initial.reading, true);
});
