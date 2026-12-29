import { useState, type MouseEvent } from 'react';
import { useParams } from 'react-router';
import { Icon } from '../../components/Icon';
import { Markup } from '../../components/Markup';
import type { HelpEntry } from '../../content/help';
import { usePlayer } from '../../store/player';
import { useReading } from '../../store/reading';
import { useSettings } from '../../store/settings';
import { HelpPopup } from '../help/HelpPopup';

interface Props {
  id: string;
  index: number;
  text: string;
  dropCap: boolean;
  help: HelpEntry | undefined;
}

export function Paragraph({ id, index, text, dropCap, help }: Props) {
  const on = usePlayer((s) => s.active && s.index === index);
  const reading = usePlayer((s) => s.active && s.playing && s.index === index);
  const play = usePlayer((s) => s.play);
  const pause = usePlayer((s) => s.pause);
  const stave = Number(useParams().n);
  const marked = useReading((s) => s.bookmarks.some((b) => b.stave === stave && b.id === id));
  const norwegian = useSettings((s) => s.norwegian);
  const explain = useSettings((s) => s.explain);
  const translation = norwegian && help ? [help.no] : [];
  const explanation = [explain !== 'none' && help?.some, explain === 'more' && help?.more].filter(
    (e): e is string => Boolean(e),
  );
  const helps = {
    explanation: { title: 'Explanation', icon: 'asterisk', text: explanation },
    translation: { title: 'Norwegian translation', icon: 'translate', text: translation },
  } as const;
  const [open, setOpen] = useState<{ kind: keyof typeof helps; anchor: Element } | null>(null);
  const shown = open && helps[open.kind].text.length > 0 ? helps[open.kind] : null;

  // Avsnittet som leses, er selv en stor pauseknapp.
  const toggleReading = () => (reading ? pause() : play(on ? undefined : index));
  const onTap = (e: MouseEvent<HTMLParagraphElement>) => {
    const target = e.target as Element;
    // React sender også trykk i ordhjelpens popover hit.
    if (!e.currentTarget.contains(target) || target.closest('.tools')) return;
    if (open) setOpen(null);
    // Ordhjelpen er egne knapper, og den som merker tekst, vil ikke stoppe lydboken.
    else if (on && !target.closest('button, a') && window.getSelection()?.isCollapsed) toggleReading();
  };
  const listen = reading ? 'Pause the audiobook' : on ? 'Continue listening' : 'Listen from here';
  return (
    <>
      {/* Tastatur og skjermlesere bruker knappene i .tools og i spilleren. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <p
        id={id}
        className={`para${on ? ' on' : ''}${dropCap ? ' drop' : ''}${shown ? ' helped' : ''}`}
        onClick={onTap}
        aria-current={on ? 'true' : undefined}
      >
        <span className="tools">
          <button type="button" className="lfh" aria-label={listen} title={listen} onClick={toggleReading}>
            <Icon name={reading ? 'pause' : on ? 'play' : 'listen'} size={16} />
          </button>
          {(['explanation', 'translation'] as const).map(
            (kind) =>
              helps[kind].text.length > 0 && (
                <button
                  key={kind}
                  type="button"
                  className={kind}
                  aria-label={helps[kind].title}
                  title={helps[kind].title}
                  aria-haspopup="dialog"
                  aria-expanded={open?.kind === kind}
                  onClick={(e) => {
                    const anchor = e.currentTarget.closest('.para')!;
                    setOpen((o) => (o?.kind === kind ? null : { kind, anchor }));
                  }}
                >
                  <Icon name={helps[kind].icon} size={17} />
                </button>
              ),
          )}
        </span>
        {marked && (
          <span className="bm" role="img" aria-label="Bookmarked">
            <Icon name="bookmark" size={14} />
          </span>
        )}
        <Markup text={text} />
      </p>
      {open && shown && (
        <HelpPopup
          key={open.kind}
          anchor={open.anchor}
          title={shown.title}
          text={shown.text}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
