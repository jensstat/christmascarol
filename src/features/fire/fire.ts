/**
 * Lager lyden av et peisbål, så vi slipper å hente et opptak: en lav, ujevn dur fra flammene, litt sus og
 * mange små knitrelyder. Gir en løkke der slutten går over i begynnelsen.
 */
export function renderFire(
  rate: number,
  seconds: number,
  random: () => number = Math.random,
): Float32Array<ArrayBuffer> {
  const loop = Math.floor(rate * seconds);
  const overlap = Math.floor(rate * 1.5);
  const n = loop + overlap;
  const out = new Float32Array(n);
  const noise = () => random() * 2 - 1;

  // Flammene: brun støy uten de aller dypeste tonene, som ånder langsomt.
  let brown = 0;
  let slow = 0;
  let breath = 0.5;
  let target = 0.5;
  let hiss = 0;
  for (let i = 0; i < n; i++) {
    if (i % Math.floor(rate * 0.35) === 0) target = 0.25 + random() * 0.75;
    breath += (target - breath) / (rate * 0.4);
    brown = (brown + noise() * 0.06) * 0.995;
    slow += (brown - slow) * 0.004;
    const white = noise();
    hiss += (white - hiss) * 0.35;
    out[i] = (brown - slow) * 0.32 * breath + (white - hiss) * 0.004 * breath;
  }

  /** Én knitrelyd: et kort støt av støy gjennom en smal resonans. */
  const crack = (at: number, strength: number, pitch: number, length: number) => {
    const samples = Math.floor(rate * length);
    const w = (2 * Math.PI * pitch) / rate;
    const r = 0.93;
    let y1 = 0;
    let y2 = 0;
    for (let k = 0; k < samples && at + k < n; k++) {
      const push = noise() * Math.exp((-7 * k) / samples);
      const y = push + 2 * r * Math.cos(w) * y1 - r * r * y2;
      y2 = y1;
      y1 = y;
      out[at + k]! += y * strength * 0.12;
    }
  };

  let t = 0;
  while (t < n) {
    t += Math.floor((-Math.log(1 - random()) / 5) * rate);
    // Mange svake, få sterke.
    crack(t, 0.08 + 0.5 * random() ** 5, 1400 + random() * 3800, 0.003 + random() * 0.009);
    if (random() < 0.05) {
      // En vedkubbe som sprekker: en rask rekke.
      let at = t;
      for (let k = 0; k < 5 + random() * 12; k++) {
        at += Math.floor(rate * (0.006 + random() * 0.05));
        crack(at, 0.1 + 0.35 * random() ** 3, 1000 + random() * 2800, 0.004 + random() * 0.012);
      }
      crack(t, 0.45, 500 + random() * 500, 0.035);
    }
  }

  // Ton halen inn i begynnelsen, så løkken ikke klikker.
  const result = out.slice(0, loop);
  for (let i = 0; i < overlap; i++) {
    const a = i / overlap;
    result[i] = out[i]! * Math.sqrt(a) + out[loop + i]! * Math.sqrt(1 - a);
  }
  for (let i = 0; i < loop; i++) result[i] = Math.tanh(result[i]!);
  return result;
}
