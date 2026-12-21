import { useRef } from 'react';
import type { Illustration } from '../../content';

const dir = `${import.meta.env.BASE_URL}illustrations/`;

const CREDIT = {
  leech: 'John Leech, 1843',
  williams: 'George Alfred Williams, 1905',
  rackham: 'Arthur Rackham, 1915',
} as const;

/** Lat lasting også i dialogen: bildet hentes først når det vises. */
function Picture({ ill }: { ill: Illustration }) {
  const base = ill.file.replace(/\.jpg$/, '');
  return (
    <picture>
      <source srcSet={`${dir}${base}.avif`} type="image/avif" />
      <img
        src={`${dir}${ill.file}`}
        alt={ill.alt}
        width={ill.width}
        height={ill.height}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

/** En av John Leechs illustrasjoner fra førsteutgaven (1843). Klikk for å forstørre. */
export function Figure({ illustration: ill }: { illustration: Illustration }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <figure className={ill.width > ill.height ? 'fig wide' : 'fig'}>
      <button
        type="button"
        className="fig-open"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        {/* Knappens navn blir alt-teksten pluss «Enlarge», så beskrivelsen går ikke tapt. */}
        <Picture ill={ill} />
        <span className="visually-hidden">Enlarge</span>
      </button>
      <figcaption>
        {ill.title}
        <span> · {CREDIT[ill.artist ?? 'leech']}</span>
      </figcaption>
      {/* Tastaturet lukker med Esc (innebygd i <dialog>) eller Close-knappen; klikket er bare for mus. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={dialog}
        className="fig-zoom"
        aria-label={ill.title}
        onClick={(e) => {
          // Klikk utenfor bildet (på bakgrunnen) lukker, som Esc.
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <Picture ill={ill} />
        <form method="dialog">
          <button type="submit" className="fig-close">
            Close
          </button>
        </form>
      </dialog>
    </figure>
  );
}
