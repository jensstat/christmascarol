import { Link } from 'react-router';
import { usePageTitle } from '../../app/usePageTitle';
import { getStave, toc } from '../../content';
import { ARTISTS } from '../../content/artists';
import scenes from '../../content/scenes.json';
import { useStaves } from '../../content/useStave';
import { Figure } from '../reader/Figure';
import './scenes.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const YEAR = new Map(ARTISTS.map((a) => [a.key, a.year]));

/** Scener som flere har tegnet, side om side i den rekkefølgen bildene kom ut. */
export function ScenesPage() {
  usePageTitle('One moment, many artists');
  useStaves(toc.map((s) => s.number));
  const ready = toc.every((s) => getStave(s.number));
  const pictures = new Map(
    toc.flatMap((t) =>
      (getStave(t.number)?.sections ?? []).flatMap((s) =>
        (s.illustrations ?? []).map((i) => [i.file, i] as const),
      ),
    ),
  );
  return (
    <main id="main" className="page scenes" aria-busy={!ready}>
      <h1>One moment, many artists</h1>
      <p className="intro">
        Every artist reads the book in their own way. Here are {scenes.length} scenes that more than one of
        them chose, in the order the pictures were made. Choose a picture to see it larger.
      </p>
      {ready &&
        scenes.map((scene) => (
          <section key={scene.id} id={scene.id} aria-labelledby={`${scene.id}-title`}>
            <h2 id={`${scene.id}-title`}>{scene.title}</h2>
            <p>
              {scene.about}{' '}
              <Link to={`/stave/${scene.stave}#${scene.paragraph}`}>
                Read it in Stave {ROMAN[scene.stave - 1]}
                <span className="visually-hidden">: {scene.title}</span>
              </Link>
            </p>
            <ul className={`versions of-${scene.files.length}`}>
              {scene.files.map((file) => {
                const ill = pictures.get(file)!;
                const ratio = ill.width / ill.height;
                return (
                  <li key={file} style={{ flexGrow: ratio, flexBasis: `${ratio * 17}rem` }}>
                    <span className="year">{YEAR.get(ill.artist ?? 'leech')}</span>
                    <Figure illustration={ill} />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
    </main>
  );
}
