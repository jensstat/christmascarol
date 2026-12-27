# Innhold

Alt innholdet i boka ligger her som JSON. Koden leser det via `index.ts`; skjemaet og typene er i `schema.ts`.
Innholdet valideres av `validate.test.ts`, som kjører med `npm test` og i CI.

## Filer

| Fil                   | Innhold                                                                             |
| --------------------- | ----------------------------------------------------------------------------------- |
| `staves.json`         | Innholdsfortegnelse: nummer og tittel på alle fem staves                            |
| `staves/stave-N.json` | Én stave: tekst i seksjoner med marginnotater. Finnes filen, er staven tilgjengelig |
| `glossary.json`       | Ordlisten, felles for alle staves                                                   |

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
      "notes": ["Marginnotat"], // kan være tom
      "illustrations": [
        // valgfritt; står foran avsnitt nummer `at` (fra 0)
        {
          "at": 5,
          "file": "marleys-ghost.jpg",
          "title": "Marley’s Ghost",
          "alt": "…",
          "width": 517,
          "height": 712,
        },
      ],
      "paragraphs": ["Tekst med {door-nail|ordliste-oppslag}."],
    },
  ],
}
```

## Prinsipper

- **Bokteksten endres aldri.** Den hentes ordrett fra Project Gutenberg (ebook 46). Det eneste som endres, er
  typografi: krøllete anførselstegn, tankestrek i stedet for `--`, og vanlige bokstaver i det første ordet i
  staven (Gutenberg har `MARLEY`).
- **Siden er for å nyte boka, ikke for å studere den.** Marginnotatene peker på det som er verdt å legge
  merke til: humor, bilder, historisk bakgrunn og fakta om boka. Ingen pensumspråk, sammendrag eller
  oppgaver.
- **Skriv enkelt.** Korte setninger, få tankestreker (se «Unngå dette» i `docs/ux-gjennomgang.md`).

## Illustrasjoner

John Leechs illustrasjoner fra førsteutgaven (1843) ligger i `public/illustrations/`. De er hentet fra
Project Gutenbergs utgave (ebook 46) og er fri for opphavsrett. Plasser dem der Gutenberg-utgaven har dem.
Alt-teksten skal beskrive hva bildet viser, ikke bare gjenta tittelen.

Arthur Rackhams illustrasjoner fra 1915-utgaven (`rackham-*.jpg`, `"artist": "rackham"`) er hentet fra
Project Gutenberg (ebook 24022). Rackham døde i 1939, så de er fri for opphavsrett også i Norge.
Tittelen er Rackhams egen bildetekst der han har en; ellers linjen i teksten bildet hører til.
Hvert bilde står foran avsnittet det viser.

George Alfred Williams’ penntegninger fra 1905 (`williams-*.jpg`, `"artist": "williams"`) er fra Project Gutenberg
(ebook 19337). Williams døde i 1932, så de er også fri for opphavsrett.

Sol Eytinge Jr. (1868), E. A. Abbey (1876), Fred Barnard (1878) og Harry Furniss (1910) er hentet fra
[The Victorian Web](https://victorianweb.org/victorian/authors/dickens/xmas/ccillustrations.html). Tegningene er
fri for opphavsrett, men skanningene er deres. Vilkårene: bruk «for any scholarly or educational purpose» er
tillatt uten å spørre, så lenge den som skannet bildet krediteres og bildet lenker til siden sin. Derfor har hvert
av disse bildene feltet `scan` (`by` og `url`), og bildeteksten viser begge. Rene ornamenter og tittelsider er
utelatt.

C. E. Brock (1905), Harold Copping (1911 og 1924) og Charles Green (1912) er også fra The Victorian Web, på samme
vilkår. Arthur I. Kellers åtte malerier (1914) er fra Internet Archive (`christmascarol14dick`, Boston Public
Library). Brock døde i 1938, Copping i 1932, Green i 1898 og Keller i 1924, så alle er fri for opphavsrett i Norge.
Trykte bildetekster, sidetall og rammer er beskåret bort. Bilder fra et annet år enn tegnerens andre har feltet `year`.

**Ikke bruk** A. C. Michael (1911, døde trolig 1965) eller F. S. Coburn (1900, døde 1960). De er fri i USA, men
fortsatt vernet i Norge.

Sider fra Dickens’ eget manus (`manuscript-page-NN.jpg`, `"artist": "dickens"`) er fra faksimilen i Project
Gutenberg (ebook 30368); manuset ligger i Morgan Library i New York. De står i seksjonene som ellers ikke har bilder,
ved avsnittet der siden begynner (eller i starten av seksjonen når den ligger midt på en side).

Når flere tegnere har tegnet samme øyeblikk, står bildene ved samme avsnitt (`at`) og vises side om side. Er det flere
enn teksten har plass til i margen, får noen `"inText": false`. De vises da bare i lysbildeforestillingen, galleriet og
sammenligningene.

Bilder av London (og ett av et fyr) fyller lysbildeforestillingen der ingen har tegnet det som leses. De har alltid
`"inText": false`, for de viser ikke fortellingen selv. Kunstnerne døde for mer enn 70 år siden:

- `microcosm-*`: _The Microcosm of London_ (1808–10) av Augustus Charles Pugin og Thomas Rowlandson, fra Wikimedia Commons.
- `boys-*`: _Original Views of London as It Is_ (1842) av Thomas Shotter Boys, fra Wikimedia Commons.
- `dore-*`: _London: A Pilgrimage_ (1872) av Gustave Doré, fra The Victorian Web på samme vilkår som over.
- `grimshaw-*`: malerier av John Atkinson Grimshaw (1880–1892), fra Wikimedia Commons.
- `melbye-*`: maleri tilskrevet Vilhelm Melbye, uten kjent årstall, fra Wikimedia Commons.
- Enkeltbilder av andre kunstnere har `"artist": "others"` og navnet i `by`. De er fra Wikimedia Commons: Maclise,
  Delacroix, Walker, du Maurier, Calderon, Hughes, Garrett (død 1929), R. D. Wilkie (død 1903; bildet er tilskrevet ham, ca. 1850), David Wilkie, Holl, Buss
  og Horsley (det første julekortet, 1843).
- Barna i gruvene og på fabrikken (1843–44) og bildet av en lanterna magica er fra Wellcome Collection via Wikimedia
  Commons, med lisensen CC BY 4.0. Derfor har de feltet `scan`.

### Filmklipp

Femten bilder har `"artist": "films"`. De er stillbilder, og feltet `film` peker til et stumt klipp i `public/films/` som
spilles over stillbildet i lysbildeforestillingen. `seconds` er lengden på klippet. Er det bare et klipp ved avsnittet,
kommer bildet som sto før, tilbake etterpå. Klippene lagres ikke for lesing uten nett; da vises stillbildet.

- `booth-*`: _Scrooge, or, Marley’s Ghost_ (1901) av Walter R. Booth (død 1938), fra Internet Archive
  (`silent-scrooge-or-marleys-ghost`). Kopien har en svart kant, som `show.css` skjuler.
- `dawley-*`: _A Christmas Carol_ (Edison, 1910) av J. Searle Dawley (død 1949), fra Internet Archive
  (`BillSpragueCollectionAChristmasCarolAsProducedBtThomasEdison`).

Klippene er kopiert ut uten å komprimeres på nytt, så de må begynne på et nøkkelbilde. Stillbildene er fra Wikimedia
Commons. Begge vises i sort-hvitt, fordi kopiene er farget i blått og brunt.

Hvert bilde ligger som JPEG og AVIF med samme navn. Lag AVIF med `avifenc -q 45 -s 2 bilde.jpg bilde.avif`.

## Lydbok

Hver stave kan ha en innlest lydbok i `audio/stave-N.json`. Uten den leser nettleseren høyt med syntetisk tale.

```jsonc
{
  "number": 1,
  "reader": "Peter John Keeble",
  "source": "https://archive.org/details/achristmascarol_2306_librivox", // LibriVox-siden
  "src": "https://archive.org/download/…/christmascarol_01_dickens_64kb.mp3",
  "duration": 2918.4, // sekunder
  "title": 18.8, // når tittelen leses, rett før første avsnitt. Lysbildeforestillingen starter her
  "starts": [21.3, 38.9], // starttid for hvert avsnitt, i samme rekkefølge som i staven
}
```

Opptakene er fra [LibriVox](https://librivox.org) og fri for opphavsrett. Vi bruker Peter John Keebles innlesning
(version 14) for alle staves, så stemmen er den samme gjennom hele boka.

Starttidene lages med forced alignment: Whisper (faster-whisper, modellen small.en) skriver ut lyden med
tidsstempel per ord, og ordene matches mot bokteksten. Hvert avsnitt får tiden til sitt første ord.
Valideringen sjekker at det er én tid per avsnitt, at tidene stiger, og at ingen er etter slutten.
Endres avsnittsinndelingen, må tidene lages på nytt.

## Markup

- `{nøkkel|ord}` – `ord` vises understreket og åpner ordliste-oppslaget `nøkkel` fra `glossary.json`.
- `**tekst**` – fet tekst.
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

`context` kan sløyfes når det ikke er mer å si. Merk et ord første gang det brukes i hver stave.

Nøkler skrives med små bokstaver, tall og bindestrek. Valideringen feiler hvis en nøkkel brukes i teksten
men mangler i ordlisten, eller finnes i ordlisten men aldri brukes.

## Avsnitts-id

Hvert avsnitt får id-en `<seksjons-id>-<nummer>`, f.eks. `marley-was-dead-2`. Legg nye avsnitt til
på slutten av en seksjon, eller lag en ny seksjon, så eksisterende lenker og bokmerker fortsatt virker.

## Norsk hjelp

`help/stave-N.json` har oversettelse og forklaringer, med avsnitts-id som nøkkel. Filen lastes først når leseren
slår det på under «Aa», og valgene vises bare i staver som har en slik fil.

- `no`: avsnittet på naturlig norsk. Alle avsnitt må ha det. Oversettelsen er laget for denne siden.
- `some`: kort forklaring der de fleste ville stoppet opp. Vises på «Some» og «More».
- `more`: ironien, tida boka er skrevet i, og det som er lett å gå glipp av. Vises bare på «More».

Forklar bare der det trengs, siter boka ordrett, og røp aldri hva som skjer senere.

## Tekstene i lysbildeforestillingen

`lines/stave-N.json` har ett tidspunkt for hver bit av teksten som vises under bildene. Bitene lages av
`captions()` i `src/features/show/captions.ts`. Endres teksten eller den funksjonen, må tidspunktene lages på nytt
med `scripts/caption-chunks.mjs` og `scripts/align-lines.py`. En test sier fra hvis de ikke passer sammen.
