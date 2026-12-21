# Innhold

Alt innholdet i boka ligger her som JSON. Koden leser det via `index.ts`; skjemaet og typene er i `schema.ts`.
Innholdet valideres av `validate.test.ts`, som kjører med `npm test` og i CI.

## Filer

| Fil                   | Innhold                                                                            |
| --------------------- | ---------------------------------------------------------------------------------- |
| `staves.json`         | Innholdsfortegnelse: nummer og tittel på alle fem staves                           |
| `staves/stave-N.json` | Én stave: tekst i seksjoner, notater og quiz. Finnes filen, er staven tilgjengelig |
| `glossary.json`       | Ordlisten, felles for alle staves                                                  |

## Stave

```jsonc
{
  "number": 1, // må stemme med filnavnet
  "title": "Marley’s Ghost",
  "lede": "Kort ingress",
  "sections": [
    {
      "id": "marley-was-dead", // unik i staven; brukes i lenker (#marley-was-dead-2)
      "title": "…",
      "summary": "Sammendrag",
      "notes": ["**Fet overskrift:** notat"],
      "discuss": "Diskusjonsspørsmål",
      "paragraphs": ["Tekst med {door-nail|ordliste-oppslag}."],
    },
  ],
  "quiz": [
    { "question": "…", "options": ["a", "b", "c"], "answer": 1, "explanation": "…" }, // answer teller fra 0
  ],
}
```

## Markup

- `{nøkkel|ord}` – `ord` vises understreket og åpner ordliste-oppslaget `nøkkel` fra `glossary.json`.
- `**tekst**` – fet tekst (brukes i notater).
- Alt annet er ren tekst. HTML blir ikke tolket.

## Ordliste

```json
"door-nail": {
  "term": "door-nail",
  "no": "norsk oversettelse",
  "definition": "Moderne forklaring på engelsk",
  "context": "Historisk eller litterær kontekst"
}
```

Nøkler skrives med små bokstaver, tall og bindestrek. Valideringen feiler hvis en nøkkel brukes i teksten
men mangler i ordlisten, eller finnes i ordlisten men aldri brukes.

## Avsnitts-id

Hvert avsnitt får id-en `<seksjons-id>-<nummer>`, f.eks. `marley-was-dead-2`. Legg nye avsnitt til
på slutten av en seksjon, eller lag en ny seksjon, så eksisterende lenker og bokmerker fortsatt virker.
