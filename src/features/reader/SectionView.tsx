import { Fragment, useState } from 'react';
import { paragraphId, type Section } from '../../content';
import { NotesPanel } from '../notes/NotesPanel';
import { Figure } from './Figure';
import { Paragraph } from './Paragraph';

interface Props {
  section: Section;
  /** Indeksen til seksjonens første avsnitt i stavens flate liste */
  firstIndex: number;
}

export function SectionView({ section, firstIndex }: Props) {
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
            {section.illustrations
              ?.filter((ill) => ill.at === i)
              .map((ill) => (
                <Figure key={ill.file} illustration={ill} />
              ))}
            <Paragraph
              id={paragraphId(section.id, i)}
              index={firstIndex + i}
              text={p}
              dropCap={firstIndex === 0 && i === 0}
            />
          </Fragment>
        ))}
        {section.illustrations
          ?.filter((ill) => ill.at === section.paragraphs.length)
          .map((ill) => (
            <Figure key={ill.file} illustration={ill} />
          ))}
      </div>
      <NotesPanel id={notesId} section={section} open={notesOpen} />
    </section>
  );
}
