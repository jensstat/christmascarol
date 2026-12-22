import { isBreath } from './breath';

const RATE = 48_000;
const SIZE = 1024;
const wave = (level: number) => Float32Array.from({ length: SIZE }, (_, i) => (i % 2 ? level : -level));
/** Styrken i hvert bånd, gitt som en funksjon av frekvensen. */
const spectrum = (at: (hertz: number) => number) =>
  Uint8Array.from({ length: SIZE / 2 }, (_, i) => at((i * RATE) / SIZE));

describe('pusten som blåser ut lyset', () => {
  const breath = spectrum((hz) => (hz < 500 ? 230 : hz < 1500 ? 60 : 10));
  const speech = spectrum((hz) => (hz < 4000 ? 150 : 40));

  it('kjenner igjen et kraftig pust', () => {
    expect(isBreath(wave(0.3), breath, RATE / SIZE)).toBe(true);
  });

  it('reagerer ikke på stillhet, tale eller et svakt sus', () => {
    expect(
      isBreath(
        wave(0),
        spectrum(() => 0),
        RATE / SIZE,
      ),
    ).toBe(false);
    expect(isBreath(wave(0.3), speech, RATE / SIZE)).toBe(false);
    expect(isBreath(wave(0.02), breath, RATE / SIZE)).toBe(false);
  });
});
