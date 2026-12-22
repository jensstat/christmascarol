const LEAVES = 42;
/** Et kristtornblad fra (0,0) og 46 utover, med pigger. */
const LEAF =
  'M0 0C4-6 8-7 11-13C13-9 17-8 22-14C24-9 29-8 34-12C35-6 40-3 46 0C40 3 35 6 34 12C29 8 24 9 22 14C17 8 13 9 11 13C8 7 4 6 0 0Z';

/** Kransen av kristtorn rundt tittelen i det røde temaet. Bare pynt. */
export function Wreath() {
  return (
    <svg className="wreath" viewBox="0 0 500 700" aria-hidden="true" focusable="false">
      <ellipse cx="250" cy="350" rx="188" ry="262" fill="none" stroke="currentColor" strokeWidth="2.5" />
      {Array.from({ length: LEAVES }, (_, i) => {
        const t = (i / LEAVES) * 2 * Math.PI;
        const x = 250 + 188 * Math.cos(t);
        const y = 350 + 262 * Math.sin(t);
        // Langs kransen, vekselvis litt inn og litt ut.
        const along = (Math.atan2(262 * Math.cos(t), -188 * Math.sin(t)) * 180) / Math.PI;
        const tilt = i % 2 ? 38 : -38;
        return (
          <g
            key={i}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(along + tilt).toFixed(1)})`}
          >
            <path d={LEAF} />
            {i % 6 === 0 && <circle cx="-7" cy="0" r="6" />}
          </g>
        );
      })}
    </svg>
  );
}
