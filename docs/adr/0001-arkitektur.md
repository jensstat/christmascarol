# ADR 0001: Arkitektur og mappestruktur

- **Status:** Vedtatt
- **Dato:** 2026-12-21

## Kontekst

Prototypen (`legacy/prototype.html`) er én fil der tekst, ordliste, notater, quiz og kode er blandet sammen.
Den bygges ut til alle fem staves og en rekke nye funksjoner (søk, bokmerker, flashcards, lydbok osv.),
så innhold og kode må skilles, og funksjonene må kunne vokse hver for seg.

## Beslutning

**Teknologi:** Vite + React + TypeScript (strict). Statisk build, ingen server.

**Mappestruktur:**

```
src/
  app/          Oppstart, ruting, layout og sider (App, Router, NotFound)
  components/   Generiske UI-byggeklosser uten domenekunnskap (Icon, SegmentedControl …)
  features/     Én mappe per funksjonsområde, med egne komponenter, hooks og tester
    reader/     Tekstvisning, header, stave-navigasjon
    glossary/   Markup-parser, ordliste-ord og popover
    notes/      Sidepanel med studienotater
    quiz/       Check your understanding
    audio/      Opplesing og spiller
    settings/   Innstillingspanel
  content/      Bokens innhold som JSON + zod-skjema og typer (se content/README.md)
  store/        Felles tilstand (Zustand)
  styles/       Designtokens og globale stiler
  lib/          Små hjelpefunksjoner uten React
```

Regler:

- En feature kan importere fra `components/`, `content/`, `store/` og `lib/`, men helst ikke fra andre features.
  Trengs noe på tvers, flyttes det opp.
- Innhold ligger i JSON og valideres med zod i testene (og dermed i CI). Koden leser aldri rå HTML fra innholdet;
  ordliste-markup `{nøkkel|ord}` og `**fet**` tolkes til React-elementer.
- Tester ligger ved siden av koden de tester (`*.test.ts(x)`).

**Tilstand:** [Zustand](https://zustand.docs.pmnd.rs/) med `persist`-mellomvare mot localStorage.

- Lite og uten provider-tre; komponenter abonnerer bare på den delen av tilstanden de trenger,
  noe som er viktig for spilleren, som oppdateres ofte.
- `persist` gir lagring mellom besøk uten egen kode, med versjonering for senere migrering.
- Alternativer: React Context (for mange re-rendringer ved avspilling), Redux Toolkit (mer seremoni enn nødvendig).

Tre lagre: `settings` (tema, tekststørrelse, notater av/på), `progress` (quizsvar, posisjon) og `player`
(avspilling – lagres ikke).

**Ruting:** React Router. `/stave/:n` per stave, `#avsnitt-id` for å lenke til et avsnitt.

## Konsekvenser

- Nytt innhold (Stave II–V) er bare JSON-filer; ingen kodeendring trengs.
- Valideringen fanger manglende ordliste-nøkler og ugyldige quizsvar før de når brukerne.
