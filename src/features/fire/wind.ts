/** Vind rundt hushjørnet: støy gjennom et smalt filter som langsomt flytter seg og svulmer. */
export function startWind(context: BaseAudioContext, out: AudioNode) {
  const seconds = 11;
  const buffer = context.createBuffer(2, Math.floor(context.sampleRate * seconds), context.sampleRate);
  for (let ear = 0; ear < 2; ear++) {
    const data = buffer.getChannelData(ear);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const noise = context.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  /** Ett drag: tonehøyden og styrken går opp og ned i hver sin takt, så vinden aldri gjentar seg. */
  const draught = (pitch: number, sway: number, q: number, level: number, slow: number) => {
    const band = context.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = pitch;
    band.Q.value = q;
    const gain = context.createGain();
    gain.gain.value = level;
    for (const [rate, depth, param] of [
      [slow, sway, band.frequency],
      [slow * 1.7, level * 0.6, gain.gain],
      [slow * 0.63, level * 0.35, gain.gain],
    ] as const) {
      const lfo = context.createOscillator();
      lfo.frequency.value = rate;
      const amount = context.createGain();
      amount.gain.value = depth;
      lfo.connect(amount).connect(param);
      lfo.start();
    }
    noise.connect(band).connect(gain).connect(out);
  };
  draught(260, 90, 1.2, 0.4, 0.07);
  draught(620, 180, 7, 0.24, 0.11);
  noise.start();
}
