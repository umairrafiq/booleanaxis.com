# booleanaxis.com

Static site for Boolean Axis, served by GitHub Pages.

- `index.html` — the whole page (inline CSS, no build step). Redesigned 2026-12-04: light flat-3D look,
  app showcases for Drive Ready and Float Weather ("coming soon"), screenshots in `assets/apps/`.
- `brand/booleanaxis-mark-2026.svg`, `brand/booleanaxis-logo-2026.svg` — the 2026 logo (solid cube, 0/1 faces);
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
