import { useParams } from 'react-router';
import { Icon } from '../../components/Icon';
import { Markup } from '../../components/Markup';
import { usePlayer } from '../../store/player';
import { useReading } from '../../store/reading';

interface Props {
  id: string;
  index: number;
  text: string;
  dropCap: boolean;
}

export function Paragraph({ id, index, text, dropCap }: Props) {
  const on = usePlayer((s) => s.active && s.index === index);
  const play = usePlayer((s) => s.play);
  const stave = Number(useParams().n);
  const marked = useReading((s) => s.bookmarks.some((b) => b.stave === stave && b.id === id));
  return (
    <p
      id={id}
      className={`para${on ? ' on' : ''}${dropCap ? ' drop' : ''}`}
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
  );
}
