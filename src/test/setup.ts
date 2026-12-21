import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { usePlayer } from '../store/player';
import { useSettings } from '../store/settings';

const initial = {
  settings: useSettings.getState(),
  player: usePlayer.getState(),
};

// jsdom mangler scrollIntoView og scrollTo.
Element.prototype.scrollIntoView = () => {};
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  localStorage.clear();
  useSettings.setState(initial.settings, true);
  usePlayer.setState(initial.player, true);
});
