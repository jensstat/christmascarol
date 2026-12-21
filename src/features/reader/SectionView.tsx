import { useState } from 'react';
import { paragraphId, type Section } from '../../content';
import { NotesPanel } from '../notes/NotesPanel';
import { Paragraph } from './Paragraph';

interface Props {
  section: Section;
  number: number;
  /** Indeksen til seksjonens første avsnitt i stavens flate liste */
  firstIndex: number;
}

export function SectionView({ section, number, firstIndex }: Props) {
  const [notesOpen, setNotesOpen] = useState(false);
  const notesId = `notes-${section.id}`;
  const headingId = `section-${section.id}`;
  return (
    <section className="sec" aria-labelledby={headingId}>
      <div className="txt">
        <h2 id={headingId}>
          <a href={`#${headingId}`} className="anchor">
            <span className="n">
              {number}
              <span className="visually-hidden">.</span>
            </span>
            {section.title}
          </a>
        </h2>
        {section.notes.length > 0 && (
          <button
            type="button"
            className="ntog"
            aria-expanded={notesOpen}
            aria-controls={notesId}
            onClick={() => setNotesOpen((o) => !o)}
          >
            {notesOpen ? 'Hide notes' : 'Show notes'}
          </button>
        )}
        {section.paragraphs.map((p, i) => (
          <Paragraph
            key={i}
            id={paragraphId(section.id, i)}
            index={firstIndex + i}
            text={p}
            dropCap={firstIndex === 0 && i === 0}
          />
        ))}
      </div>
      <NotesPanel id={notesId} section={section} open={notesOpen} />
    </section>
  );
}
