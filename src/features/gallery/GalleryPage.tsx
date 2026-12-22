import { Link } from 'react-router';
import { usePageTitle } from '../../app/usePageTitle';
import { getStave, paragraphId, toc, type Illustration } from '../../content';
import { ARTISTS, artistLine, credit, scanCredit } from '../../content/artists';
import { useStaves } from '../../content/useStave';
import './gallery.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const dir = `${import.meta.env.BASE_URL}illustrations/`;

interface Item {
  ill: Illustration;
  stave: number;
  /** Avsnittet bildet hører til */
  href: string;
}

function allPictures(): Item[] {
  return toc.flatMap(({ number }) =>
    (getStave(number)?.sections ?? []).flatMap((section) =>
      (section.illustrations ?? []).map((ill) => {
        const at = Math.min(ill.at, section.paragraphs.length - 1);
        return { ill, stave: number, href: `/stave/${number}#${paragraphId(section.id, at)}` };
      }),
    ),
  );
}

/** Alle bildene, samlet etter tegner. Hvert bilde lenker til stedet i teksten. */
export function GalleryPage() {
  usePageTitle('Pictures');
  useStaves(toc.map((s) => s.number));
  const items = allPictures();
  const ready = toc.every((s) => getStave(s.number));
  return (
    <main id="main" className="page gallery" aria-busy={!ready}>
      <h1>Pictures</h1>
      <p className="intro">
        Eleven artists have drawn Scrooge here, from the first edition to 1924. After them come London and
        other pictures from the same century, which you can see in the lantern show. Choose a picture to go to
        its place in the story, or see <Link to="/scenes">how they drew the same scenes</Link>.
      </p>
      {ready && (
        <>
          <nav className="jump" aria-label="Artists">
            {ARTISTS.map((a) => (
              <a key={a.key} href={`#${a.key}`}>
                {a.name}
              </a>
            ))}
          </nav>
          {ARTISTS.map((a) => (
            <section key={a.key} aria-labelledby={a.key}>
              <h2 id={a.key}>{artistLine(a)}</h2>
              <p>{a.about}</p>
              <ul className="wall">
                {items
                  .filter((x) => (x.ill.artist ?? 'leech') === a.key)
                  .map(({ ill, stave, href }) => {
                    const ratio = ill.width / ill.height;
                    return (
                      <li key={ill.file} style={{ flexGrow: ratio, flexBasis: `${ratio * 15}rem` }}>
                        <Link to={href}>
                          <picture>
                            <source
                              srcSet={`${dir}${ill.file.replace(/\.jpg$/, '.avif')}`}
                              type="image/avif"
                            />
                            <img
                              src={`${dir}${ill.file}`}
                              alt={ill.alt}
                              width={ill.width}
                              height={ill.height}
                              loading="lazy"
                              decoding="async"
                            />
                          </picture>
                          <span className="cap">
                            {ill.title} {ill.by && <>by {credit(ill)} </>}
                            <span className="where">Stave {ROMAN[stave - 1]}</span>
                          </span>
                        </Link>
                        {ill.scan && (
                          <a className="scan" href={ill.scan.url}>
                            {scanCredit(ill.scan)}
                            <span className="visually-hidden">: {ill.title}</span>
                          </a>
                        )}
                      </li>
                    );
                  })}
              </ul>
            </section>
          ))}
        </>
      )}
    </main>
  );
}
