import { useEffect } from 'react';
import { usePlayer } from '../../store/player';

/** Kort pause før lydboken går videre, så den ikke rekker å si noe når man går fra en hjelp til en annen. */
const RESUME_MS = 400;

/** Stedet lydboken ble holdt på (seek og stave), eller null når det ikke er vi som har stoppet den. */
let held: { seek: number; stave: number } | null = null;
let timer = 0;

function hold() {
  window.clearTimeout(timer);
  const { playing, seek, stave, pause } = usePlayer.getState();
  if (!playing) return;
  held = { seek, stave };
  pause();
}

function release() {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    const { playing, seek, stave, play } = usePlayer.getState();
    // Har leseren selv brukt spilleren i mellomtiden, gjelder det.
    if (held && !playing && held.seek === seek && held.stave === stave) play();
    held = null;
  }, RESUME_MS);
}

/** Lydboken venter mens leseren ser på en hjelp, og går videre når den lukkes. */
export function useHoldAudio(open: boolean) {
  useEffect(() => {
    if (!open) return;
    hold();
    return release;
  }, [open]);
}
