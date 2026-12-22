import { Link } from 'react-router';
import { usePageTitle } from '../../app/usePageTitle';
import places from '../../content/places.json';
import './map.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const dir = `${import.meta.env.BASE_URL}map/`;

/** Utsnittet av City på oversiktskartet, i prosent av kartet. */
const CITY = { left: 52.4, top: 56.6, width: 23.3, height: 12 };

const MAPS = {
  london: {
    file: 'london-1843',
    width: 1600,
    height: 1553,
    alt: 'Map of central London in 1843, from Camden Town in the north to Lambeth in the south.',
  },
  city: {
    file: 'city-1843',
    width: 1200,
    height: 600,
    alt: 'The City of London in 1843, from St Paul’s to Leadenhall Street.',
  },
} as const;

type MapKey = keyof typeof MAPS;

function MapImage({ which }: { which: MapKey }) {
  const m = MAPS[which];
  return (
    <div className="map">
      <picture>
        <source srcSet={`${dir}${m.file}.avif`} type="image/avif" />
        <img src={`${dir}${m.file}.jpg`} width={m.width} height={m.height} alt={m.alt} />
      </picture>
      {which === 'london' && (
        <a
          className="area"
          href="#city"
          style={{
            left: `${CITY.left}%`,
            top: `${CITY.top}%`,
            width: `${CITY.width}%`,
            height: `${CITY.height}%`,
          }}
        >
          <span>The City</span>
        </a>
      )}
      {places.map(
        (p, i) =>
          p.map === which && (
            <a key={p.id} className="pin-mark" href={`#${p.id}`} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
              <span aria-hidden="true">{i + 1}</span>
              <span className="visually-hidden">{p.name}</span>
            </a>
          ),
      )}
    </div>
  );
}

function PlaceList({ which }: { which: MapKey }) {
  return (
    <ol className="places">
      {places.map(
        (p, i) =>
          p.map === which && (
            <li key={p.id} id={p.id} value={i + 1}>
              <h3>{p.name}</h3>
              <blockquote>“{p.quote}”</blockquote>
              <p>{p.about}</p>
              <p>
                <Link to={`/stave/${p.stave}#${p.paragraph}`}>
                  Read it in Stave {ROMAN[p.stave - 1]}
                  <span className="visually-hidden">: {p.name}</span>
                </Link>
              </p>
            </li>
          ),
      )}
    </ol>
  );
}

/** Stedene i boka på et Londonkart fra 1843, samme år som boka kom ut. */
export function MapPage() {
  usePageTitle('Scrooge’s London');
  return (
    <main id="main" className="page london">
      <h1>Scrooge’s London</h1>
      <p className="intro">
        This map was printed in 1843, the year the book came out. Seven places in the story can be found on
        it.
      </p>
      <section aria-labelledby="whole">
        <h2 id="whole">London in 1843</h2>
        <MapImage which="london" />
        <PlaceList which="london" />
      </section>
      <section aria-labelledby="city">
        <h2 id="city">The City</h2>
        <MapImage which="city" />
        <PlaceList which="city" />
      </section>
      <p className="map-credit">
        “London. 1843.” Drawn and engraved by B. R. Davies. Scan:{' '}
        <a href="https://www.davidrumsey.com/">David Rumsey Map Collection</a>, from{' '}
        <a href="https://commons.wikimedia.org/wiki/Category:1840s_maps_of_London">Wikimedia Commons</a>.
      </p>
    </main>
  );
}
