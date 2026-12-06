# Agent instructions

Instructions for any AI coding agent (Claude Code, Codex, Copilot …) working in this repository.

## Scope

- A static personal website in `src/` for TSIS #01. Plain HTML, CSS and JavaScript.
- Do not add frameworks, build steps, npm packages, CDNs, external fonts, analytics or cookies.
- Facts about the author come only from `docs/evidence/context-facts.md`. Never invent
  achievements, dates, numbers, employers or skills.
- Never add: phone number, home address, student ID on the site, grades / GPA / IELTS score,
  documents, private photos, photos of other people.
- Documentation lives in `docs/` and `ai/`; do not rewrite AI exchange records after the fact.

## Commands

```bash
cd src && python -m http.server 8811   # local preview at http://localhost:8811/
node tools/check-site.mjs               # automated checks, must print only PASS
git tag v1.0 && git push origin v1.0    # release (done by the author)
```

## Conventions

- Every visible text has a `data-i18n="key"`; attributes use
  `data-i18n-attr="attr:key;attr2:key2"`. English text stays in the HTML as the no-JS fallback.
- New strings are added to all three dictionaries (`kk`, `ru`, `en`) in `src/js/i18n.js`
  with the same key. Kazakh must be real Kazakh, not Russian.
- Required markers: `data-testid="lang-kk|lang-ru|lang-en"` on every page,
  `data-testid="menu"` on the mobile menu button, `data-section` on the 8 content blocks,
  `<html lang>` follows the language.
- No inline `<script>` or `style=""` (the Content-Security-Policy allows only `'self'`).
- External links: `https://` only, `target="_blank" rel="noopener noreferrer"`.
- CSS: custom properties in `:root`, mobile-first media queries, respect
  `prefers-reduced-motion` and `prefers-color-scheme`.
- Commits: small, imperative messages ("Fix …", "Add …"), one topic per commit.

## Acceptance criteria

- `node tools/check-site.mjs` passes.
- AC-01 … AC-15 in `docs/requirements.csv` pass; results are recorded in `docs/tests.csv`.
- No horizontal scroll at 375 px; the language switch works on `index.html` and `404.html`.
- The deployed site opens over HTTPS with no console errors and no missing assets.


- Public repository: no secrets or private data.
- All hosting platforms, URLs and assets use HTTPS.
