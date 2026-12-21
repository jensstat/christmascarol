import { Fragment, useEffect } from 'react';
import { Link } from 'react-router';
import front from '../../content/front.json';
import { isAvailable, toc } from '../../content';
import './title.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

/** Tittelside med Dickens’ eget forord fra førsteutgaven, ordrett. */
export function TitlePage() {
  useEffect(() => {
    document.title = 'A Christmas Carol';
    window.scrollTo(0, 0);
  }, []);
  return (
    <main id="main" className="title-page">
      <h1>{front.title}</h1>
      <p className="sub">{front.subtitle}</p>
      <p className="by">by {front.author}</p>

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

      <p className="begin">
        <Link to="/stave/1">Begin reading</Link>
      </p>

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
