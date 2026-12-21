/** Deler et avsnitt i setninger, så nettleseren ikke kutter lange ytringer. */
export function sentences(text: string): string[] {
  return (
    text
      .match(/[^.!?;:]+[.!?;:]+["”’]*\s*|[^.!?;:]+$/g)
      ?.map((s) => s.trim())
      .filter(Boolean) ?? [text]
  );
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

/** Foretrekker en britisk stemme. */
export function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => /en-GB/i.test(v.lang) && /Daniel|Google UK|Arthur|Serena/i.test(v.name)) ??
    voices.find((v) => /en-GB/i.test(v.lang)) ??
    voices.find((v) => /^en/i.test(v.lang)) ??
    null
  );
}
