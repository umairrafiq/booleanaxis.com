# booleanaxis.com

Static site for Boolean Axis, served by GitHub Pages.

- `index.html` — the home page. Since 2026-12-05 it is a scroll-driven trip through 3D space: the page's
  scroll length is a spacer (`#track`), and the scroll position moves a three.js camera (`assets/space.js`,
  three r170 vendored in `assets/vendor/`) and places each `.stop` section in CSS 3D depth. Upcoming sections
  come out of the distance, the current one is in focus, and passed ones drift back, aside and out of focus.
  Without WebGL, or with reduced motion, it falls back to a plain stacked page (`body.flat`).
  App screenshots in `assets/apps/` (Deck of Cards uses its own `deckofcards/*.jpg`).
- `brand/booleanaxis-mark-2026.svg`, `brand/booleanaxis-logo-2026.svg` — the 2026 logo (glossy 0/1 cube);
  the original neon logo files are kept beside them. `favicon.svg` uses the new cube.
- `apps/` — **Android downloads** (booleanaxis.com/apps/, added 2026-12-06). `apps/index.html` renders
  `apps/apps.json`: a `categories` list (one per vertical: games, social, education, productivity,
  personalization, driving) and an `apps` list (one entry per app: version, size, SHA-256, icon in `apps/icons/`,
  description, optional `page`/`web`/`badges`/`note`). The APKs are **not in git**: they are assets of a GitHub
  Release on this repo (first one `android-2026-12-06`), linked as
  `https://github.com/umairrafiq/booleanaxis.com/releases/download/<tag>/<Name>-<version>.apk`.
  The home page links it from the header ("Download") and the closing section.
- `CNAME` — custom domain for GitHub Pages; don't delete it
- `.nojekyll` — serve files as-is

Deploy: commit and `git push`; Pages republishes within a minute.

## Publishing an Android build

```bash
tools/publish-android.sh ~/ludo/Ludo-1.14.0.apk games              # new tag android-<today>
tools/publish-android.sh ~/ludo/Ludo-1.14.0.apk games android-2026-12-06   # or add to an existing release
git diff apps/apps.json && git commit -am "Ludo 1.14.0 APK" && git push
```

The script reads the package and version from the APK (aapt2), uploads it as `<Name>-<version>.apk`, checks the
link answers 200, and updates the app's entry in `apps/apps.json` (matched by package name). For a **new app** it
adds an entry with a placeholder description and icon path: fill those in and add the icon (192 px PNG or SVG) to
`apps/icons/`. A **new vertical** is one more object in `categories`; the page shows a category only once it has an
app. Only publish apps meant for the public: personal tools stay off this page.

## DNS (Squarespace → Domains → booleanaxis.com)

Website records only — leave MX, SPF and `google._domainkey` alone, they carry Workspace mail.

| Host | Type | Value |
|---|---|---|
| @ | A | 185.199.108.153 |
| @ | A | 185.199.109.153 |
| @ | A | 185.199.110.153 |
| @ | A | 185.199.111.153 |
| www | CNAME | `umairrafiq.github.io` |
