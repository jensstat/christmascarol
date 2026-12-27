import type { HelpEntry } from '../../content/help';
import { useSettings } from '../../store/settings';
import './help.css';

interface Props {
  id: string;
  help: HelpEntry;
  /** Avsnittet leses av lydboken nå. */
  on: boolean;
  /** Om leseren har åpnet oversettelsen av dette avsnittet. */
  open: boolean;
  onToggle: () => void;
}

/** Norsk oversettelse og forklaring under et avsnitt. */
export function ParagraphHelp({ id, help, on, open, onToggle }: Props) {
  const explain = useSettings((s) => s.explain);
  const norwegian = useSettings((s) => s.norwegian);
  const translated = norwegian === 'always' || (norwegian === 'tap' && open);
  const some = explain !== 'none' && help.some;
  const more = explain === 'more' && help.more;
  if (norwegian !== 'tap' && !translated && !some && !more) return null;
  return (
    <div className={`help${on ? ' on' : ''}`} lang="nb">
      {/* Med mus og finger trykker man på selve avsnittet. Knappen er for tastatur og skjermlesere. */}
      {norwegian === 'tap' && (
        <button
          type="button"
          className="help-toggle"
          lang="en"
          aria-expanded={open}
          aria-controls={`${id}-no`}
          onClick={onToggle}
        >
          Norwegian translation
        </button>
      )}
      <div id={`${id}-no`}>{translated && <p className="help-no">{help.no}</p>}</div>
      {some && <p className="help-why">{some}</p>}
      {more && <p className="help-why">{more}</p>}
    </div>
  );
}
