import { GlossaryTerm } from '../features/glossary/GlossaryTerm';
import { parseMarkup } from '../lib/markup';

/** Rendrer innholdsmarkup ({nøkkel|ord} og **fet**) som React-elementer. */
export function Markup({ text }: { text: string }) {
  return (
    <>
      {parseMarkup(text).map((t, i) => {
        if (t.type === 'term') return <GlossaryTerm key={i} termKey={t.key} text={t.text} />;
        if (t.type === 'strong') return <strong key={i}>{t.text}</strong>;
        return t.text;
      })}
    </>
  );
}
