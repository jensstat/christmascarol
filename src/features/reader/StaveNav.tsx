import { NavLink } from 'react-router';
import { isAvailable, toc } from '../../content';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function StaveNav() {
  return (
    <nav className="staves" aria-label="Staves">
      <ul>
        {toc.map((s) => {
          const label = `Stave ${ROMAN[s.number - 1]} · ${s.title}`;
          return (
            <li key={s.number}>
              {isAvailable(s.number) ? (
                <NavLink to={`/stave/${s.number}`}>{label}</NavLink>
              ) : (
                <span aria-disabled="true">
                  {label}
                  <span className="visually-hidden"> (coming soon)</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
