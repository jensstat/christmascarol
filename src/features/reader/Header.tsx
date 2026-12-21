import { Link, useMatch } from 'react-router';
import { Icon } from '../../components/Icon';
import { isBookmarked, useReading } from '../../store/reading';
import { useSettings } from '../../store/settings';
import { SettingsMenu } from '../settings/SettingsMenu';
import { StaveNav } from './StaveNav';

export function Header() {
  const showNotes = useSettings((s) => s.showNotes);
  const toggleNotes = useSettings((s) => s.toggleNotes);
  // Notatknappen og stave-fanene hører til lesesidene, ikke tittelsiden.
  const match = useMatch('/stave/:n');
  const reading = match !== null;
  const stave = Number(match?.params.n);
  const last = useReading((s) => s.last);
  const bookmarks = useReading((s) => s.bookmarks);
  const toggleBookmark = useReading((s) => s.toggleBookmark);
  // Bokmerket gjelder avsnittet leseren er ved nå (det øverste på skjermen).
  const here = last && last.stave === stave ? last : null;
  const marked = isBookmarked(bookmarks, here);
  return (
    <>
      <header className="top">
        <div className="bar">
          <Link to="/" className="brand">
            <Icon name="candle" size={26} />
            <span>
              A Christmas Carol<small>Charles Dickens, 1843</small>
            </span>
          </Link>
          {reading && (
            <button
              type="button"
              className="ib"
              aria-pressed={marked}
              disabled={!here}
              title={marked ? 'Remove the bookmark here' : 'Bookmark this place'}
              onClick={() => here && toggleBookmark(here)}
            >
              <Icon name="bookmark" />
              <span>Bookmark</span>
            </button>
          )}
          {reading && (
            <button type="button" className="ib" aria-pressed={showNotes} onClick={toggleNotes}>
              <Icon name="notes" />
              <span>Notes</span>
            </button>
          )}
          <SettingsMenu />
        </div>
      </header>
      {reading && <StaveNav />}
    </>
  );
}
