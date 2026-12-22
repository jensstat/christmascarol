import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { Audio, Stave } from '../../content';
import { credit, scanCredit } from '../../content/artists';
import { usePlayer } from '../../store/player';
import { timeAt } from '../audio/audiobook';
import type { FlatParagraph } from '../reader/flatten';
import { captionAt, captions } from './captions';
import { bellTimes } from '../fire/bells';
import { useBells } from '../fire/useFireSound';
import { closeShow } from './openShow';
import { ShowBar } from './ShowBar';
import { shotsFor } from './shots';
import './show.css';

const WORDS = ['One', 'Two', 'Three', 'Four', 'Five'];
const dir = `${import.meta.env.BASE_URL}illustrations/`;
const NO_LINES: number[][] = [];
const lineFiles = import.meta.glob<number[][]>('../../content/lines/stave-*.json', { import: 'default' });

/** Tidspunktet for hver tekst under bildene. Tom til filen er lastet. */
function useLines(stave: number): number[][] {
  const [lines, setLines] = useState<{ stave: number; starts: number[][] }>();
  useEffect(() => {
    let current = true;
    lineFiles[`../../content/lines/stave-${stave}.json`]?.()
      .then((starts) => current && setLines({ stave, starts }))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [stave]);
  return lines?.stave === stave ? lines.starts : NO_LINES;
}

/**
 * Knappene vises en liten stund etter at musen, en finger eller en tast er brukt, også på pause. Med lydpanelet
 * åpent får man litt lengre tid. Når knappene forsvinner, lukkes panelet, så bare bildet og teksten står igjen.
 */
function useControls() {
  const [awake, setAwake] = useState(true);
  const [sounds, setSounds] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Rett etter at man har skjult knappene, skal ikke en skjelvende hånd på musen hente dem fram igjen. */
  const quietUntil = useRef(0);

  const hide = () => {
    clearTimeout(timer.current);
    setAwake(false);
    setSounds(false);
  };
  const wake = (open = sounds) => {
    setAwake(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(hide, open ? 8000 : 4000);
  };
  useEffect(() => {
    timer.current = setTimeout(() => setAwake(false), 4000);
    return () => clearTimeout(timer.current);
  }, []);
  return {
    awake,
    sounds,
    wake,
    toggle: () => {
      if (!awake) return wake();
      quietUntil.current = performance.now() + 800;
      hide();
    },
    onMove: () => {
      if (performance.now() > quietUntil.current) wake();
    },
    setSounds: (open: boolean) => {
      setSounds(open);
      wake(open);
    },
  };
}

/** Flammen på tittelkortet. Den tennes når forestillingen begynner, og slukkes når boka er slutt. */
function Flame({ out = false }: { out?: boolean }) {
  return (
    <svg className={out ? 'flame out' : 'flame'} viewBox="0 0 20 40" aria-hidden="true">
      <path className="smoke" d="M10 26c-4-5 4-8 0-13s3-7 0-12" />
      <g>
        <path d="M10 0C16 12 19 18 19 26a9 9 0 0 1-18 0C1 18 4 12 10 0Z" fill="#e9a23b" />
        <path d="M10 16c3 6 4.5 8 4.5 12a4.5 4.5 0 0 1-9 0c0-4 1.5-6 4.5-12Z" fill="#fbe7ae" />
      </g>
    </svg>
  );
}

/**
 * Lysbildeforestilling: bildene i full skjerm mens lydboken leser, med det som leses, under. Oppkalt etter
 * viktorianernes «magic lantern». Går videre fra stave til stave sammen med lydboken.
 */
export function Show({
  stave,
  audio,
  paragraphs,
}: {
  stave: Stave;
  audio: Audio;
  paragraphs: FlatParagraph[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { index, fraction, playing, play, pause, goTo } = usePlayer();
  const { awake, sounds, wake, toggle, onMove, setSounds } = useControls();
  /** Om knappene var framme da fingeren eller musen ble trykket ned. */
  const wasAwake = useRef(true);
  const shots = useMemo(() => shotsFor(stave, audio), [stave, audio]);
  const lines = useLines(stave.number);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    // Esc går ut av full skjerm før dialogen får vite om det.
    const onFullscreen = () => {
      if (!document.fullscreenElement) closeShow();
    };
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => document.removeEventListener('fullscreenchange', onFullscreen);
  }, []);

  const last = paragraphs.length - 1;
  const time = timeAt(audio, index, Math.min(fraction, 1));
  const ended = !playing && index === last && fraction >= 1;
  // Før første avsnitt sier Keeble hva han skal lese.
  const intro = index === 0 && fraction === 0;
  const now = ended || intro ? -1 : shots.findLastIndex((s) => s.start <= time);
  const shot = shots[now];
  const parts = useMemo(() => captions(paragraphs[index]?.text ?? ''), [paragraphs, index]);
  const part = captionAt(parts, lines[index], time, fraction);

  const bells = useMemo(() => bellTimes(stave.number, paragraphs, lines), [stave, paragraphs, lines]);
  useBells(bells, time);

  const onKey = (e: KeyboardEvent) => {
    if (e.key.toLowerCase() === 'h' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      toggle();
      return;
    }
    wake();
    // Skyveknappene bruker piltastene selv.
    if ((e.target as Element).closest('input') && e.key !== ' ') return;
    if (e.key === 'ArrowRight') goTo(Math.min(last, index + 1));
    else if (e.key === 'ArrowLeft') goTo(Math.max(0, index - 1));
    else if (e.key === ' ' && !(e.target as Element).closest('button, a')) (playing ? pause : play)();
    else return;
    if (e.key !== ' ' || !(e.target as Element).closest('button, a')) e.preventDefault();
  };

  return (
    // Trykk på bildet er en snarvei. Tasten H gjør det samme.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialog}
      className={`show${awake ? ' awake' : ''}${playing ? '' : ' paused'}`}
      aria-label="Lantern show"
      onCancel={(e) => {
        e.preventDefault();
        closeShow();
      }}
      onKeyDown={onKey}
      onPointerMove={onMove}
      onPointerDown={() => {
        wasAwake.current = awake;
        wake();
      }}
      // Et trykk på bildet skjuler knappene. Var de borte, henter trykket dem fram.
      onClick={(e) => {
        if (wasAwake.current && !(e.target as Element).closest('.show-bar, a')) toggle();
      }}
    >
      {/* Et svakt skjær av bildet ut i rommet, så det ikke står alene i alt det svarte. */}
      <div className="glow" aria-hidden="true">
        {shots.slice(Math.max(0, now - 1), now + 2).map((s) => (
          <picture key={s.key} className={s === shot ? 'on' : ''}>
            <source srcSet={dir + s.ill.file.replace(/\.jpg$/, '.avif')} type="image/avif" />
            <img src={dir + s.ill.file} alt="" />
          </picture>
        ))}
      </div>
      <div className="screen">
        <div className={`card${shot ? '' : ' on'}`}>
          {ended ? (
            <>
              <Flame out />
              <p className="end">
                {stave.number === 5 ? 'The End' : `End of Stave ${WORDS[stave.number - 1]}`}
              </p>
            </>
          ) : (
            <>
              <Flame />
              <div className={stave.number === 1 ? 'titles opening' : 'titles'}>
                {stave.number === 1 && (
                  <div className="book">
                    <p className="name">A Christmas Carol</p>
                    <p>by Charles Dickens</p>
                  </div>
                )}
                <div className="stave">
                  <p>Stave {WORDS[stave.number - 1]}</p>
                  <h2>{stave.title}</h2>
                </div>
              </div>
            </>
          )}
        </div>
        {/* Forrige og neste er med, så de kan tone over i hverandre. */}
        {shots.slice(Math.max(0, now - 1), now + 2).map((s) => (
          <div key={s.key} className={`shot${s === shot ? ' on' : ''}`} aria-hidden={s !== shot}>
            <picture
              style={
                {
                  aspectRatio: `${s.ill.width} / ${s.ill.height}`,
                  '--ratio': s.ill.width / s.ill.height,
                } as object
              }
            >
              <source srcSet={dir + s.ill.file.replace(/\.jpg$/, '.avif')} type="image/avif" />
              <img
                src={dir + s.ill.file}
                alt={s.ill.alt}
                className={s.close ? 'close' : ''}
                style={{
                  animationDuration: `${s.end - s.start + 4}s`,
                  transformOrigin: `${s.point[0]}% ${s.point[1]}%`,
                }}
              />
            </picture>
          </div>
        ))}
      </div>
      <p className="line" key={`${index}-${part}`}>
        {!intro && !ended && parts[part]}
      </p>
      <p className="credit">
        {shot && (
          <>
            {credit(shot.ill)}
            {shot.ill.scan && (
              <>
                {' · '}
                <a href={shot.ill.scan.url} target="_blank" rel="noreferrer">
                  {scanCredit(shot.ill.scan)}
                </a>
              </>
            )}
          </>
        )}
      </p>
      <ShowBar
        stave={stave.number}
        audio={audio}
        time={ended ? audio.duration : time}
        sounds={sounds}
        setSounds={setSounds}
      />
    </dialog>
  );
}
