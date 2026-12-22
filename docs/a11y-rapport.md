# Tilgjengelighetsrevisjon (WCAG 2.2 AA)

- **Dato:** 2026-12-21, oppdatert 2026-12-22
- **Omfang:** `/stave/1` (med åpen ordliste-popover, innstillingspanel og besvart quiz), `/stave/2` («coming soon»), 404-siden
- **Verktøy:** axe-core 4 i Chrome (alle tre temaene) og i Vitest/jsdom (`src/test/a11y.test.tsx`, kjører i CI);
  kontrastsjekk av designtokens (`src/styles/tokens.test.ts`)

## Resultat

| Sjekk                                                                 | Resultat                                                                                       |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| axe, WCAG 2.0/2.1/2.2 A og AA + best practice, Chrome, lys/sepia/mørk | **0 funn**                                                                                     |
| axe i CI (alle sider og åpne dialoger)                                | **0 funn** (fargekontrast sjekkes separat)                                                     |
| Fargekontrast, 12 par × 3 temaer                                      | Alle ≥ 4,5:1                                                                                   |
| Horisontal scrolling ved 320 px                                       | Ingen                                                                                          |
| Trykkflater                                                           | Alle knapper og lenker ≥ 44 px høye (unntatt ord i løpende tekst, som er unntatt i WCAG 2.5.8) |

## Tiltak som er gjort

| WCAG                     | Tiltak                                                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1.3.1 Info og relasjoner | Seksjoner har overskrifter, notatpanelene er `aside` med navn, quizspørsmål er `fieldset`/`legend`                                                                 |
| 1.4.1 Bruk av farge      | Riktig/feil svar i quizen vises med ikon, tekst («Correct answer», «Your answer») og ulik rammestil, ikke bare farge                                               |
| 1.4.3 Kontrast           | `mute`-fargen er justert i alle temaer; kontrasten testes automatisk                                                                                               |
| 1.4.10 Reflow            | Fant og rettet en feil der skjult tekst i stave-navigasjonen gjorde siden 1005 px bred på mobil, så spilleren havnet utenfor skjermen                              |
| 2.1.1 Tastatur           | Ordliste-ord er knapper; spolelinjen er en `slider` med piltaster, Home og End                                                                                     |
| 2.4.1 Hoppe over blokker | «Skip to text»-lenke først på siden                                                                                                                                |
| 2.4.3 Fokusrekkefølge    | Popover og innstillinger flytter fokus inn, og gir det tilbake til knappen ved lukking (Esc, ×, klikk utenfor)                                                     |
| 2.4.2 Sidetitler         | Egen `<title>` per stave og for 404                                                                                                                                |
| 2.5.8 Målstørrelse       | Minst 44 px for knapper, lenker og stave-faner                                                                                                                     |
| 3.1.2 Språk i deler      | Norske oversettelser har `lang="no"`                                                                                                                               |
| 4.1.2 Navn, rolle, verdi | `aria-pressed` på av/på-knapper, `aria-expanded` på utfellbare paneler, `aria-current` på aktiv stave og avsnittet som leses                                       |
| 4.1.3 Statusmeldinger    | Spilleren sier fra om nytt sted («Paragraph 5 of 171, …») når man hopper, men tier mens det leses høyt; melding når nettleseren mangler stemme har `role="status"` |
| 1.4.11 / høykontrast     | Avsnittet som leses, får en strek i Windows høykontrast (`forced-colors`), der bakgrunnsfarger fjernes                                                             |
| 2.4.4 Formål med lenker  | «Scan: …»-lenkene har bildets tittel i navnet, så de kan skilles fra hverandre; header-knappene har navn også på mobil                                             |
| 2.3.3 Animasjon          | `prefers-reduced-motion` slår av overganger og jevn scrolling                                                                                                      |

## Gjenstår (manuell testing)

Automatiske verktøy finner bare en del av problemene. Følgende må testes for hånd:

- [ ] **VoiceOver** (macOS Safari og iOS), se fremgangsmåten under
- [ ] **NVDA** (Windows, Firefox/Chrome): samme flyt
- [ ] Zoom til 200 % og 400 % på desktop
- [ ] Windows høykontrastmodus (`forced-colors`)

Funn fra den manuelle testingen føres inn her med tiltak.

### Slik testes det med VoiceOver (ca. ti minutter)

Slå på VoiceOver med Cmd+F5 i Safari og åpne Stave I. VO betyr Ctrl+Option.

1. **Overskrifter:** VO+Cmd+H går gjennom overskriftene. Tittelen på staven og navnet på hver seksjon skal leses.
2. **Tekst:** VO+A leser siden. Teksten skal leses i riktig rekkefølge, med bildebeskrivelsene innimellom.
3. **Ordliste:** gå til «door-nail» og trykk VO+Mellomrom. Forklaringen skal leses, med norsk uttale på den norske
   oversettelsen. Esc lukker, og du skal være tilbake på ordet.
4. **Header:** knappene skal hete Search, Bookmark, Notes og Reading settings. Bookmark og Notes skal si om de er på.
5. **Spiller:** trykk Next paragraph et par ganger uten å spille av. Du skal høre «Paragraph 2 of 171» og så videre.
   Trykk Play. VoiceOver skal tie mens lydboken leser.
6. **Bilde:** åpne et bilde, lukk med Esc, og sjekk at du er tilbake på bildet.
