import { Fragment, useState } from 'react';
import { paragraphId, type Section } from '../../content';
import type { Help } from '../../content/help';
import { NotesPanel } from '../notes/NotesPanel';
import { Figures } from './Figure';
import { Paragraph } from './Paragraph';

interface Props {
  section: Section;
  /** Indeksen til seksjonens første avsnitt i stavens flate liste */
  firstIndex: number;
  help: Help | undefined;
}

export function SectionView({ section, firstIndex, help }: Props) {
  const [notesOpen, setNotesOpen] = useState(false);
  const notesId = `notes-${section.id}`;
  const headingId = `section-${section.id}`;
  return (
    <section className="sec" aria-labelledby={headingId}>
      {firstIndex > 0 && (
        <div className="orn" aria-hidden="true">
          * * *
        </div>
      )}
      <div className="txt">
        {/* Dickens har ingen mellomtitler; titlene er for navigasjon og skjermlesere. */}
        <h2 id={headingId} className="visually-hidden">
          {section.title}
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
          <Fragment key={i}>
            <Figures illustrations={section.illustrations} at={i} eager={firstIndex === 0 && i < 2} />
            <Paragraph
              id={paragraphId(section.id, i)}
              index={firstIndex + i}
              text={p}
              help={help?.paragraphs[paragraphId(section.id, i)]}
              dropCap={firstIndex === 0 && i === 0}
            />
          </Fragment>
        ))}
        <Figures illustrations={section.illustrations} at={section.paragraphs.length} />
      </div>
      <NotesPanel id={notesId} section={section} open={notesOpen} />
    </section>
  );
}
