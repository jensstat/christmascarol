import { GlossaryTerm } from '../features/glossary/GlossaryTerm';
import { parseMarkup } from '../lib/markup';
import { useSettings } from '../store/settings';

/** Rendrer innholdsmarkup ({nøkkel|ord} og **fet**) som React-elementer. Uten ordhjelp blir ordene vanlig tekst. */
export function Markup({ text }: { text: string }) {
  const wordHelp = useSettings((s) => s.wordHelp);
  return (
    <>
      {parseMarkup(text).map((t, i) => {
        if (t.type === 'term')
          return wordHelp ? <GlossaryTerm key={i} termKey={t.key} text={t.text} /> : t.text;
        if (t.type === 'strong') return <strong key={i}>{t.text}</strong>;
        return t.text;
      })}
    </>
  );
}
