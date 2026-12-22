import { useSettings } from '../../store/settings';

/** Styrken på lydene i rommet. Stemmen i lydboken følger volumet på maskinen. */
export function RoomVolume({ label }: { label: string }) {
  const { roomVolume, setRoomVolume } = useSettings();
  return (
    <label className="room-volume">
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(roomVolume * 100)}
        aria-valuetext={`${Math.round(roomVolume * 100)} percent`}
        onChange={(e) => setRoomVolume(Number(e.target.value) / 100)}
      />
    </label>
  );
}
