import { useRef } from 'react';
import type { Illustration } from '../../content';

const dir = `${import.meta.env.BASE_URL}illustrations/`;

const CREDIT = {
  dickens: 'Dickens’ manuscript, 1843',
  leech: 'John Leech, 1843',
  eytinge: 'Sol Eytinge Jr., 1868',
  abbey: 'E. A. Abbey, 1876',
  barnard: 'Fred Barnard, 1878',
  williams: 'George Alfred Williams, 1905',
  furniss: 'Harry Furniss, 1910',
  rackham: 'Arthur Rackham, 1915',
} as const;

/**
 * Lat lasting, også i dialogen: bildet hentes først når det vises. Bildene øverst i staven
 * (eager) hentes straks, med høy prioritet, siden de ofte er det største på skjermen.
 */
function Picture({ ill, eager = false }: { ill: Illustration; eager?: boolean }) {
  const base = ill.file.replace(/\.jpg$/, '');
  return (
    <picture>
      <source srcSet={`${dir}${base}.avif`} type="image/avif" />
      <img
        src={`${dir}${ill.file}`}
        alt={ill.alt}
        width={ill.width}
        height={ill.height}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
      />
    </picture>
  );
}

/** En av John Leechs illustrasjoner fra førsteutgaven (1843). Klikk for å forstørre. */
export function Figure({
  illustration: ill,
  eager = false,
}: {
  illustration: Illustration;
  eager?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <figure
      className={['fig', ill.plate ? 'plate' : 'side', ill.width > ill.height && 'wide']
        .filter(Boolean)
        .join(' ')}
    >
      <button
        type="button"
        className="fig-open"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        {/* Knappens navn blir alt-teksten pluss «Enlarge», så beskrivelsen går ikke tapt. */}
        <Picture ill={ill} eager={eager} />
        <span className="visually-hidden">Enlarge</span>
      </button>
      <figcaption>
        {ill.title}
        <span> · {CREDIT[ill.artist ?? 'leech']}</span>
        {ill.scan && (
          <a className="fig-scan" href={ill.scan.url}>
            Scan: {ill.scan.by}
            {ill.scan.by !== 'The Victorian Web' && ', The Victorian Web'}
            {/* Skiller lenkene fra hverandre i skjermleserens lenkeliste. */}
            <span className="visually-hidden">: {ill.title}</span>
          </a>
        )}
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

/**
 * Bildene som står foran ett avsnitt. På brede skjermer står de i høyremargen ved siden av
 * avsnittet (unntatt de store fargeplansjene). Ellers står de i teksten, og flere bilder av
 * samme øyeblikk står side om side i én rad.
 */
export function Figures({
  illustrations,
  at,
  eager = false,
}: {
  illustrations?: Illustration[];
  at: number;
  eager?: boolean;
}) {
  const here = illustrations?.filter((ill) => ill.at === at) ?? [];
  if (here.length === 0) return null;
  const cols = here.length === 1 ? 1 : here.length === 3 ? 3 : 2;
  return (
    <div className={`figs cols-${cols}`}>
      {here.map((ill) => (
        <Figure key={ill.file} illustration={ill} eager={eager} />
      ))}
    </div>
  );
}
