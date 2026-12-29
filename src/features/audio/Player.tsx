import { useMemo, type KeyboardEvent, type MouseEvent } from 'react';
import { Icon } from '../../components/Icon';
import type { Audio } from '../../content';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import type { FlatParagraph } from '../reader/flatten';
import { openShow } from '../show/openShow';
import { formatTime, positionAt, timeAt } from './audiobook';
import { speechSupported } from './speech';
import { useAudiobook } from './useAudiobook';
import { useListening } from './useListening';
import { useSpaceKey } from './useSpaceKey';
import { useSpeech } from './useSpeech';
import './player.css';

interface Props {
  staveLabel: string;
  paragraphs: FlatParagraph[];
  /** Innlest lydbok. Uten den leser nettleseren høyt med syntetisk tale. */
  audio?: Audio;
  /** Når staven er lest ferdig */
  onEnd?: () => void;
}

const nothing = () => {};

export function Player({ staveLabel, paragraphs, audio, onEnd = nothing }: Props) {
  const ids = useMemo(() => paragraphs.map((p) => p.id), [paragraphs]);
  useAudiobook(audio, ids, onEnd);
  useListening(audio, staveLabel);
  useSpeech(paragraphs, !audio);
  useSpaceKey();
  const { index, playing, fraction, seek, sleep, sleepLeft, play, pause, goTo } = usePlayer();
  const rate = useSettings((s) => s.rate);
  const cycleRate = useSettings((s) => s.cycleRate);
  const supported = audio !== undefined || speechSupported();
  const total = paragraphs.length;
  const current = paragraphs[index];
  const clamp = (i: number) => Math.max(0, Math.min(total - 1, i));

  // Sier fra om nytt sted når man hopper, men ikke mens det leses høyt: da ville skjermleseren
  // snakket i munnen på lydboken.
  const announcement =
    seek > 0 && !playing && current ? `Paragraph ${index + 1} of ${total}, ${current.sectionTitle}` : '';

  const time = audio ? timeAt(audio, index, Math.min(fraction, 1)) : 0;
  const progressRatio = audio ? time / audio.duration : (index + Math.min(fraction, 1)) / total;

  const onTrack = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    if (audio) {
      const pos = positionAt(audio, ratio * audio.duration);
      goTo(pos.index, pos.fraction);
    } else goTo(clamp(Math.floor(ratio * total)));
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
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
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
              {audio ? (
                <>
                  {formatTime(time)} / {formatTime(audio.duration)}
                  {sleep === 'stave' ? (
                    <span> · stops after this stave</span>
                  ) : sleep !== null ? (
                    <span> · stops in {sleepLeft} min</span>
                  ) : (
                    <span className="by"> · Read by {audio.reader}</span>
                  )}
                </>
              ) : (
                <>
                  ¶ {index + 1} / {total}
                </>
              )}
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
            aria-valuetext={
              audio
                ? `Paragraph ${index + 1} of ${total}, ${formatTime(time)} of ${formatTime(audio.duration)}`
                : `Paragraph ${index + 1} of ${total}`
            }
            onClick={onTrack}
            onKeyDown={onTrackKey}
          >
            <div>
              <i style={{ width: `${progressRatio * 100}%` }} />
            </div>
          </div>
        </div>
        {audio && (
          <button
            type="button"
            className="spd lantern"
            aria-label="Lantern show"
            title="Lantern show: the pictures on a full screen while the book is read"
            onClick={openShow}
          >
            <Icon name="screen" size={20} />
          </button>
        )}
        <button
          type="button"
          className="spd"
          aria-label={`Playback speed ${rate}×`}
          title={
            audio
              ? `Audiobook read by ${audio.reader} for LibriVox`
              : 'Read aloud by your browser’s English voice'
          }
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
