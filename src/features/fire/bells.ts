import type { FlatParagraph } from '../reader/flatten';
import { captions } from '../show/captions';

type Ring = 'quarter' | 'one' | 'twelve' | 'peal';

/** Der en klokke slår i fortellingen. `at` er ordene som leses idet den slår. */
export const BELLS: { stave: number; paragraph: string; at: string; ring: Ring }[] = [
  { stave: 2, paragraph: 'the-hour-itself-10', at: 'Ding, dong!', ring: 'quarter' },
  { stave: 2, paragraph: 'the-hour-itself-12', at: 'Ding, dong!', ring: 'quarter' },
  { stave: 2, paragraph: 'the-hour-itself-14', at: 'Ding, dong!', ring: 'quarter' },
  { stave: 2, paragraph: 'the-hour-itself-16', at: 'Ding, dong!', ring: 'quarter' },
  { stave: 2, paragraph: 'a-strange-figure-1', at: 'the hour bell sounded', ring: 'one' },
  { stave: 3, paragraph: 'nothing-at-all-3', at: 'the Bell struck One', ring: 'one' },
  { stave: 3, paragraph: 'the-spirit-grows-old-7', at: 'The chimes were ringing', ring: 'quarter' },
  { stave: 3, paragraph: 'ignorance-and-want-9', at: 'The bell struck twelve', ring: 'twelve' },
  { stave: 5, paragraph: 'the-bedpost-11', at: 'Clash, clang, hammer', ring: 'peal' },
];

/** Når klokkene slår i lydboken, ut fra tidspunktene til tekstene under bildene. */
export function bellTimes(stave: number, paragraphs: FlatParagraph[], lines: number[][]) {
  return BELLS.filter((b) => b.stave === stave).flatMap(({ paragraph, at, ring }) => {
    const index = paragraphs.findIndex((p) => p.id === paragraph);
    const part = captions(paragraphs[index]?.text ?? '').findIndex((t) => t.includes(at));
    const time = lines[index]?.[part];
    return time === undefined ? [] : [{ time, ring }];
  });
}

/** Deltonene i en kirkeklokke: [forhold til slagtonen, styrke, etterklang i sekunder]. */
const PARTIALS = [
  [0.5, 0.5, 7],
  [1, 0.6, 5],
  [1.19, 0.45, 4],
  [1.5, 0.2, 3],
  [2, 0.5, 2.4],
  [2.67, 0.18, 1.4],
  [4.1, 0.1, 0.7],
] as const;

function strike(context: BaseAudioContext, out: AudioNode, at: number, pitch: number, level: number) {
  for (const [ratio, strength, length] of PARTIALS) {
    const tone = context.createOscillator();
    tone.frequency.value = pitch * ratio;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level * strength, at + 0.006);
    gain.gain.setTargetAtTime(0, at + 0.006, length / 4);
    tone.connect(gain).connect(out);
    tone.start(at);
    tone.stop(at + length * 1.6);
  }
}

export function ring(context: BaseAudioContext, out: AudioNode, kind: Ring, at = context.currentTime + 0.05) {
  if (kind === 'quarter') {
    strike(context, out, at, 415, 0.1);
    strike(context, out, at + 0.8, 330, 0.1);
  } else if (kind === 'one') strike(context, out, at, 147, 0.2);
  else if (kind === 'twelve')
    for (let i = 0; i < 12; i++) strike(context, out, at + i * 2.4, 147, 0.17 - i * 0.004);
  else {
    // Seks klokker som bytter plass fra runde til runde, slik engelske kirkeklokker ringer.
    const bells = [494, 440, 392, 370, 330, 294];
    const order = [0, 1, 2, 3, 4, 5];
    for (let round = 0; round < 12; round++) {
      order.forEach((b, i) =>
        strike(context, out, at + round * 1.75 + i * 0.27, bells[b]!, 0.06 * (1 - round / 16)),
      );
      for (let i = round % 2; i + 1 < 6; i += 2) [order[i], order[i + 1]] = [order[i + 1]!, order[i]!];
    }
  }
}
