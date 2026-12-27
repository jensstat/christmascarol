import { useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { getAudio, isAvailable, loadStave, toc } from '../../content';
import { useHelp } from '../../content/help';
import { useStave } from '../../content/useStave';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import { NotFound } from '../../app/NotFound';
import { Player } from '../audio/Player';
import { QuoteCard } from '../quote/QuoteCard';
import { Show } from '../show/Show';
import { SearchBar } from '../search/SearchBar';
import { Candle } from '../candle/Candle';
import { Curtain } from './Curtain';
import { flatten } from './flatten';
import { SectionView } from './SectionView';
import { useTrackPlace } from './useTrackPlace';
import './reader.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function StavePage() {
  const n = Number(useParams().n);
  const entry = toc.find((s) => s.number === n);
  const stave = useStave(n);
  const showNotes = useSettings((s) => s.showNotes);
  const reveal = useSettings((s) => s.reveal);
  const help = useHelp(
    n,
    useSettings((s) => s.explain !== 'none' || s.norwegian !== 'off'),
  );
  const candle = useSettings((s) => s.candle);
  const { hash } = useLocation();
  const paragraphs = useMemo(() => (stave ? flatten(stave) : []), [stave]);
  useTrackPlace(n, stave !== undefined);

  useEffect(() => {
    usePlayer.getState().load(n);
  }, [n]);

  useEffect(() => {
    document.title = entry
      ? `Stave ${ROMAN[n - 1]}: ${entry.title} · A Christmas Carol`
      : 'A Christmas Carol';
  }, [entry, n]);

  const show = usePlayer((s) => s.show);

  // Lydboken går rett videre til neste stave, om ikke leseren har bedt den stoppe.
  const navigate = useNavigate();
  const playing = usePlayer((s) => s.playing);
  const following = isAvailable(n + 1) ? n + 1 : null;
  useEffect(() => {
    if (playing && following) void loadStave(following);
  }, [playing, following]);
  const onEnd = () => {
    const { sleep, setSleep, continueWith } = usePlayer.getState();
    if (sleep === 'stave') setSleep(null);
    else if (following) {
      continueWith(following);
      void navigate(`/stave/${following}`);
    }
  };

  // Venter til staven er lastet, så avsnittet i lenken (#id) finnes.
  const loaded = stave !== undefined;
  useEffect(() => {
    if (!loaded) return;
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash, n, loaded]);

  if (!entry) return <NotFound />;
  const audio = getAudio(n);
  const label = `Stave ${ROMAN[n - 1]}`;
  const next = toc.find((s) => s.number === n + 1);

  // Staven lastes (et øyeblikk): vis tittelen, så siden ikke hopper når teksten kommer.
  if (!stave && isAvailable(n))
    return (
      <main id="main" className="reader" aria-busy="true">
        <div className="head">
          <p>{label}</p>
          <h1>{entry.title}</h1>
        </div>
      </main>
    );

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
        </div>
        {stave.sections.map((section, i) => (
          <SectionView key={section.id} section={section} firstIndex={firstIndex[i]!} help={help} />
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
        {reveal && <Curtain key={n} />}
      </main>
      {candle && <Candle className="in-margin" />}
      <SearchBar stave={n} />
      <QuoteCard staveLabel={`${label}: ${stave.title}`} />
      {show && audio && <Show stave={stave} audio={audio} paragraphs={paragraphs} />}
      <Player staveLabel={label} paragraphs={paragraphs} audio={audio} onEnd={onEnd} />
    </>
  );
}
