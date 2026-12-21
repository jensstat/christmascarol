import type { KeyboardEvent, MouseEvent } from 'react';
import { Icon } from '../../components/Icon';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import type { FlatParagraph } from '../reader/flatten';
import { speechSupported } from './speech';
import { useSpeech } from './useSpeech';
import './player.css';

interface Props {
  staveLabel: string;
  paragraphs: FlatParagraph[];
}

export function Player({ staveLabel, paragraphs }: Props) {
  useSpeech(paragraphs);
  const { index, playing, fraction, play, pause, goTo } = usePlayer();
  const rate = useSettings((s) => s.rate);
  const cycleRate = useSettings((s) => s.cycleRate);
  const supported = speechSupported();
  const total = paragraphs.length;
  const current = paragraphs[index];
  const clamp = (i: number) => Math.max(0, Math.min(total - 1, i));

  const onTrack = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    goTo(clamp(Math.floor(((e.clientX - r.left) / r.width) * total)));
  };
  const onTrackKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = {
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      Home: 0,
      End: total - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    goTo(clamp(next));
  };

  return (
    <div className="player" role="region" aria-label="Read-aloud player">
      <div className="pin">
        <div className="ctl">
          <button
            type="button"
            aria-label="Previous paragraph"
            onClick={() => goTo(clamp(fraction > 0.15 ? index : index - 1))}
          >
            <Icon name="prev" size={22} />
          </button>
          <button
            type="button"
            className="play"
            aria-label={playing ? 'Pause' : 'Play'}
            disabled={!supported}
            onClick={() => (playing ? pause() : play())}
          >
            <Icon name={playing ? 'pause' : 'play'} size={22} />
          </button>
          <button type="button" aria-label="Next paragraph" onClick={() => goTo(clamp(index + 1))}>
            <Icon name="next" size={22} />
          </button>
        </div>
        <div>
          <div className="meta">
            <b>
              {staveLabel} — {current?.sectionTitle.replace(/[“”]/g, '')}
            </b>
            <span>
              ¶ {index + 1} / {total}
            </span>
          </div>
          <div
            className="track"
            role="slider"
            tabIndex={0}
            aria-label="Paragraph"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={index + 1}
            aria-valuetext={`Paragraph ${index + 1} of ${total}`}
            onClick={onTrack}
            onKeyDown={onTrackKey}
          >
            <div>
              <i style={{ width: `${((index + Math.min(fraction, 1)) / total) * 100}%` }} />
            </div>
          </div>
        </div>
        <button
          type="button"
          className="spd"
          aria-label={`Playback speed ${rate}×`}
          title="Read aloud by your browser’s English voice"
          onClick={cycleRate}
        >
          {rate}×
        </button>
        {!supported && (
          <p className="demo" role="status">
            Your browser has no speech voice, so read-aloud is not available here.
          </p>
        )}
      </div>
    </div>
  );
}
