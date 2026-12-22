# A Christmas Carol reader

Interaktiv studieleser for Charles Dickens’ _A Christmas Carol_, inspirert av annoterte Shakespeare-lesere.

- Trykk på understrekede viktorianske ord for moderne betydning, norsk oversettelse og historisk kontekst
- Sammendrag, notater og diskusjonsspørsmål ved siden av hver seksjon
- Opplesing som markerer avsnittet som leses, med fart og «lytt herfra»
- «Check your understanding»-quiz for hver stave
- Lys, sepia og mørk lesemodus og tre tekststørrelser

Bygget med Vite, React og TypeScript. Se [docs/adr/0001-arkitektur.md](docs/adr/0001-arkitektur.md) for arkitekturen.

## Kom i gang

Krever Node.js 22 eller nyere.

```bash
npm install
npm run dev
```

Åpne <http://localhost:5173>.

`.npmrc` slår av installasjonsskript fra pakker (`ignore-scripts=true`) for å beskytte mot kompromitterte pakker.

## Kommandoer

| Kommando             | Hva den gjør                                               |
| -------------------- | ---------------------------------------------------------- |
| `npm run dev`        | Utviklingsserver med hot reload                            |
| `npm run build`      | Typesjekk og statisk build til `dist/`                     |
| `npm run preview`    | Server den ferdige builden lokalt                          |
| `npm test`           | Kjør alle tester (Vitest), også innholdsvalidering         |
| `npm run e2e`        | Ende-til-ende-tester i Chrome (kjør `npm run build` først) |
| `npm run test:watch` | Tester i watch-modus                                       |
| `npm run coverage`   | Tester med dekningsrapport i `coverage/`                   |
| `npm run lint`       | ESLint (React hooks og jsx-a11y)                           |
| `npm run format`     | Formater alt med Prettier                                  |
| `npm run typecheck`  | TypeScript uten build                                      |

CI (`.github/workflows/ci.yml`) kjører lint, formatsjekk, typesjekk, tester og build på hver push og pull request.

### Pre-commit-hook

Hooken formaterer og linter filene du committer. Slå den på én gang per klone:

```bash
git config core.hooksPath .githooks
```

## Innhold

Teksten, ordlisten, notatene og quizene ligger som JSON i [`src/content`](src/content). Ordliste-oppslag skrives
som `{nøkkel|ord}` i teksten. En ny stave er bare en ny fil `src/content/staves/stave-N.json`; den blir
tilgjengelig i navigasjonen automatisk. Formatet er beskrevet i [src/content/README.md](src/content/README.md),
og `npm test` sier fra med fil og linje hvis noe er feil.

## Bidra

1. Lag en branch fra `main`.
2. Gjør endringen, med tester der det gir mening.
3. Kjør `npm run lint && npm test && npm run build`.
4. Åpne en pull request. Skriv `Fixes #N` i beskrivelsen for å lukke et issue.

## Mapper

```
src/
  app/          Ruting, layout og sider
  components/   Generiske UI-komponenter
  features/     reader, glossary, notes, quiz, audio, settings
  content/      Bokens innhold (JSON), skjema og validering
  store/        Felles tilstand (Zustand)
  styles/       Designtokens og globale stiler
  lib/          Hjelpefunksjoner
docs/           Arkitekturbeslutninger og tilgjengelighetsrapport
legacy/         Den opprinnelige prototypen (én HTML-fil)
```

## Tekst og lisens

Dickens’ tekst er i det fri (public domain) og hentet fra Project Gutenberg.
