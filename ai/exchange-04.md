---
id: 4
date: 2026-12-06
tool: Claude Code (desktop app, Code tab) – general-purpose sub-agent with file tools and the browser pane
model: Claude Opus 5.5 (claude-opus-5-5)
stage: debugging
---
## Prompt summary

Find the root cause of five defects (three failing automated checks from exchange 03 plus two
I found myself), fix them in `src/`, and verify with the check script and the browser.

## Exact prompt

```text
Stage: debugging. Repository C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649 (static site in src/, checks in tools/check-site.mjs, facts in docs/evidence/context-facts.md). Do not run git. Do not change tools/check-site.mjs.

`node tools/check-site.mjs` currently fails 3 checks (output in docs/evidence/check-run-1.txt). Find the root cause of each defect below, fix it in src/, and keep kk/ru/en dictionaries in src/js/i18n.js with identical keys:

D-01 index.html and 404.html: the small header logo <img class="brand-mark" … alt=""> has an empty alt, but our rule AC-14 requires a non-empty alt on every <img>. Give it a short translated alt (new key in all three languages) – keep it short so screen readers do not repeat the full name twice, or make the link's accessible name not duplicate it.
D-02 The privacy text (HTML fallback + privacy.p4 in all three languages) contains the word "GPA", which our privacy check forbids. Reword to "grades and grade averages" / "оценки и средний балл" / "бағалар мен орташа балл" (or equally natural wording).
D-03 Scroll-reveal: sections below the first screen are hidden (opacity 0) until scrolled into view. A full-page screenshot, printing, or an automated checker that does not scroll sees empty space. Fix it so content is visible without scrolling while keeping a subtle animation (for example: only animate elements that are below the fold at load time, reveal everything immediately for print and when IntersectionObserver is missing, and add a safety timeout that reveals everything after ~1.5 s).
D-04 i18n.js: a shared link with ?lang=kk overwrites a returning visitor's saved language. Requirement FR-04: ?lang= wins for display, but it must only be saved when there is no saved choice yet; a click on a language button always saves.
D-05 Privacy statement says the site uses no cookies. The site itself sets none, but the free host InfinityFree may set its own technical cookie for bot protection. Reword privacy.p1 in all three languages (and the HTML fallback) to say: this site sets no cookies and uses no analytics or trackers; the hosting provider may set a technical security cookie that the site does not read.

After fixing, run `node tools/check-site.mjs` and include its full output. Then, in the browser pane at http://localhost:8811/ (already served), re-check D-01, D-03 (take a full-height look by scrolling to the bottom with JS and confirming all [data-section] blocks have computed opacity 1 within 2 s of load, without scrolling first) and D-04 (set localStorage lang=ru, open /?lang=kk → page in Kazakh but localStorage still ru). Reset viewport to desktop afterwards.

Answer with: for each defect – root cause, the exact change (file, before → after snippets), and verification result; then the full check output.
```

## Complete response

All five defects are fixed in `src/`. `node tools/check-site.mjs` now passes every check (exit 0), and the browser checks for D-01, D-03 and D-04 passed. I did not run git and did not change `tools/check-site.mjs`.

One change differs from your brief. I set the D-03 safety timeout to **1.0 s**, not ~1.5 s. With the 0.6 s fade, 1.5 s would finish at about 2.1 s, which misses the 2 s target. At 1.2 s I measured content fully visible only at about 2.0 s from navigation, which is too close.

Repo: `C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649`. The kk/ru/en dictionaries still have identical keys (116 each; one added).

##### D-01: header logo had an empty alt
**Root cause:** The `<img class="brand-mark">` in `src/index.html:20` and `src/404.html:21` had `alt=""`, which breaks AC-14. The parent link has `aria-label="Bekezhan Argin — home"`, so screen readers announce the link by that label alone and do not read the image alt. That means a short alt cannot cause the name to be read twice.

**Change:**
- `src/index.html`
  - Before: `<img class="brand-mark" src="img/avatar.svg" alt="" width="32" height="32">`
  - After: `<img class="brand-mark" src="img/avatar.svg" alt="BA monogram" data-i18n-attr="alt:a11y.logoAlt" width="32" height="32">`
- `src/404.html`: the same change, with `src="/img/avatar.svg"`.
- `src/js/i18n.js`: new key `'a11y.logoAlt'` with en `'BA monogram'`, ru `'Монограмма BA'`, kk `'BA монограммасы'`.

**Verification:**
- The alt switches with the language (en/ru/kk) on both pages.
- In the accessibility tree the link name is only "Bekezhan Argin — басты бет".
- The header looks the same as before.

##### D-02: "GPA" in the privacy text
**Root cause:** The literal word "GPA" was in the privacy.p4 HTML fallback and in all three dictionaries.

**Change:**
- `src/index.html:316` and en p4: "grades and GPA" → "grades and grade averages"
- ru p4: "оценки и GPA" → "оценки и средний балл"
- kk p4: "бағалар мен GPA" → "бағалар мен орташа балл"

**Verification:** `grep GPA src` finds nothing, and the check reports `PASS privacy: no "GPA"`.

##### D-03: scroll-reveal hid content until scrolled
**Root cause:** Every `.reveal` element was hidden (`opacity: 0`) and only an IntersectionObserver revealed it. A screenshot, a printout or a checker that never scrolls saw empty space.

Fixing it turned up a second problem. The hide transition sat on the hidden state, so anything already drawn would fade out when hiding started. Checking positions on load forces a layout, which made this visible: in my first browser test the elements went from opacity 1 to 0 after load.

**Change:**

`src/js/main.js`, function `initReveal()`:
- Before: after the reduced-motion / no-IntersectionObserver early exit, it added the `reveal-ready` class at once and observed every `.reveal`.
- After:
  - `REVEAL_TIMEOUT = 1000`.
  - A `showAll()` helper adds `is-visible` to every element; it is used for reduced motion and when IntersectionObserver is missing.
  - Before anything is hidden, elements whose top is above the fold get `is-visible` straight away.
  - Only elements below the fold are observed. If there are none, it returns without adding `reveal-ready`.
  - `setTimeout(finish, REVEAL_TIMEOUT)` and `window.addEventListener('beforeprint', finish)`, where `finish` disconnects the observer and calls `showAll()`.

`src/css/style.css`, the transition moved from the hidden state to the visible state:
- Before: `.reveal-ready .reveal { opacity:0; transform:translateY(14px); transition: opacity var(--t-slow)…, transform var(--t-slow)…; }`
- After: `.reveal-ready .reveal { opacity:0; transform:translateY(14px); }` and `.reveal-ready .reveal.is-visible { opacity:1; transform:none; transition: opacity var(--t-slow) var(--ease), transform var(--t-slow) var(--ease); }`
- The existing `@media print` and reduced-motion rules still force everything visible.

**Verification:** I loaded the page fresh in a same-origin iframe without scrolling and sampled every 100 ms.
- 676×771 viewport: all 33 `.reveal` elements reached computed opacity 1 at 1632 ms. At 2075 ms none were below 1, all 8 `[data-section]` blocks were at 1, and scrollY was 0.
- 375×812 viewport: all reached opacity 1 at 1666 ms, and none were below 1 at 2105 ms.
- On the real page, `scrollTo(bottom)` reached 5639 of 5639 with no `.reveal` below opacity 1 and all 8 sections at 1.
- On this page the hero has no `.reveal` elements, so on these viewports the 33 animated elements all start below the fold.

##### D-04: a shared ?lang= link overwrote the saved language
**Root cause:** `init()` called `setLanguage(lang, { persist: explicit })`, where `explicit = isSupported(q) || isSupported(stored)`. Any valid `?lang=` therefore wrote to localStorage and replaced a returning visitor's choice.

**Change** (`src/js/i18n.js`):
- `setLanguage` takes a new `save` option that controls only the localStorage write:
  - Before: `if (persist) { writeStorage(lang); updateUrl(lang); }`
  - After: `var save = persist && !(options && options.save === false); … if (save) writeStorage(lang); if (persist) updateUrl(lang);`
- In `init()`:
  - Before: `setLanguage(lang, { persist: explicit });`
  - After: `var save = isSupported(q) && !isSupported(stored); setLanguage(lang, { persist: explicit, save: save });`
- Button clicks still call `setLanguage(lang)` with no options, so a click always saves.

**Verification:**
- With localStorage `lang=ru`, opening `/?lang=kk` showed the page in Kazakh: `<html lang>` kk, Kazakh title, logo alt "BA монограммасы", kk button pressed. localStorage was still `ru`.
- With no saved choice, `/?lang=kk` saved `kk`.
- Clicking EN saved `en`, and clicking RU saved `ru`.
- I left localStorage at `ru` and reset the viewport to desktop.

##### D-05: privacy statement said the site uses no cookies
**Root cause:** The privacy.p1 wording was absolute ("uses no cookies"). It did not allow for the host's own security cookie.

**Change:** the p1 HTML fallback in `src/index.html` and en/ru/kk privacy.p1 in `src/js/i18n.js`.
- en / fallback
  - Before: "This website uses no cookies, no analytics and no third-party trackers. It loads no external fonts or scripts."
  - After: "This website sets no cookies and uses no analytics or trackers. The hosting provider may set a technical security cookie that the site does not read. The site loads no external fonts or scripts."
- ru
  - Before: "Этот сайт не использует cookie, аналитику и сторонние трекеры. …"
  - After: "Этот сайт не устанавливает cookie и не использует аналитику и трекеры. Хостинг-провайдер может установить технический cookie для защиты, который сайт не читает. Внешние шрифты и скрипты не загружаются."
- kk
  - Before: "Бұл сайт cookie файлдарын, аналитиканы және үшінші тарап трекерлерін қолданбайды. …"
  - After: "Бұл сайт cookie файлдарын орнатпайды, аналитика мен трекерлерді қолданбайды. Хостинг провайдері қорғауға арналған техникалық cookie орнатуы мүмкін, бірақ сайт оны оқымайды. Сыртқы қаріптер мен скрипттер жүктелмейді."

**Verification:** The new kk text shows on the page. I did not check whether InfinityFree actually sets such a cookie; the wording follows your brief.

##### Full check output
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
PASS size: total src 88.2 KB < 200 KB (9 files)

ALL CHECKS PASSED
exit=0
```

Files changed: `src/index.html`, `src/404.html`, `src/js/i18n.js`, `src/js/main.js`, `src/css/style.css`.

## Output used

All five fixes were kept and committed in two commits ("Fix logo alt text, remove GPA wording,
clarify host cookie, keep saved language on ?lang links" and "Fix scroll-reveal hiding content
from screenshots, print and non-scrolling checks").

## Problems found

- The agent changed my suggested timeout from ~1.5 s to 1.0 s and explained why (1.5 s + 0.6 s
  fade misses the 2 s target). I accepted the deviation because the measurement supports it.
- The agent found a second, hidden bug in D-03 itself (the fade-out transition on the hidden
  state). Good catch, kept.
- D-05: the agent correctly said it did not verify the host cookie; that is checked on the live
  site (`06_deployment.md`).

## Changes made

None on top of the agent's changes.

## Verification sources

- I re-ran `node tools/check-site.mjs` myself after the agent finished:
  `docs/evidence/check-run-2.txt` – ALL CHECKS PASSED, exit 0.
- `git diff` of the two commits read line by line.
