import { useNavigate } from 'react-router';
import { Icon } from '../../components/Icon';
import { toc, type Audio } from '../../content';
import { ARTISTS, STORYTELLERS, type ArtistKey } from '../../content/artists';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import { formatTime, positionAt } from '../audio/audiobook';
import { RoomVolume } from '../fire/RoomVolume';
import { useFire } from '../fire/useFireSound';
import { closeShow } from './openShow';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

function left(seconds: number): string {
  if (seconds <= 0) return '';
  const minutes = Math.round(seconds / 60);
  return minutes < 1 ? 'Less than a minute left' : `${minutes} min left`;
}

/** Kontrollene øverst: hvor man er, de fem stavene og lydene i rommet. */
export function ShowBar({
  stave,
  audio,
  time,
  sounds,
  setSounds,
  onChoosing,
  onChosen,
}: {
  stave: number;
  audio: Audio;
  time: number;
  /** Om panelet med lydene er åpent. */
  sounds: boolean;
  setSounds: (open: boolean) => void;
  onChoosing: () => void;
  onChosen: () => void;
}) {
  const { playing, play, pause, goTo, continueWith } = usePlayer();
  const navigate = useNavigate();
  const room = useFire();
  const { showArtist, setShowArtist } = useSettings();

  const open = (n: number) => {
    if (n === stave) {
      goTo(0);
      return;
    }
    continueWith(n);
    void navigate(`/stave/${n}`);
  };

  return (
    <div className={`show-bar${sounds ? ' open' : ''}`}>
      <button
        type="button"
        aria-label={playing ? 'Pause' : 'Play'}
        onClick={() => (playing ? pause() : play())}
      >
        <Icon name={playing ? 'pause' : 'play'} size={24} />
      </button>
      <div className="staves" role="group" aria-label="Staves">
        {toc.map(({ number, title }) => (
          <button
            key={number}
            type="button"
            aria-label={`Stave ${ROMAN[number - 1]}, ${title}`}
            aria-current={number === stave || undefined}
            onClick={() => open(number)}
          >
            {ROMAN[number - 1]}
          </button>
        ))}
      </div>
      <div className="where">
        <input
          type="range"
          aria-label="Place in the stave"
          min={0}
          max={Math.floor(audio.duration)}
          step={5}
          value={Math.round(time)}
          aria-valuetext={`${formatTime(time)} of ${formatTime(audio.duration)}`}
          onChange={(e) => {
            const p = positionAt(audio, Number(e.target.value));
            goTo(p.index, p.fraction);
          }}
        />
        <span>{left(audio.duration - time)}</span>
      </div>
      <button
        type="button"
        aria-label="Sounds and pictures"
        aria-expanded={sounds}
        onClick={() => setSounds(!sounds)}
      >
        <Icon name="fire" size={24} />
      </button>
      <button type="button" aria-label="Close the show" onClick={closeShow}>
        <Icon name="cross" size={24} />
      </button>
      {sounds && (
        <div className="sounds" role="group" aria-label="Sounds and pictures">
          <button type="button" aria-pressed={room.on} onClick={() => room.setOn(!room.on)}>
            Fire
          </button>
          <button type="button" aria-pressed={room.wind} onClick={() => room.setWind(!room.wind)}>
            Wind
          </button>
          <button type="button" aria-pressed={room.bells} onClick={() => room.setBells(!room.bells)}>
            Bells
          </button>
          <RoomVolume label="Volume" />
          <label className="artist">
            <span>Pictures by</span>
            <select
              value={showArtist ?? ''}
              onFocus={onChoosing}
              onPointerDown={(e) => {
                e.stopPropagation();
                onChoosing();
              }}
              onChange={(e) => {
                setShowArtist((e.target.value || null) as ArtistKey | null);
                onChosen();
              }}
            >
              <option value="">everyone</option>
              {ARTISTS.filter((a) => STORYTELLERS.includes(a.key)).map((a) => (
                <option key={a.key} value={a.key}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}
