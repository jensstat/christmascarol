import { renderFire } from './fire';

/** Samme tall hver gang, så testen ikke svinger. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

it('er svak nok, knitrer, og går uten klikk i løkke', () => {
  const rate = 22050;
  const fire = renderFire(rate, 8, seeded(7));
  expect(fire).toHaveLength(rate * 8);
  let sum = 0;
  let peak = 0;
  let jump = 0;
  for (let i = 0; i < fire.length; i++) {
    sum += fire[i]! ** 2;
    peak = Math.max(peak, Math.abs(fire[i]!));
    if (i > 0) jump = Math.max(jump, Math.abs(fire[i]! - fire[i - 1]!));
  }
  const rms = Math.sqrt(sum / fire.length);
  expect(rms).toBeGreaterThan(0.005);
  expect(rms).toBeLessThan(0.1);
  expect(peak).toBeLessThan(1);
  // Knitringen stikker tydelig opp av duren.
  expect(peak / rms).toBeGreaterThan(6);
  expect(Math.abs(fire[0]! - fire.at(-1)!)).toBeLessThan(jump);
});
