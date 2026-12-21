import { NavLink, useMatch } from 'react-router';
import { isAvailable, toc } from '../../content';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function StaveNav() {
  const current = Number(useMatch('/stave/:n')?.params.n);
  return (
    <nav className="staves" aria-label="Staves">
      <ul>
        {toc.map((s) => {
          const full = `Stave ${ROMAN[s.number - 1]} · ${s.title}`;
          const label = (
            <>
              <span className="num" aria-hidden="true">
                {ROMAN[s.number - 1]}
                {s.number === current && <span className="ttl"> · {s.title}</span>}
              </span>
              <span className="visually-hidden">{full}</span>
            </>
          );
          return (
            <li key={s.number}>
              {isAvailable(s.number) ? (
                <NavLink to={`/stave/${s.number}`} title={s.title}>
                  {label}
                </NavLink>
              ) : (
                <span aria-disabled="true" title={`${s.title} (coming soon)`}>
                  {label}
                  <span className="visually-hidden">(coming soon)</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
