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
- `CNAME` — custom domain for GitHub Pages; don't delete it
- `.nojekyll` — serve files as-is

Deploy: commit and `git push`; Pages republishes within a minute.

## DNS (Squarespace → Domains → booleanaxis.com)

Website records only — leave MX, SPF and `google._domainkey` alone, they carry Workspace mail.

| Host | Type | Value |
|---|---|---|
| @ | A | 185.199.108.153 |
| @ | A | 185.199.109.153 |
| @ | A | 185.199.110.153 |
| @ | A | 185.199.111.153 |
| www | CNAME | `umairrafiq.github.io` |
