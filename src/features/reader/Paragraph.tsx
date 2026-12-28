import { useState, type MouseEvent } from 'react';
import { useParams } from 'react-router';
import { Icon } from '../../components/Icon';
import { Markup } from '../../components/Markup';
import type { HelpEntry } from '../../content/help';
import { usePlayer } from '../../store/player';
import { useReading } from '../../store/reading';
import { useSettings } from '../../store/settings';
import { ParagraphHelp } from '../help/ParagraphHelp';

interface Props {
  id: string;
  index: number;
  text: string;
  dropCap: boolean;
  help: HelpEntry | undefined;
}

export function Paragraph({ id, index, text, dropCap, help }: Props) {
  const on = usePlayer((s) => s.active && s.index === index);
  const play = usePlayer((s) => s.play);
  const stave = Number(useParams().n);
  const marked = useReading((s) => s.bookmarks.some((b) => b.stave === stave && b.id === id));
  const tappable = useSettings((s) => s.norwegian === 'tap') && help !== undefined;
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen((o) => !o);
  const onTap = (e: MouseEvent) => {
    // Ordhjelp og «Listen from here» er egne knapper, og den som merker tekst, vil ikke ha oversettelse.
    if ((e.target as Element).closest('button, a') || !window.getSelection()?.isCollapsed) return;
    toggle();
  };
  return (
    <>
      {/* Tastatur og skjermlesere har en egen knapp i ParagraphHelp. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <p
        id={id}
        className={`para${on ? ' on' : ''}${dropCap ? ' drop' : ''}${tappable ? ' tappable' : ''}`}
        onClick={tappable ? onTap : undefined}
        aria-current={on ? 'true' : undefined}
      >
        <button
          type="button"
          className="lfh"
          aria-label="Listen from here"
          title="Listen from here"
          onClick={() => play(index)}
        >
          <Icon name="listen" size={16} />
        </button>
        {marked && (
          <span className="bm" role="img" aria-label="Bookmarked">
            <Icon name="bookmark" size={14} />
          </span>
        )}
        <Markup text={text} />
      </p>
      {help && <ParagraphHelp id={id} help={help} on={on} open={open} onToggle={toggle} />}
    </>
  );
}
