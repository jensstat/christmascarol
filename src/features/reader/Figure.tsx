import type { Illustration } from '../../content';

/** En av John Leechs illustrasjoner fra førsteutgaven (1843). */
export function Figure({ illustration: ill }: { illustration: Illustration }) {
  return (
    <figure className="fig">
      <img
        src={`${import.meta.env.BASE_URL}illustrations/${ill.file}`}
        alt={ill.alt}
        width={ill.width}
        height={ill.height}
        loading="lazy"
        decoding="async"
      />
      <figcaption>
        {ill.title}
        <span> · John Leech, 1843</span>
      </figcaption>
    </figure>
  );
}
