import { useState, type MouseEvent } from 'react';
import { useParams } from 'react-router';
import { Icon } from '../../components/Icon';
import { Markup } from '../../components/Markup';
import type { HelpEntry } from '../../content/help';
import { usePlayer } from '../../store/player';
import { useReading } from '../../store/reading';
import { useSettings } from '../../store/settings';
import { HelpPopup } from '../help/HelpPopup';
import '../help/help.css';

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
  const norwegian = useSettings((s) => s.norwegian);
  const explain = useSettings((s) => s.explain);
  const translation = norwegian ? help?.no : undefined;
  const explanations = [explain !== 'none' && help?.some, explain === 'more' && help?.more].filter(
    (e): e is string => Boolean(e),
  );
  const helpful = translation !== undefined || explanations.length > 0;
  // Avsnittet hjelpen er åpen for, eller null når den er lukket.
  const [anchor, setAnchor] = useState<Element | null>(null);
  const onTap = (e: MouseEvent<HTMLParagraphElement>) => {
    const p = e.currentTarget;
    const target = e.target as Element;
    // React sender også trykk i ordhjelpens popover hit.
    if (!p.contains(target)) return;
    const button = target.closest('button, a');
    if (button && !button.classList.contains('help-mark')) setAnchor(null);
    // Den som merker tekst, vil ikke ha hjelp.
    else if (button || window.getSelection()?.isCollapsed) setAnchor((a) => (a ? null : p));
  };
  return (
    <>
      {/* Tastatur og skjermlesere bruker knappen .help-mark. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <p
        id={id}
        className={`para${on ? ' on' : ''}${dropCap ? ' drop' : ''}${helpful ? ' tappable' : ''}${helpful && anchor ? ' helped' : ''}`}
        onClick={helpful ? onTap : undefined}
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
        {helpful && (
          <button
            type="button"
            className={`help-mark${explanations.length ? '' : ' quiet'}`}
            aria-label={explanations.length ? 'Explanation' : 'Norwegian translation'}
            aria-haspopup="dialog"
            aria-expanded={anchor !== null}
          />
        )}
      </p>
      {helpful && anchor && (
        <HelpPopup
          anchor={anchor}
          translation={translation}
          explanations={explanations}
          onClose={() => setAnchor(null)}
        />
      )}
    </>
  );
}
