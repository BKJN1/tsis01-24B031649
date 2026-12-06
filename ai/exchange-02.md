---
id: 2
date: 2026-12-06
tool: Claude Code (desktop app, Code tab) – general-purpose sub-agent with file tools and the browser pane
model: Claude Opus 5.5 (claude-opus-5-5)
stage: implementation
---
## Prompt summary

Generate the first version of the whole site in `src/` from the requirements, the design
diagrams and the facts file, with all automated-check markers, kk/ru/en dictionaries, a
contact form and `.htaccess`. Context engineering: the prompt names the requirement IDs, the
repository map (which files to read, which folder to write), constraints (no frameworks, no
CDN, CSP `'self'`), the allowed facts and the design direction from the studied references.
This is the initial implementation prompt required by the brief; it is also saved as
`docs/evidence/initial-prompt.md`.

## Exact prompt

```text
Build the first version of my personal website in the folder C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649\src (these files are uploaded as-is to InfinityFree htdocs). Work only inside that src folder. Plain HTML, CSS and JavaScript only: no frameworks, no build step, no CDN, no external fonts, no http:// URLs.

Context to read first (do not modify these files):
- docs/01_requirements.md and docs/requirements.csv – requirements FR-01…FR-12, NFR-01…NFR-08, acceptance criteria AC-01…AC-15.
- docs/evidence/context-facts.md – the ONLY allowed facts about me, plus what is private. Do not invent anything (no extra achievements, dates, numbers, companies or skills).
- docs/diagrams/sitemap.mmd, docs/diagrams/wireframes.md, docs/diagrams/components.mmd, docs/diagrams/sequence-language-switch.mmd – structure to follow.

Files to create:
- src/index.html – one page; sections in this order with these exact attributes: data-section="intro", "education", "subjects", "activities", "projects", "plans", "contact", "privacy". Semantic landmarks (header, nav, main, section, footer), one h1, skip link. Every translatable text node has data-i18n="key" (attributes: data-i18n-attr="attr:key;attr2:key2"). English text written in the HTML as the no-JS fallback.
- src/404.html – friendly not-found page with the same header and language buttons and a link home.
- src/css/style.css – mobile-first, CSS custom properties, light theme by default and dark theme via prefers-color-scheme, visible :focus-visible, prefers-reduced-motion support, no horizontal scroll at 320–375 px.
- src/js/i18n.js – dictionaries for "kk", "ru", "en" with IDENTICAL keys (Kazakh must be real Kazakh with ә, ғ, қ, ң, ө, ұ, ү, һ, і letters, not Russian); function setLanguage(lang) that updates all [data-i18n] texts and attributes, document.title, meta description, <html lang>, aria-pressed on the buttons, saves to localStorage "lang" and updates ?lang= in the URL with history.replaceState. Initial language: ?lang= → localStorage → navigator.language (kk/ru) → en.
- src/js/main.js – mobile menu toggle (aria-expanded, closes on link click and Escape), fade-up reveal on scroll with IntersectionObserver (none when reduced motion), contact form validation.
- src/img/avatar.svg – an original monogram "BA" avatar (no photos). src/favicon.svg.
- src/.htaccess – force HTTPS, ErrorDocument 404 /404.html, basic security headers (X-Content-Type-Options, Referrer-Policy, a Content-Security-Policy that allows only 'self').

Automated-check markers that MUST exist: language buttons on every page with data-testid="lang-kk", data-testid="lang-ru", data-testid="lang-en" (keep them visible in the header on mobile too); the mobile menu button has data-testid="menu"; switching language changes <html lang>; <meta charset="utf-8">, viewport meta, meaningful <title>; every <img> has alt.

Content (from context-facts.md only): intro (name, KBTU Information Systems student, backend engineer at Versola); education (KBTU BSc Information Systems 2024–2028 expected; BIL – Bilim-Innovation Lyceum, Kokshetau); subjects (the 8 Fall 2026 courses, one accurate line each, no grades); activities (Versola role since June 2026, 200+ merged PRs, 9 auth vulnerabilities fixed, 1st place Nomad Hackathon, hobbies: gym, hackathons, open source); projects (Versola, versola-cli, OquCRM with public GitHub links opened in a new tab with rel="noopener noreferrer"; Lovers Gym marked "private repository", no link); plans (finish the degree in 2028, grow as a backend / security engineer in identity and authentication); contact (GitHub, LinkedIn, e-mail links from context-facts.md, plus a form with name, e-mail, message that validates in the browser with translated messages and on success opens a mailto: link – nothing is sent to a server); privacy (no cookies, no trackers, only the language choice is kept in localStorage, which personal data is deliberately left out).

Design direction (from design references I studied – landdding.com, recent.design, footer.design, beui.dev, backgrounds.supply – patterns only, do not copy any site): restrained, typographic, engineering feel; content width about 1080 px; left-aligned hero with name, one-line role, short summary, a primary and an outlined secondary button, and a small terminal-style card on the right on desktop; small uppercase monospace section labels; cards with 1px border, 12–14px radius, no heavy shadows, mono tech-stack tags; a vertical timeline for plans; a compact single-row footer; three subtle animations only (fade-up on scroll, card hover lift with accent border, underline sweep on links). System font stack (system-ui / Segoe UI / Roboto) and ui-monospace for labels. One accent colour with at least 4.5:1 contrast in both themes.

When you finish, reply with: the list of files you created with their sizes, a short description of how language switching works, and anything you were unsure about. Do not run git.

Additional note for the e-mail address: the context file says "personal Gmail"; use arginb6@gmail.com (the author approved showing it). LinkedIn URL: https://www.linkedin.com/in/bekezhan-argin-83537b327
```

## Complete response

I built the first version of the site in `src/`. In a local test server, language switching, the mobile menu and form validation worked. I did not run git and did not change anything outside `src/`.

**Files created** (folder `C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649\src\`), about 88 KB in total, under the 200 KB limit in NFR-06:

| File | Bytes |
|---|---|
| index.html | 20,086 |
| 404.html | 3,747 |
| css\style.css | 18,505 |
| js\i18n.js | 36,920 |
| js\main.js | 5,945 |
| img\avatar.svg | 933 |
| favicon.svg | 543 |
| .htaccess | 1,026 |

**How language switching works**
- `i18n.js` loads in `<head>` without `defer`. Before the first paint it adds the `js` class and picks the language in this order: `?lang=` → `localStorage "lang"` → browser language (kk/ru) → en. It then sets `<html lang>`.
- When the page has loaded, `setLanguage(lang)` does the following:
  - replaces the text of every `[data-i18n]` element;
  - fills attributes from `data-i18n-attr="attr:key;…"` (meta description, `alt`, `aria-label`);
  - sets `document.title`, `<html lang>` and `aria-pressed` on the three buttons;
  - saves `lang` to localStorage and sets `?lang=` with `history.replaceState`;
  - sends an `i18n:change` event, which `main.js` uses to re-translate form errors that are already showing.
- The three dictionaries have identical keys (115 each, checked by a script), and every key used in both HTML files exists.
- If the language only came from the browser setting, nothing is saved and the URL is not changed. A button click or a `?lang=` link does save it.
- The English text is written in the HTML, so the page reads fine without JavaScript. The fade-up animation only hides content after `main.js` has started.

**What I checked** (in the Browser pane, served from `src/` by a local Python server that I have stopped):
- Clicking `lang-kk` set `<html lang>`, the title, meta description, `alt`, `aria-pressed`, localStorage and `?lang=kk`.
- At 320 px the page is 320 px wide, so there is no horizontal scroll.
- The menu opens with `aria-expanded="true"` and Escape closes it.
- Bad form input shows errors in Kazakh, and they switch to Russian live.
- 404.html picks up the saved language.
- Light and dark themes both render. All text colours pass 4.5:1: the accent is 5.9:1 in light and 8.8:1 in dark.
- There is one h1, every `<img>` has `alt`, the 8 `data-section` blocks are in the right order, all `target="_blank"` links have `rel="noopener noreferrer"`, and there are no inline scripts or styles (so the strict policy holds).
- The console showed no errors.

**Things I'm unsure about or need you to look at**
1. **`http://` in the SVG files:** `avatar.svg` and `favicon.svg` contain `xmlns="http://www.w3.org/2000/svg"`. A standalone SVG file needs it to render. It is a name, not something the browser downloads, but a plain text search for `http://` will flag it. Your check script should skip that one string.
2. **`.htaccess` on InfinityFree is untested.** I wrapped the HTTPS redirect (it checks both `%{HTTPS}` and `X-Forwarded-Proto`) and the headers in `<IfModule>` blocks. Besides the three headers you asked for, I added `X-Frame-Options DENY` and a `Permissions-Policy` header. I left out HSTS and `Options -Indexes`, because they can break a free host if SSL is late or the option is not allowed.
3. **The strict content policy and InfinityFree's own scripts:** if the host injects scripts or an anti-bot check, the `'self'`-only policy may block them. Check the live site's console after upload.
4. **Course descriptions:** `context-facts.md` lists only the course names. The one-line descriptions are general descriptions of each subject, not taken from the syllabi. Please read them. Also, Software Engineering shows "CSCI2208" as a tag rather than in the title.
5. **Name stays in Latin letters:** "Bekezhan Argin" is not transliterated in Kazakh or Russian, because I couldn't confirm the Cyrillic spelling.
6. **Kazakh wording:** the Kazakh uses ә, ғ, қ, ң, ө, ұ, ү, і, but not һ, because no word in the texts needs it. Please proofread these choices:
   - "үлескер" for contributor;
   - "өз серверіңізге орнатылатын" for self-hosted;
   - "«Білім-инновация» лицейі (BIL)" for the lyceum (the Russian text uses "Лицей «Білім-инновация»");
   - "болжамды бітіру" for expected.
7. **Lovers Gym tags** list React, Firebase and PWA, and **Versola tags** list only OAuth 2.1 and OpenID Connect. The facts file does not say which language Versola is written in, so I didn't add one.
8. **Skills list:** it appears only in the small terminal card, copied from context-facts.md.
9. **`404.html` uses root paths** (`/css/…`, `/js/…`), so its styles and scripts load only when served from the site root, not when the file is opened directly. `index.html` uses relative paths and works either way.

## Output used

All eight files in `src/` were kept as the starting point. An untouched copy of this first
usable output is in `docs/evidence/first-output/` (commit "First usable AI-generated version
of the site (exchange 02)").

## Problems found

- Points 1–9 above were raised by the agent itself; I checked each one.
- Scroll-reveal hides every section below the first screen until it scrolls into view, so a
  full-page screenshot or a script that does not scroll sees empty space (seen in my own
  desktop screenshot at 1366×850). Handled in exchange 04.
- The privacy text says "no cookies". The site sets none, but the free host may set its own
  technical cookie – to be checked after deployment.

## Changes made

- Kept the root paths in `404.html` (Apache serves the 404 page for any missing URL, so
  relative paths would break in sub-folders).
- Kept the agent's Kazakh terms after reading them; "үлескер" and "болжамды бітіру" are
  understandable and correct.
- Later changes are recorded in exchanges 03–06 and in `docs/05_ai_review.md`.

## Verification sources

- My own run of the page at http://localhost:8811/ in the Claude desktop browser pane
  (desktop 1366×850 and narrow pane).
- `docs/evidence/context-facts.md` for every fact; `docs/requirements.csv` for the markers.
