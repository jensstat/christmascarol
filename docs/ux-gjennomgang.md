# UI/UX-gjennomgang av leseopplevelsen (#60)

Gjennomgått 21.12.2026 på Stave I med full tekst (171 avsnitt), i bredde 375 px (mobil),
768 px (nettbrett) og ca. 1200 px (desktop), i lyst, sepia og mørkt tema.

Målet er at siden skal føles som en rolig, vakker bok. Funnene er sortert etter hvor mye de
påvirker lesingen.

## Funn

| #   | Funn                                                                                                                                                                                                                                                                         | Alvor   | Status                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------- |
| 1   | **Rammen tar for mye av skjermen.** På mobil bruker header (109 px) og spiller (145 px) til sammen 31 % av høyden; på desktop 27 %. Teksten får bare to tredjedeler av skjermen.                                                                                             | Høy     | Rettet                                            |
| 2   | **Stave-navigasjonen er klippet av.** De lange etikettene («Stave III · The Second of the Three Spirits») får ikke plass på noen skjermbredde, og den siste staven er alltid kuttet midt i ordet. Den er også klistret fast øverst, selv om den sjelden brukes under lesing. | Høy     | Rettet                                            |
| 3   | **Seksjonsoverskriftene er for svake.** De er 13 px grå sans-serif og ser ut som bildetekster. Med 16 seksjoner i en stave er det vanskelig å se hvor én slutter og neste begynner.                                                                                          | Høy     | Rettet                                            |
| 4   | **Lytteknappen på hvert avsnitt gir støy.** Under 1320 px står et høyttalerikon flytende til høyre i hvert eneste avsnitt og bryter linjene. På desktop finnes det plass i margen mellom tekst og notater.                                                                   | Middels | Rettet (desktop), dempet på berøringsskjerm       |
| 5   | **Ingen vei videre etter quizen.** Staven slutter brått; det finnes ingen lenke til neste stave.                                                                                                                                                                             | Middels | Rettet                                            |
| 6   | **Bruksanvisningen øverst kommer igjen på hver stave.** Teksten om understrekede ord og opplesing er nyttig første gang, men blir støy etterpå.                                                                                                                              | Lav     | Rettet: kan lukkes, huskes                        |
| 7   | **Spilleren har en ekstra linje** («Read aloud by your browser’s English voice.») som tar plass på alle skjermer.                                                                                                                                                            | Lav     | Rettet: vises bare når opplesing ikke støttes     |
| 8   | **Quizen og ankerlenker havner under headeren** når man hopper til dem, fordi `scroll-margin-top` mangler eller er satt for den gamle headerhøyden.                                                                                                                          | Lav     | Rettet                                            |
| 9   | **Teksten er venstrestilt på brede skjermer.** Over ca. 1300 px blir det tom plass til høyre for notatene, og siden føles skjev.                                                                                                                                             | Lav     | Ikke rettet: tas sammen med illustrasjonene (#59) |
| 10  | **Lytteknappen på berøringsskjerm.** Uten hover må knappen være synlig, så den står fortsatt i teksten (dempet). Et bedre grep kan være å starte opplesing ved å trykke lenge på et avsnitt.                                                                                 | Lav     | Ikke rettet: vurderes med LibriVox (#30)          |

## Endringer

- **Header:** bare den øverste linjen (tittel, notater, innstillinger) er klistret fast. Stave-navigasjonen ligger under og ruller bort. Rammen tar nå 14 % av mobilskjermen, mot 31 % før.
- **Stave-navigasjon:** tekstfaner med romertall og en understrek under staven man leser, i stedet for piller. Tittelen vises bare for den aktive staven. Fullt navn står fortsatt for skjermlesere.
- **Seksjonsoverskrifter:** serif i tekstens farge, med seksjonsnummeret i aksentfarge foran tittelen, og mer luft over.
- **Notater:** marginnotater uten boks, i dempet farge, i stedet for et kort med ramme.
- **Avsnittet som leses:** markeres bare med bakgrunnsfarge, uten fargestripe i venstrekanten.
- **Quiz:** spørsmålene står uten kortramme; bare svaralternativene har ramme.
- **Spiller:** én rad på alle skjermer, 57 px høy på mobil (før 145 px).
- **Lytteknapp:** på enheter med mus ligger den i margen og vises når man holder over avsnittet; på berøringsskjerm er den dempet.
- **Neste stave:** lenke til neste stave nederst, under quizen.
- **Bruksanvisning:** kan lukkes med «Got it», og valget huskes.

## Senere endringer

- **Quizen er fjernet**, sammen med sammendrag og diskusjonsspørsmål i notatene. Siden er ment for å
  nyte boka, ikke for å studere den. Notatene er nå korte marginnotater om det som er verdt å legge merke til.

## Unngå dette: kjennetegn på «AI-laget» design

Lista bygger på hva designere og brukere peker på som tegn på at et grensesnitt er laget av AI uten
designvalg. De fleste kildene sier det samme: mønstrene er ikke feil i seg selv, problemet er at de
brukes overalt uten grunn. Vi bruker lista som en sjekk før designendringer.

**Farge**

- Indigo/lilla gradienter som standard aksentfarge.
- Mange mettede aksentfarger uten prioritet. Bruk én dominant farge, én aksent og nøytrale toner.
- Gløding, «aurora» eller utstråling bak innhold i mørk modus.
- Fargede striper i venstrekanten av kort eller avsnitt.
- Statusprikker på ting som aldri endrer tilstand.
- Lysegrå tekst med for lav kontrast.

**Typografi**

- Inter eller en annen standard sans-serif uten et bevisst valg av skrift for overskrifter.
- Små etiketter i sperrede versaler («eyebrow») over hver overskrift.
- Svære, tynne overskrifter, eller tilfeldige ord i kursiv.

**Layout og komponenter**

- Tre like kort på rad, og bento-rutenett med lite innhold.
- Kort inni kort.
- Samme radius, ramme og skygge på alle flater, så ingenting skiller seg ut.
- Piller, merkelapper og chips overalt.
- Alt vist på en gang i stedet for når man trenger det.

**Ikoner og bilder**

- Emoji som ikoner, punkttegn eller menypunkter.
- Gnist-ikoner, en pil på hver knapp, generiske 3D-figurer og AI-genererte bilder.

**Tekst**

- Overdreven bruk av tankestrek og semikolon, og vendinger som «det er ikke X, det er Y».
- Generiske formuleringer som kunne stått hvor som helst, og beskrivelser av ting som forklarer seg selv.

**Bevegelse og oppførsel**

- Alt toner inn ved scrolling med samme timing.
- Bare den lykkelige stien: ingen tomtilstander, lastetilstander eller forståelige feilmeldinger.

**Den andre bølgen (2026): den «smakfulle» AI-looken**

Da modellene lærte å unngå lilla gradienter, kom nye standardvalg. Disse nevnes nå som kjennetegn:

- Krem- eller beige bakgrunn med terrakotta-, rust- eller oransje aksentfarge. Kalles ofte «Claude-looken»,
  fordi det ligner AI-selskapenes egne merkevarer.
- Serif-overskrifter, gjerne med ett ord i kursiv eller i en annen farge.
- Små etiketter i sperrede versaler eller monospace over overskrifter.
- Tynne linjer overalt, og «avis-kostyme» (lekker spalter og rammer uten grunn).
- Nesten svart bakgrunn med én syregrønn aksent i mørk modus.
- At alt er travelt og polert på en gang. Brukere på Hacker News peker på dette som det tydeligste tegnet,
  oftere enn noen enkeltfarge.

Kildene er uenige om krem og serif alltid er galt. Det er standardvalget ingen har tenkt over, som avslører
siden. For oss betyr det: serif i bokteksten er et bevisst valg (det er en bok fra 1843), men resten av
uttrykket skal ikke se ut som en AI-mal.

### Status for christmascarol

| Mønster                             | Status                                                                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Indigo/lilla, gradienter, gløding   | Finnes ikke. Fargene er julerødt og kristtorngrønt.                                                                                              |
| Fargestripe i venstrekanten         | Fjernet fra avsnittet som leses.                                                                                                                 |
| Sperrede versaletiketter            | Fjernet: «Part 1», «NOTES», «DISCUSS» og «NEXT» er erstattet av vanlig serif-tekst.                                                              |
| Piller overalt                      | Fjernet fra stave-navigasjon, notatknapp, fartsknapp, ordliste-popover og bruksanvisningen.                                                      |
| Samme kort, ramme og radius overalt | Notater og quizspørsmål står uten kort. Ordliste-popover og menyer beholder kortform, fordi de ligger over teksten.                              |
| Emoji som ikoner                    | Finnes ikke. Ikonene er ett eget SVG-sett.                                                                                                       |
| Inter som standard sans-serif       | Fjernet. Lora brukes overalt, også i knapper, notater og spiller. Det gir ett typografisk uttrykk og tre fontfiler i stedet for seks.            |
| Kremfarget bakgrunn                 | Lyst tema er nå standard. Sepia er fortsatt et valg for dem som vil ha papirfarge.                                                               |
| Terrakotta- eller rustrød aksent    | Byttet til kristtorngrønn i alle tre temaene. Før var aksenten rustrød i lyst og sepia og korall i mørkt.                                        |
| Kursiv i ingresser og undertitler   | Fjernet: ingressen og undertittelen på tittelsiden står i vanlig skrift i dempet farge.                                                          |
| Tynne linjer overalt                | Linjen under stave-fanene og over «Next» er fjernet. Det er bare én linje under headeren og én over spilleren.                                   |
| Syregrønt på svart i mørk modus     | Den grønne aksenten i mørkt tema er en dempet salviegrønn, ikke syregrønn, og ingenting gløder.                                                  |
| Tankestreker i notater og ingresser | Dickens bruker tankestreker selv, men notatene våre har mange. Retningslinje for Stave II–V: skriv kortere setninger og bruk tankestrek sjelden. |

### Kilder

Reddit blokkerer verktøyene jeg bruker, så trådene der kunne ikke leses direkte. Hacker News-tråden er den
nærmeste brukerdiskusjonen.

- [60 signs of AI slop in UI design](https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design) (Supercharge Design)
- [7 Signs a UI Has Been Vibe Coded](https://www.thefountaininstitute.com/blog/signs-vibe-coded-ui) (The Fountain Institute)
- [Spot the Slop: a UI designer’s guide to fixing AI defaults](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c) (Kosta Canatselis)
- [Why every AI-built website looks the same](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p) (DEV Community)
- [AI Slop Fonts and Gradients: The Tells That Give Away AI Design](https://www.925studios.co/blog/ai-slop-design-tells) (925 Studios)
- [Hacker News: diskusjon om AI-estetikk (beige, oransje, serif)](https://news.ycombinator.com/item?id=49117565)
- [avoid-ai-design: katalog over 90 kjennetegn](https://github.com/funboy322/avoid-ai-design) (GitHub)
- [AI UI Design Tells](https://codexdesign.io/guides/ai-ui-design-tells) (Codex Design)
- [How to Tell If a Website Looks AI-Generated](https://sitepeel.dev/guides/check-if-website-looks-ai-generated/) (Sitepeel)
