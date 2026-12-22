import { Fragment, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import front from '../../content/front.json';
import { preloadStavePage } from '../../app/stavePageLoader';
import { findParagraph, isAvailable, loadStave, toc } from '../../content';
import { plainText } from '../../lib/markup';
import { usePlayer } from '../../store/player';
import { openShow } from '../show/openShow';
import { useReading, type Place } from '../../store/reading';
import { useStaves } from '../../content/useStave';
import { Wreath } from './Wreath';
import './title.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

/** Tittelside med Dickens’ eget forord fra førsteutgaven, ordrett. */
/** De første ordene i avsnittet, så man kjenner igjen stedet. */
function excerpt(text: string, words = 14): string {
  const all = plainText(text).split(/\s+/);
  return all.length > words ? `${all.slice(0, words).join(' ')} …` : all.join(' ');
}

const href = (p: Place) => `/stave/${p.stave}#${p.id}`;

export function TitlePage() {
  const navigate = useNavigate();
  const last = useReading((s) => s.last);
  const bookmarks = useReading((s) => s.bookmarks);
  const removeBookmark = useReading((s) => s.removeBookmark);
  // Bare stavene som trengs til «Continue reading» og bokmerkene, lastes her.
  useStaves([...(last ? [last.stave] : []), ...bookmarks.map((b) => b.stave)]);
  const lastInfo = last ? findParagraph(last.stave, last.id) : undefined;
  // Bokmerker i lesorden; de som ikke lenger finnes i teksten, hoppes over.
  const marks = bookmarks
    .map((b) => ({ b, info: findParagraph(b.stave, b.id) }))
    .filter((m) => m.info)
    .sort((x, y) => x.b.stave - y.b.stave || x.info!.order - y.info!.order);
  useEffect(() => {
    document.title = 'A Christmas Carol';
    window.scrollTo(0, 0);
    // Hent lesesiden og staven man skal til når nettleseren har tid, så det går fort å begynne.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1500));
    idle(() => {
      void preloadStavePage();
      void loadStave(useReading.getState().last?.stave ?? 1);
    });
  }, []);
  return (
    <main id="main" className="title-page">
      <div className="cover">
        <Wreath />
        <h1>{front.title}</h1>
        <p className="sub">{front.subtitle}</p>
        <p className="by">by {front.author}</p>
      </div>

      <section className="preface" aria-labelledby="preface">
        <h2 id="preface">Preface</h2>
        <p>{front.preface}</p>
        <p className="sig">
          {front.signature.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </section>

      <nav className="contents" aria-labelledby="contents">
        <h2 id="contents">Contents</h2>
        <ol>
          {toc.map((s) => (
            <li key={s.number}>
              <span className="num">Stave {ROMAN[s.number - 1]}</span>
              {isAvailable(s.number) ? (
                <Link to={`/stave/${s.number}`}>{s.title}</Link>
              ) : (
                <span className="soon">
                  {s.title} <small>(coming soon)</small>
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {last && lastInfo ? (
        <div className="begin">
          <Link to={href(last)}>Continue reading</Link>
          <p className="where">
            Stave {ROMAN[last.stave - 1]}, {lastInfo.sectionTitle}
          </p>
          <p className="restart">
            or <Link to="/stave/1">start from the beginning</Link>
          </p>
        </div>
      ) : (
        <p className="begin">
          <Link to="/stave/1">Begin reading</Link>
        </p>
      )}

      {marks.length > 0 && (
        <section className="bookmarks" aria-labelledby="bookmarks">
          <h2 id="bookmarks">Bookmarks</h2>
          <ul>
            {marks.map(({ b, info }) => (
              <li key={`${b.stave}-${b.id}`}>
                <Link to={href(b)}>
                  <span className="num">
                    Stave {ROMAN[b.stave - 1]}, {info!.sectionTitle}
                  </span>
                  <span className="ex">{excerpt(info!.text)}</span>
                </Link>
                <button
                  type="button"
                  className="rm"
                  aria-label={`Remove bookmark: Stave ${ROMAN[b.stave - 1]}, ${info!.sectionTitle}`}
                  onClick={() => removeBookmark(b)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="more" aria-labelledby="more">
        <h2 id="more">More from the book</h2>
        <ul>
          <li>
            <button
              type="button"
              className="as-link"
              onClick={() => {
                usePlayer.getState().continueWith(1);
                usePlayer.getState().load(0);
                void navigate('/stave/1');
                openShow();
              }}
            >
              Lantern show
            </button>
            : the whole book read aloud, with the pictures on a full screen
          </li>
          <li>
            <Link to="/pictures">Pictures</Link> by seven artists, and Dickens’ own pages
          </li>
          <li>
            <Link to="/scenes">One moment, many artists</Link>: the same scenes side by side
          </li>
          <li>
            <Link to="/london">Scrooge’s London</Link> on a map from 1843
          </li>
          <li>
            <Link to="/search">Search</Link> for a word or a line
          </li>
        </ul>
      </nav>

      <footer className="credits">
        <dl>
          {front.credits.map((c) => (
            <div key={c.label}>
              <dt>{c.label}</dt>
              <dd>
                {c.links.map((l, i) => (
                  <Fragment key={l.href + l.text}>
                    {i > 0 && (i === c.links.length - 1 ? ' and ' : ', ')}
                    <a href={l.href}>{l.text}</a>
                  </Fragment>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <p>{front.creditsNote}</p>
      </footer>
    </main>
  );
}
