import { usePlayer } from './player';
import { resolveTheme, useSettings } from './settings';

describe('settings', () => {
  it('følger systemet til brukeren har valgt tema', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
  });

  it('lagres i localStorage', () => {
    useSettings.getState().setTheme('dark');
    useSettings.getState().setFontSize('large');
    const saved = JSON.parse(localStorage.getItem('carol-settings')!);
    expect(saved.state).toMatchObject({ theme: 'dark', fontSize: 'large' });
  });

  it('går gjennom farten 1×, 1,25×, 1,5×', () => {
    const rates = [1, 2, 3].map(() => (useSettings.getState().cycleRate(), useSettings.getState().rate));
    expect(rates).toEqual([1.25, 1.5, 1]);
  });
});

describe('player', () => {
  it('nullstilles når man bytter stave', () => {
    usePlayer.getState().load(1);
    usePlayer.getState().play(3);
    expect(usePlayer.getState()).toMatchObject({ index: 3, playing: true });
    usePlayer.getState().load(2);
    expect(usePlayer.getState()).toMatchObject({ stave: 2, index: 0, playing: false });
  });
});
