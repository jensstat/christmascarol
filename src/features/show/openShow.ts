import { usePlayer } from '../../store/player';

/** Må kalles rett fra et klikk, ellers får vi verken full skjerm eller lyd. */
export function openShow() {
  usePlayer.getState().setShow(true);
  usePlayer.getState().play();
  // iPhone har ikke full skjerm for nettsider; da fyller forestillingen vinduet i stedet.
  document.documentElement.requestFullscreen?.().catch(() => {});
}

export function closeShow() {
  usePlayer.getState().setShow(false);
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
}
