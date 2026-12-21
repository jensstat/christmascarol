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
  if (section.notes.length === 0) return null;
  return (
    <aside id={id} className={`note${open ? ' open' : ''}`} aria-label={`Margin notes: ${section.title}`}>
      <p className="ntitle">{section.title}</p>
      {section.notes.map((n, i) => (
        <p key={i}>
          <Markup text={n} />
        </p>
      ))}
    </aside>
  );
}
