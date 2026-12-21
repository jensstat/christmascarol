import { Icon } from '../../components/Icon';
import { Markup } from '../../components/Markup';
import { usePlayer } from '../../store/player';

interface Props {
  id: string;
  index: number;
  text: string;
  dropCap: boolean;
}

export function Paragraph({ id, index, text, dropCap }: Props) {
  const on = usePlayer((s) => s.active && s.index === index);
  const play = usePlayer((s) => s.play);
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
      <Markup text={text} />
    </p>
  );
}
