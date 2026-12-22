/** Flammen på tittelkortet. Den tennes når forestillingen begynner, og slukkes når boka er slutt. */
export function Flame({ out = false }: { out?: boolean }) {
  return (
    <svg className={out ? 'flame out' : 'flame'} viewBox="0 0 20 40" aria-hidden="true">
      <path className="smoke" d="M10 26c-4-5 4-8 0-13s3-7 0-12" />
      <g>
        <path d="M10 0C16 12 19 18 19 26a9 9 0 0 1-18 0C1 18 4 12 10 0Z" fill="#e9a23b" />
        <path d="M10 16c3 6 4.5 8 4.5 12a4.5 4.5 0 0 1-9 0c0-4 1.5-6 4.5-12Z" fill="#fbe7ae" />
      </g>
    </svg>
  );
}
