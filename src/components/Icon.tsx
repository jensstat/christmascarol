const paths = {
  notes: (
    <>
      <path d="M4 4h12l4 4v12H4z" />
      <path d="M8 10h8M8 14h8M8 18h5" />
    </>
  ),
  candle: (
    <>
      <path d="M12 3v3M9 6h6l-1 3h-4zM10 9c-3 1-5 4-5 7 0 2 3 4 7 4s7-2 7-4c0-3-2-6-5-7" />
      <circle cx="12" cy="15" r="1.5" />
    </>
  ),
  listen: <path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />,
  asterisk: <path d="M12 4v16M5 8l14 8M19 8 5 16" />,
  translate: <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" />,
  fire: <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 2-2 0-5 2-9.5z" />,
  bookmark: <path d="M7 4h10v16l-5-3.5L7 20z" />,
  search: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5" />,
  screen: <path d="M3 4h18v12H3zM12 16v4M8 20h8" />,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  check: <path d="M5 12.5 10 17 19 7" />,
  cross: <path d="M6 6l12 12M18 6 6 18" />,
} as const;

const filled = {
  play: <path d="M7 4v16l13-8z" />,
  pause: <path d="M6 4h4v16H6zM14 4h4v16h-4z" />,
  prev: <path d="M6 5h2v14H6zM20 5v14l-10-7z" />,
  next: <path d="M16 5h2v14h-2zM4 5v14l10-7z" />,
} as const;

export type IconName = keyof typeof paths | keyof typeof filled;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const isFilled = name in filled;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill={isFilled ? 'currentColor' : 'none'}
      stroke={isFilled ? 'none' : 'currentColor'}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {isFilled ? filled[name as keyof typeof filled] : paths[name as keyof typeof paths]}
    </svg>
  );
}
