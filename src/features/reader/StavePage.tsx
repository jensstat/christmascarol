import { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { getAudio, getStave, isAvailable, toc } from '../../content';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import { NotFound } from '../../app/NotFound';
import { Player } from '../audio/Player';
import { flatten } from './flatten';
import { SectionView } from './SectionView';
import './reader.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function StavePage() {
  const n = Number(useParams().n);
  const entry = toc.find((s) => s.number === n);
  const stave = getStave(n);
  const showNotes = useSettings((s) => s.showNotes);
  const hintDismissed = useSettings((s) => s.hintDismissed);
  const dismissHint = useSettings((s) => s.dismissHint);
  const { hash } = useLocation();
  const paragraphs = useMemo(() => (stave ? flatten(stave) : []), [stave]);

  useEffect(() => {
    usePlayer.getState().load(n);
  }, [n]);

  useEffect(() => {
    document.title = entry
      ? `Stave ${ROMAN[n - 1]}: ${entry.title} · A Christmas Carol`
      : 'A Christmas Carol';
  }, [entry, n]);

  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash, n]);

  if (!entry) return <NotFound />;
  const label = `Stave ${ROMAN[n - 1]}`;
  const next = toc.find((s) => s.number === n + 1);

  if (!stave)
    return (
      <main id="main" className="reader">
        <div className="head">
          <p>{label}</p>
          <h1>{entry.title}</h1>
          <p className="lede">
            This stave is coming soon. In the meantime, <Link to="/stave/1">start with Stave I</Link>.
          </p>
        </div>
      </main>
    );

  const firstIndex = stave.sections.map((_, i) =>
    stave.sections.slice(0, i).reduce((sum, s) => sum + s.paragraphs.length, 0),
  );
  return (
    <>
      <main id="main" className={`reader${showNotes ? '' : ' nonotes'}`}>
        <div className="head">
          <p>{label}</p>
          <h1>{stave.title}</h1>
          <p className="lede">{stave.lede}</p>
          {!hintDismissed && (
            <div className="hint">
              <p>
                Tap any <span className="g-sample">underlined word</span> for a modern meaning, Norwegian
                translation and historical context. Press play to hear the text read aloud — the paragraph
                being read lights up.
              </p>
              <button type="button" onClick={dismissHint}>
                Got it
              </button>
            </div>
          )}
        </div>
        {stave.sections.map((section, i) => (
          <SectionView key={section.id} section={section} firstIndex={firstIndex[i]!} />
        ))}
        {next && (
          <nav className="next-stave" aria-label="Next stave">
            <p>Next: Stave {ROMAN[next.number - 1]}</p>
            {isAvailable(next.number) ? (
              <Link to={`/stave/${next.number}`}>{next.title} →</Link>
            ) : (
              <span>{next.title} (coming soon)</span>
            )}
          </nav>
        )}
        {!next && (
          <footer className="the-end">
            <p>The End</p>
            <Link to="/">Back to the title page</Link>
          </footer>
        )}
      </main>
      <Player staveLabel={label} paragraphs={paragraphs} audio={getAudio(n)} />
    </>
  );
}
