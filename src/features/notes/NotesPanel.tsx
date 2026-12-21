import { Markup } from '../../components/Markup';
import type { Section } from '../../content';
import './notes.css';

interface Props {
  id: string;
  section: Section;
  /** Om panelet er felt ut på smale skjermer. På brede skjermer vises det alltid. */
  open: boolean;
}

export function NotesPanel({ id, section, open }: Props) {
  return (
    <aside id={id} className={`note${open ? ' open' : ''}`} aria-label={`Notes: ${section.title}`}>
      <h3>Summary</h3>
      <p>{section.summary}</p>
      <h4 className="k">Notes</h4>
      <ul>
        {section.notes.map((n, i) => (
          <li key={i}>
            <Markup text={n} />
          </li>
        ))}
      </ul>
      <h4 className="k">Discuss</h4>
      <p>{section.discuss}</p>
    </aside>
  );
}
