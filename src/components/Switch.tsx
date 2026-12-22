import { useId } from 'react';

interface Props {
  label: string;
  note: string;
  on: boolean;
  onChange: (on: boolean) => void;
}

export function Switch({ label, note, on, onChange }: Props) {
  const id = useId();
  return (
    <button
      type="button"
      className="switch"
      role="switch"
      aria-checked={on}
      aria-labelledby={id}
      aria-describedby={`${id}-note`}
      onClick={() => onChange(!on)}
    >
      <span>
        <span id={id}>{label}</span>
        <small id={`${id}-note`}>{note}</small>
      </span>
      <i aria-hidden="true" />
    </button>
  );
}
