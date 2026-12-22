/** Så lenge må det blåse før lyset slukker, så et enkelt smell ikke er nok. */
const HOLD = 250;

/**
 * Om lyden er et pust rett mot mikrofonen: sterk, og nesten bare dype toner. Tale og musikk har mer av de
 * lyse tonene. `wave` er bølgen (−1 til 1), og `spectrum` er styrken (0–255) fra dyp til lys.
 */
export function isBreath(wave: Float32Array, spectrum: Uint8Array, hertzPerBin: number): boolean {
  let power = 0;
  for (const x of wave) power += x * x;
  if (Math.sqrt(power / wave.length) < 0.08) return false;
  let low = 0;
  let all = 0;
  spectrum.forEach((v, i) => {
    const energy = (v / 255) ** 2;
    all += energy;
    if (i * hertzPerBin < 500) low += energy;
  });
  return all > 0 && low / all > 0.35;
}

/**
 * Lytter etter et pust og kaller `onBreath` én gang. Lyden blir bare målt her i nettleseren: den tas ikke opp
 * og sendes ikke noe sted. Funksjonen den gir tilbake, slår av mikrofonen.
 */
export async function listenForBreath(onBreath: () => void): Promise<() => void> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  context.createMediaStreamSource(stream).connect(analyser);
  const wave = new Float32Array(analyser.fftSize);
  const spectrum = new Uint8Array(analyser.frequencyBinCount);
  let since = 0;
  const stop = () => {
    clearInterval(timer);
    stream.getTracks().forEach((t) => t.stop());
    if (context.state !== 'closed') void context.close();
  };
  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(wave);
    analyser.getByteFrequencyData(spectrum);
    const now = performance.now();
    if (!isBreath(wave, spectrum, context.sampleRate / analyser.fftSize)) since = 0;
    else if (!since) since = now;
    else if (now - since >= HOLD) {
      stop();
      onBreath();
    }
  }, 40);
  return stop;
}
