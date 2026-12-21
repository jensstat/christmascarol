# ADR 0002: Deploy til GitHub Pages

- **Status:** Vedtatt
- **Dato:** 2026-12-21

## Kontekst

Appen er en statisk build. `main` skal publiseres automatisk, og hver PR skal få en egen forhåndsvisning
(#5). Alternativene var GitHub Pages, Netlify og Vercel.

## Beslutning

**GitHub Pages**, servert fra branchen `gh-pages`:

- `.github/workflows/deploy.yml` bygger `main` med `BASE_PATH=/christmascarol/` og publiserer til roten av
  `gh-pages` med `JamesIves/github-pages-deploy-action`.
- `.github/workflows/preview.yml` bygger hver PR til `gh-pages/pr-preview/pr-N/` med
  `rossjrw/pr-preview-action`, som legger lenken som kommentar i PR-en og fjerner forhåndsvisningen
  når PR-en lukkes.
- Pages har ingen omskriving av adresser, så builden kopierer `index.html` til `404.html`. Da virker
  direkte lenker som `/christmascarol/stave/1`.

Begrunnelse: ingen ny konto eller tredjepartstjeneste, alt ligger i repoet, og det er gratis for offentlige
repoer.

## Konsekvenser

- Adressen blir `https://jensstat.github.io/christmascarol/`.
- **GitHub Pages for private repoer krever GitHub Pro, Team eller Enterprise.** På gratisplanen må repoet
  være offentlig.
- Engangsoppsett: _Settings → Pages → Build and deployment → Deploy from a branch → `gh-pages` / `(root)`_,
  etter at Deploy-workflowen har kjørt én gang og laget branchen.
- Begrensning: en direkte lenke (eller oppfrisking) til en underside i en _forhåndsvisning_ lander på
  hovedsidens 404-side. Start forhåndsvisningen fra lenken i PR-en og naviger derfra.
- Forhåndsvisninger av PR-er fra forks får ikke skrivetilgang og publiseres ikke.
