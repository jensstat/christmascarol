import type { Audio } from '../../content';

/** Indeksen til avsnittet som leses ved tiden t (det siste som har startet). */
export function paragraphAt(starts: number[], t: number): number {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid]! <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Tid → avsnitt og hvor langt i avsnittet (0–1). */
export function positionAt(audio: Audio, t: number): { index: number; fraction: number } {
  const index = paragraphAt(audio.starts, t);
  const start = audio.starts[index]!;
  const end = audio.starts[index + 1] ?? audio.duration;
  return { index, fraction: end > start ? Math.min(1, Math.max(0, (t - start) / (end - start))) : 0 };
}

/** Avsnitt og fraksjon → tid i sekunder. */
export function timeAt(audio: Audio, index: number, fraction: number): number {
  const start = audio.starts[index] ?? 0;
  const end = audio.starts[index + 1] ?? audio.duration;
  return start + (end - start) * fraction;
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}
