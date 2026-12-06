# Design

## Sitemap and wireframes

- Sitemap: `docs/diagrams/sitemap.mmd` (Mermaid). One main page `index.html` with eight
  anchored blocks in this order – intro, education, subjects, activities, projects, plans,
  contact, privacy – plus `404.html`.
- Low-fidelity wireframes for desktop (≥ 1024 px) and mobile (375 px):
  `docs/diagrams/wireframes.md`.

## UML diagrams

| Diagram | Kind | Source |
| --- | --- | --- |
| Visitor / recruiter use cases | Use-case (PlantUML) | `docs/diagrams/use-case.puml` |
| Language switching | Sequence (Mermaid) | `docs/diagrams/sequence-language-switch.mmd` |
| Static site structure | Component (Mermaid) | `docs/diagrams/components.mmd` |

The sources are editable text; rendered SVG copies (made with https://kroki.io) are next to them in `docs/diagrams/*.svg` and in the report appendix.

## Architecture and page structure

A static site with no server code. The browser downloads five files (`index.html`,
`css/style.css`, `js/i18n.js`, `js/main.js`, `img/avatar.svg`) from InfinityFree over HTTPS.

```
index.html
├─ header   brand link · nav (section links) · language buttons · menu button
├─ main
│  ├─ section[data-section=intro]       avatar, h1, role, summary, CTAs, terminal card
│  ├─ section[data-section=education]   KBTU, BIL Kokshetau (timeline cards)
│  ├─ section[data-section=subjects]    6 course cards
│  ├─ section[data-section=activities]  work, hackathon, hobbies
│  ├─ section[data-section=projects]    4 project cards with stack tags
│  ├─ section[data-section=plans]       vertical timeline
│  ├─ section[data-section=contact]     links + form (mailto)
│  └─ section[data-section=privacy]     privacy statement
└─ footer   name · year · links
```

`404.html` reuses the same header (with the language buttons) and links back home.

## Navigation

- Desktop: section links in the header; the header is sticky so the language buttons are always
  visible.
- Mobile and tablet (< 1024 px): the section links are hidden behind the menu button
  (`data-testid="menu"`, `aria-expanded`, `aria-controls`). The language buttons stay in the
  header bar, outside the menu, so a language change is one tap on every screen. The menu
  closes after a link is chosen or Escape is pressed.
- A "Skip to content" link is the first focusable element.

## Language switching

- `js/i18n.js` holds three dictionaries (`kk`, `ru`, `en`) with identical keys.
- Elements carry `data-i18n="key"` (text) or `data-i18n-attr="alt:key;aria-label:key"`
  (attributes). `setLanguage(lang)` replaces them, updates `document.title`, the meta
  description, `<html lang>`, `aria-pressed` on the buttons, saves the choice and updates
  `?lang=` in the address bar (sequence diagram).
- Order for the first language: `?lang=` → saved choice → browser language (kk / ru) → en.
  A shared link with `?lang=kk` therefore always opens in Kazakh.
- The English text is in the HTML, so the page is readable even if JavaScript fails.

## Storage

- `localStorage["lang"]` – the only stored value, in the visitor's own browser.
- No cookies of our own, no database, no server-side storage. The contact form builds a
  `mailto:` link, so messages travel only through the visitor's e-mail program.

## Design decisions and trade-offs

| # | Decision | Alternatives | Why | Trade-off accepted |
| --- | --- | --- | --- | --- |
| D-01 | One page with eight anchored sections instead of eight HTML pages | Separate page per section; a framework router | Every section is one click away; one set of language buttons; fewer files to keep in sync in three languages | A long page; deep links are anchors (`#projects`), not separate URLs; one page title for all sections |
| D-02 | Client-side translation with a JS dictionary instead of three copies of the HTML (`/kk/`, `/ru/`, `/en/`) | Three static copies; PHP with templates | One structure, so translations cannot drift; the checker can compare keys; no server code on free hosting | Search engines see the English text first; without JS the page is English only |
| D-03 | Plain HTML/CSS/JS, no CSS framework or fonts from CDNs | Bootstrap / Tailwind CDN, Google Fonts | Under 100 KB in total, works with a strict `'self'` Content-Security-Policy, no third-party requests (privacy) | More CSS written by hand; system fonts look slightly different on each OS |
| D-04 | Contact form opens the visitor's e-mail client (mailto) instead of sending through PHP | PHP `mail()`, a form service | InfinityFree free plan does not offer reliable outgoing mail (hypothesis from hosting docs, not tested); no visitor data stored on any server | The visitor needs an e-mail program; some visitors may prefer copying the address |
| D-05 | Monogram SVG avatar instead of a photo | Personal photo | No private photo published; tiny file; looks sharp at any size | Less personal |

## Reused components

No third-party components, libraries, icons or fonts are reused. The course template provided
the repository structure. Everything in `src/` was generated for this project with an AI agent
and then edited (`ai/exchange-02.md`). Sources and licenses: `LICENSES.md`.

## Visual design

Patterns studied (not copied) from landdding.com, recent.design, footer.design, beui.dev and
backgrounds.supply: left-aligned hero with two buttons, small monospace section labels, cards
with a 1 px border and no heavy shadow, mono "stack" tags, a compact one-row footer, and only
three animations (fade-up on scroll, card hover lift, link underline) that switch off with
`prefers-reduced-motion`. Light and dark themes follow the visitor's system setting; text
contrast is at least 4.5:1 in both.
