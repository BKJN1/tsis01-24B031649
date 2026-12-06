---
id: 5
date: 2026-12-06
tool: Claude Code (desktop app, Code tab) – general-purpose sub-agent with file tools and the browser pane
model: Claude Opus 5.5 (claude-opus-5-5)
stage: refactoring
---
## Prompt summary

Improve maintainability without changing behaviour: remove unused dictionary keys, CSS and JS;
replace the timer-based scroll reveal (after the debugging fix every element was forced visible
after 1 s, so slow scrollers never saw the animation) with a simpler timer-free version; make
sure the duplicated header in `index.html` and `404.html` is consistent; re-run all checks.

## Exact prompt

```text
Stage: refactoring. Repository C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649 – static site in src/ (index.html, 404.html, css/style.css, js/i18n.js, js/main.js), automated checks in tools/check-site.mjs, conventions in AGENTS.md. Do not run git and do not change tools/check-site.mjs or anything outside src/.

Goal: improve maintainability and remove waste WITHOUT changing what the visitor sees or any behaviour covered by docs/requirements.csv (AC-01…AC-15).

1. Dead code and unused data: find dictionary keys in src/js/i18n.js that are used neither in the HTML (data-i18n / data-i18n-attr) nor in JS (tr('…'), document.title / meta keys, etc.) and remove them from all three languages; find unused CSS selectors (classes/ids that do not occur in either HTML file or are not added by JS) and unused JS functions/variables, and remove them. List every removal with the reason, and list things you kept although they look unused (with the reason).
2. Scroll-reveal: after the last fix (REVEAL_TIMEOUT = 1000 in main.js) every element is forced visible after 1 s, so a visitor who scrolls slowly never sees the fade-up animation – the code is now more complex than the effect it gives. Simplify: content must always be visible (never opacity 0 for longer than the animation itself), and the subtle effect must still play when an element enters the viewport. Prefer a solution with no timers if possible (for example, a transform/opacity animation that starts only when an element intersects, with elements in the first viewport and in print shown without animation). Keep prefers-reduced-motion support.
3. Consistency: the same header markup is duplicated in index.html and 404.html – do not introduce a build step or PHP; just make sure both copies are identical apart from the paths, and point out any differences you fixed.
4. Run `node tools/check-site.mjs` (must stay ALL CHECKS PASSED) and, in the browser pane at http://localhost:8811/ (already served), confirm: language switching still works (KK→RU→EN, <html lang> changes), the menu still opens at 375 px, no horizontal scroll at 375 px, all [data-section] blocks have computed opacity 1 within 1 s of load without scrolling, and the console has no errors. Reset the viewport to desktop afterwards.

Answer with: a table of every change (file, what, why), the list of removed keys/selectors/functions, the before/after size of each file in bytes, the full check output and the browser verification results.
```

## Complete response

##### Summary
The refactor is done. `node tools/check-site.mjs` still prints **ALL CHECKS PASSED** (exit 0), and every browser check passed. Two things came out differently from what the task expected:
- **Dictionary:** no keys were unused, so none were removed (all 116 keys in kk, ru and en are used).
- **Headers:** the two copies were already identical apart from paths, so nothing needed fixing.

The CSS still pointed at every class it styles, so no selectors were removed. The waste was elsewhere: an unused body class in JS, unused exports in i18n.js, an unused CSS variable, two redundant declarations, and the old scroll-reveal timeout and its helper rules.

I only edited files in `src/`, did not run git and did not touch `tools/check-site.mjs`.

##### Changes
| File | What | Why |
|---|---|---|
| src/js/main.js | Rewrote `initReveal()`: removed `REVEAL_TIMEOUT`, `setTimeout`, `showAll()`, `finish()`, the `beforeprint` listener, the fold measurement, and the `reveal-ready` / `is-visible` classes. Now one IntersectionObserver adds `is-revealing` to an element when it scrolls into view. Elements already on screen at load are left alone (detected from the first observer report for each element, tracked in a WeakSet). Each element is unobserved after it triggers. | Task 2: content is never hidden in advance and there are no timers. |
| src/js/main.js | Removed `document.body.classList.toggle('menu-open', open)` | No CSS or JS reads `menu-open`. |
| src/js/i18n.js | Removed `window.setLanguage`, `i18n.getLanguage` and `i18n.supported`. Kept `window.I18N` (with a comment that the check script reads it) and `window.i18n = { t, setLanguage }`. | Nothing used them; `window.setLanguage` duplicated `window.i18n.setLanguage`. |
| src/js/i18n.js | `fromNavigator`: `kk/ru` + `en` branches → `if (isSupported(code)) return code;` | Same behaviour, one source of truth (`SUPPORTED`). |
| src/css/style.css | Replaced the 5 `.reveal-ready …` / `.is-visible` rules with `@keyframes reveal-up { from { opacity:0; transform:translateY(14px) } }` and `.is-revealing { animation: reveal-up var(--t-slow) var(--ease); }` | Same 600 ms fade-up from 14 px with the same easing. The animation ends in the normal state, so the card hover and transition overrides are no longer needed. |
| src/css/style.css | Reduced-motion block: dropped `.reveal-ready .reveal {…}` and `.reveal-ready .card.reveal.is-visible:hover`; kept `.card:hover { transform:none }` | Those selectors no longer exist. The global `animation-duration: 0.01ms` rule stays, and JS adds no animation class when reduced motion is on. |
| src/css/style.css | Print block: `.reveal-ready .reveal {…}` → `.is-revealing { animation: none; }` | Print never shows a fade that is half-finished. |
| src/css/style.css | Removed `--accent-soft` (light and dark themes) | The variable was never used with `var()`. |
| src/css/style.css | `.notfound { …; border-top: 0 }` → border dropped | Already covered by `.section:first-child { border-top:0 }`; the browser shows computed 0px on 404.html. |
| src/css/style.css | In the 64em query, `.menu-toggle, html:not(.js) .menu-toggle {display:none}` → `.menu-toggle {display:none}` | `html:not(.js) .menu-toggle` is already `display:none` at every width. |
| src/index.html, src/404.html | No change | The header blocks are identical apart from paths (`#intro` / `/`, `img/` / `/img/`, `#x` / `/#x`); checked with a path-normalised diff. Skip link is identical too. |

##### Removed
- **i18n keys:** none. I checked every key against `data-i18n`, `data-i18n-attr`, `<title>`, `tr('…')`, and keys passed as variables (`form.err.*`, `form.ok`, `form.err.summary`). kk/ru/en = 116/116/116, all used.
- **CSS selectors:** `.reveal-ready .reveal`, `.reveal-ready .reveal.is-visible`, `.reveal-ready .card.reveal.is-visible`, `.reveal-ready .card.reveal.is-visible:hover`, `.reveal-ready .contact-form.reveal.is-visible:hover` (plus their copies in the reduced-motion and print blocks), and the `html:not(.js) .menu-toggle` part of the 64em rule.
- **CSS variable:** `--accent-soft`.
- **CSS declaration:** `border-top: 0` on `.notfound`.
- **JS:** `REVEAL_TIMEOUT`, `showAll()`, `finish()`, the fold-measuring loop and `pending` array, the `setTimeout`, the `beforeprint` listener, the `menu-open` toggle, `window.setLanguage`, `i18n.getLanguage`, `i18n.supported`.

##### Kept although they look unused
- **CSS classes JS adds at runtime:** `.js` (i18n.js), `.is-open`, `.is-error` / `.is-ok` (built as `'is-' + kind` in `setStatus`), `.is-revealing`.
- **`reveal` class in HTML:** it has no CSS any more, but it is the hook `querySelectorAll('.reveal')` uses.
- **`hero-text` and `page-404`:** no CSS, but harmless hooks that describe the structure; deleting them is cosmetic.
- **`window.I18N`:** `tools/check-site.mjs` reads it.
- **`window.i18n.setLanguage`:** the documented API (docs/03_design.md, README).
- **Legacy fallbacks:** `document.createEvent('CustomEvent')` in i18n.js and `mq.addListener` in main.js, for old browsers.
- **`img, svg` reset:** base reset rule.

##### File sizes (bytes)
| File | Before | After |
|---|---|---|
| src/index.html | 20226 | 20226 |
| src/404.html | 3792 | 3792 |
| src/css/style.css | 18662 | 17971 |
| src/js/i18n.js | 37963 | 37817 |
| src/js/main.js | 7141 | 6292 |
| Total | 87784 | 86098 (−1686) |

##### Check output
```
PASS 404.html: <meta charset="utf-8">
PASS 404.html: viewport meta
PASS 404.html: non-empty <title>
PASS 404.html: lang attribute on <html>
PASS 404.html: buttons lang-kk, lang-ru, lang-en
PASS 404.html: every <img> has a non-empty alt (1 img)
PASS 404.html: target=_blank links have rel="noopener noreferrer" (0 links)
PASS index.html: <meta charset="utf-8">
PASS index.html: viewport meta
PASS index.html: non-empty <title>
PASS index.html: lang attribute on <html>
PASS index.html: buttons lang-kk, lang-ru, lang-en
PASS index.html: every <img> has a non-empty alt (2 img)
PASS index.html: target=_blank links have rel="noopener noreferrer" (5 links)
PASS index.html: exactly one <h1>
PASS index.html: button data-testid="menu"
PASS index.html: 8 data-section blocks
PASS src: no "http://" (except SVG xmlns)
PASS i18n.js: loads in vm and exposes kk, ru, en dictionaries
PASS i18n.js: kk, ru, en have identical key sets (kk=116, ru=116, en=116)
PASS i18n.js: no empty translations
PASS i18n: every data-i18n / data-i18n-attr key exists in kk, ru, en (110 keys used)
PASS i18n.js: Kazakh dictionary uses Kazakh-specific letters (қүіәҚғңұөҰӘ)
PASS privacy: no phone-number-like pattern (+7/8 + 10 digits)
PASS privacy: no "GPA"
PASS privacy: no "IELTS"
PASS size: total src 86.5 KB < 200 KB (9 files)

ALL CHECKS PASSED
```

##### Browser results (http://localhost:8811/)
I first confirmed the server sends the new main.js and style.css: `reveal-up` is present and `reveal-ready` is gone.
- **Visible on load, no scrolling:**
  - At 676×771, 54 ms after navigation: all 8 `[data-section]` blocks at opacity 1, all 33 `.reveal` at 1, scrollY 0.
  - At 375×812, 40 ms after navigation: same result.
- **Fade-up still plays:** after jumping to #projects, 7 elements had `is-revealing`. Their opacity was 0.48 at 100 ms and 1 with transform `none` at 900 ms.
- **Opening the page at #privacy:** the smooth hash scroll goes past the elements above, so they fade in too. All of them were at opacity 1 once the scroll ended, and no animations were left running.
- **Language switching on index.html at 375 px (KK→RU→EN):** for each language, `<html lang>` became kk, ru, en, and the clicked button had `aria-pressed=true`. The title, the h2 "Қайда оқимын / Где я учусь / Where I study", the avatar alt and localStorage all changed with it.
- **Language switching on /404.html:** the h1 changed to "Мұндай бет жоқ / Такой страницы нет / This page does not exist".
- **Menu at 375 px:**
  - On index.html the nav goes from `display:none` to `block`, `aria-expanded=true`, all 7 links visible, language buttons still usable (screenshot confirmed).
  - The menu also opens on 404.html.
- **No horizontal scroll at 375 px:** scrollWidth is 375 on index.html (with the menu closed and open) and on 404.html.
- **Console:** no errors from the site's pages. The only errors are 404s from my own deliberate visit to /no-such-page. The local `python -m http.server` does not serve 404.html for unknown URLs, so I tested /404.html directly.
- **Viewport:** reset to desktop. I also set the pane's saved language back to `ru`, as it was before testing.

Not tested in the browser: reduced-motion emulation and print preview (the pane cannot emulate them). For reduced motion, the code skips the observer, so no animation class is ever added. For print, `.is-revealing { animation:none }` applies.

Changed files:
- C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649\src\js\main.js
- C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649\src\js\i18n.js
- C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649\src\css\style.css

## Output used

All changes kept (commit "Refactor scroll reveal to a timer-free animation and remove dead
code"). The new reveal is simpler (−849 bytes in main.js) and keeps the effect for people who
scroll slowly, which the 1-second timer had removed.

## Problems found

- My assumption that the dictionary had unused keys was wrong – the agent checked and removed
  none, instead of deleting keys to satisfy the prompt. Good.
- Reduced-motion and print were not testable in the browser pane; the agent said so instead of
  claiming a pass. Covered by code reading only.

## Changes made

None on top of the agent's changes.

## Verification sources

- `docs/evidence/check-run-3.txt` – my own re-run after the refactor: ALL CHECKS PASSED, exit 0.
- `git show 2159157 --stat` – only the three files listed above changed.
