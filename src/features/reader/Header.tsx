import { Link } from 'react-router';
import { Icon } from '../../components/Icon';
import { useSettings } from '../../store/settings';
import { SettingsMenu } from '../settings/SettingsMenu';
import { StaveNav } from './StaveNav';

export function Header() {
  const showNotes = useSettings((s) => s.showNotes);
  const toggleNotes = useSettings((s) => s.toggleNotes);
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
          <button type="button" className="ib" aria-pressed={showNotes} onClick={toggleNotes}>
            <Icon name="notes" />
            <span>Notes</span>
          </button>
          <SettingsMenu />
        </div>
      </header>
      <StaveNav />
    </>
  );
}
