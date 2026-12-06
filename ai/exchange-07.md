---
id: 7
date: 2026-12-06
tool: Claude Code (desktop app, Code tab) – general-purpose sub-agent with file tools and the browser pane
model: Claude Opus 5.5 (claude-opus-5-5)
stage: review
---
## Prompt summary

Implement my decisions on the agentic review (exchange 06): accepted findings as suggested,
two findings with my corrections (R-02 length check instead of a tiny `maxlength`; R-06 CSP
tightening without HSTS), plus one stronger translation check in the test script.

## Exact prompt

```text
Stage: review follow-up (implementation of accepted review findings). Repository C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649 – static trilingual site in src/, checks in tools/check-site.mjs, conventions in AGENTS.md, facts in docs/evidence/context-facts.md. Do not run git. Keep kk/ru/en keys identical. Edit only src/ and tools/check-site.mjs.

An agentic code review produced findings R-01…R-13. My decisions – implement exactly these:

ACCEPTED
- R-01: the contact form must never submit without JS. Add method="post" and the `hidden` attribute to the form in index.html, remove `hidden` in initForm() in main.js; the visible mailto link stays as the no-JS contact path.
- R-03: mobile menu focus order. When the menu opens, move focus to the first nav link; when it closes via Escape return focus to the menu button (already); also close the menu when focus leaves both the nav and the button (focusout). Same behaviour on 404.html (shared main.js).
- R-04: form control and language-switch / menu-button borders need ≥3:1 against their background in both themes. Add a --control-border token (light about #8a8f98, dark about #6b7280 – verify with a contrast calculation and adjust so each is ≥3:1 against the actual adjacent background) and use it for inputs, textarea, .lang-switch and .menu-toggle borders.
- R-07: add lang="en" to the terminal <pre>/body in the hero; mark the Cyrillic "Абайтану" inside the English course name with lang="kk" only if it can be done without breaking i18n (e.g. keep the heading text as is and skip if not possible – say what you did).
- R-08: add a space before the visually-hidden "(opens in a new tab)" text in links so screen readers do not glue words; give the three "View on GitHub" project links distinct accessible names by adding aria-describedby pointing to each card's h3 (add ids as needed).
- R-10: clear the form status message once no field is aria-invalid any more.
- R-11: make contact.text neutral in all three languages ("You can reach me by e-mail or LinkedIn; my code is on GitHub." and equivalents); terminal line "2024–2028" → "2024–2028 (exp.)".
- R-12 translation fixes: kk "Құпиялық" → "Құпиялылық" everywhere (nav, label, title "Құпиялылық туралы мәлімдеме"); kk act.stat.vulns → "аутентификациядағы түзетілген осалдық"; kk act.stat.hack → natural wording, e.g. stat value stays "#1" and label "орын – Nomad Hackathon"; kk role/title "Versola жобасының backend-инженері" → "Versola-да backend-инженер" (all occurrences, keep grammar correct); ru "Активность" → "Деятельность"; ru "pull request" inflection → "пул-реквестов" where a plural genitive is needed; ru privacy.title → "Заявление о конфиденциальности"; ru plans.now.text → "Учиться по специальности «Информационные системы» в КБТУ …" (keep the rest of the meaning); kk "хоббилер" → "хобби". Update the English HTML fallback only if English text changed.

ACCEPTED WITH CORRECTION
- R-02: do not lower maxlength to 300. Instead, in main.js compute the mailto href; if it is longer than 1800 characters, do not navigate and show a translated status (new key form.err.tooLong in kk/ru/en): the message is too long for a mail link, please shorten it or write to the e-mail address directly. Keep maxlength 2000.
- R-06: in .htaccess set connect-src 'none', font-src 'none', add manifest-src 'none' and worker-src 'none'. Do NOT add Strict-Transport-Security (shared free subdomain; SSL activation is outside my control, HSTS could lock visitors out).

Also extend tools/check-site.mjs with one new check (keep all existing ones): every value in the kk dictionary that is longer than 12 characters and is not identical to the en value must contain at least one Cyrillic letter, and values identical to the ru value must be flagged unless they are proper names – print offending keys (FAIL only if any kk value equals its ru value and is longer than 12 characters).

When done: run node tools/check-site.mjs (must be ALL CHECKS PASSED – include full output), then verify in the browser pane at http://localhost:8811/ (served from src/): the form is visible with JS, the menu focus moves to the first link on open at 375 px, the too-long message case shows the translated status, and no console errors; reset the viewport to desktop. Answer with a table: finding → files changed → before/after snippet → verification.
```

## Complete response

All accepted findings are in. `node tools/check-site.mjs` prints ALL CHECKS PASSED (exit 0), and the browser checks at http://localhost:8811/ worked. I did not run git and only edited files in `src/` and `tools/check-site.mjs`.

Files changed (all under `C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649\`): `src/index.html`, `src/js/main.js`, `src/js/i18n.js`, `src/css/style.css`, `src/.htaccess`, `tools/check-site.mjs`. `404.html` is unchanged; it gets the new menu behaviour through the shared `main.js`.

| Finding | Files | Before → after | Verification |
|---|---|---|---|
| R-01 | index.html, main.js, style.css | `<form … novalidate aria-labelledby…>` → `<form … method="post" novalidate hidden …>`. `initForm()` now calls `form.removeAttribute('hidden')`. I also added `[hidden] { display: none !important; }` to style.css (see note 1). The mailto link is unchanged. | With JS: `hidden` is gone, display is `flex`, method is `post`. |
| R-02 (with correction) | main.js, i18n.js | `setStatus('form.ok'); location.href = href` → `var MAX_MAILTO = 1800; if (href.length > MAX_MAILTO) { setStatus('form.err.tooLong','error'); fields.message.focus(); return; }`. New key `form.err.tooLong` in kk, ru and en. `maxlength` stays 2000. | 1990-character message: no navigation (URL stayed `/?lang=en`). The status showed in en, then in kk and ru after switching language. |
| R-03 | main.js | Opening the menu now focuses `nav a[href]` (the first link). A `focusout` listener on the nav and the button closes the menu when `relatedTarget` is outside both; a `null` target is ignored (Safari does not focus a button on click). Escape still closes and returns focus to the button. | At 375 px, a real click opens the menu with focus on "Education". Tab past the last link closes it (focus on the KK button). Clicking the button again closes it. Escape returns focus to `.menu-toggle`. The same works on 404.html (kk, focus on "Білім"). |
| R-04 | style.css | New token `--control-border`: `#8a8f98` light, `#6b7280` dark. The `.lang-switch`, `.menu-toggle` and `.field input/textarea` borders change from `var(--line-strong)` to `var(--control-border)`. | Calculated contrast: light 3.11:1 on --bg #fafaf8 and 3.25:1 on --surface #fff; dark 3.97:1 on --bg, 3.71:1 on --surface, 4.05:1 on --term-bg. Computed border in the dark theme is rgb(107,114,128). |
| R-06 (with correction) | .htaccess | `font-src 'self'; connect-src 'self';` → `font-src 'none'; connect-src 'none'; manifest-src 'none'; worker-src 'none';`. No HSTS added. | Not tested live: the local Python server does not read .htaccess. |
| R-07 | index.html | `<pre class="terminal-body">` → `<pre class="terminal-body" lang="en">`. I skipped the `lang="kk"` mark on "Абайтану" (see note 2). | `lang` is `en` in the DOM. |
| R-08 | index.html, i18n.js | `newTab` text `'(opens in a new tab)'` → `' (opens in a new tab)'`, with a leading space in all three languages and in the 5 HTML fallbacks. The three project h3s got ids (`proj-versola-title`, `proj-cli-title`, `proj-oqucrm-title`), and each "View on GitHub" link has `aria-describedby` pointing to its card's h3. | The DOM text is `" (opens in a new tab)"`. Not tested with a screen reader (see note 3). |
| R-10 | main.js | In `validateField`: `if (statusKey === 'form.err.summary' && !form.querySelector('[aria-invalid="true"]')) setStatus(null);` | Empty submit shows the summary. It stays while any field is still invalid and becomes `""` once all three are fixed. |
| R-11 | i18n.js, index.html | en "The fastest way to reach me is e-mail or LinkedIn. My code is on GitHub." → "You can reach me by e-mail or LinkedIn; my code is on GitHub." · ru → "Со мной можно связаться по e-mail или в LinkedIn; мой код — на GitHub." · kk → "Маған e-mail немесе LinkedIn арқылы хабарласа аласыз; кодым GitHub-та." · terminal `2024–2028` → `2024–2028 (exp.)`. | Both new English texts are visible on the page. |
| R-12 | i18n.js | kk: Құпиялық → Құпиялылық (nav, label, title "Құпиялылық туралы мәлімдеме"). act.stat.vulns → "аутентификациядағы түзетілген осалдық". act.stat.hack → "орын – Nomad Hackathon" (value "#1" kept). "Versola жобасының backend-инженері" → "Versola-да backend-инженер" in intro.role and act.versola.title; meta.description now ends "…студенті, Versola-да backend-инженер." act.title "…хоббилер" → "…хобби". ru: Активность → Деятельность (nav, act.label). "pull request" → "пул-реквестов" in act.stat.prs, act.versola.text and act.security.text. privacy.title → "Заявление о конфиденциальности". plans.now.text → "Учиться по специальности «Информационные системы» в КБТУ и продолжать работать над Versola." | A grep finds no old forms left. The kk nav on 404 shows "Құпиялылық". |
| New check | tools/check-site.mjs | Prints a WARN for kk values over 12 characters that differ from en but contain no Cyrillic. FAILs if a kk value over 12 characters equals its ru value; `KK_PROPER_NAMES` is an allowlist for real names and is currently empty. All existing checks are kept. | Passes: 0 kk values without Cyrillic, 0 equal to ru. |

**Check output (full):**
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
PASS i18n.js: kk, ru, en have identical key sets (kk=117, ru=117, en=117)
PASS i18n.js: no empty translations
PASS i18n: every data-i18n / data-i18n-attr key exists in kk, ru, en (110 keys used)
PASS i18n.js: Kazakh dictionary uses Kazakh-specific letters (қүіәҚғңұөҰӘ)
PASS i18n.js: no kk value > 12 chars identical to ru (0 kk without Cyrillic)
PASS privacy: no phone-number-like pattern (+7/8 + 10 digits)
PASS privacy: no "GPA"
PASS privacy: no "IELTS"
PASS size: total src 88.8 KB < 200 KB (9 files)

ALL CHECKS PASSED
```

**Browser:** at 375 px there is no horizontal scroll (scrollWidth 375). The only console error came from my own test visit to a page that does not exist (the local server's plain 404); there were none on index.html or 404.html. The viewport is back to desktop and the tab is on http://localhost:8811/.

**Notes:**
1. Without the `[hidden]` rule, the `hidden` attribute alone would not hide the form: `.card` sets `display: flex`, which overrides the browser's default for `hidden`. So I added `[hidden] { display: none !important; }` to style.css. The form now stays hidden without JS. I checked this by reading the CSS, not by turning JS off.
2. I skipped `lang="kk"` on "Абайтану". The course name is replaced as one text string on every language switch, so a `<span lang="kk">` inside the h3 would be wiped out. Splitting the heading into two spans would print "(Абайтану)" twice in the kk version ("Абайтану (Абайтану)").
3. R-08 is partly a guess. The visually-hidden span is absolutely positioned and uses `white-space: nowrap`. Chrome builds the accessible name from the rendered text, so it may still drop the leading space. I did not confirm the final accessible name with a screen reader or the accessibility tree.
4. A few small behaviours to know about:
   - The too-long status stays on screen until the next submit.
   - Visiting `404.html?lang=kk` may have saved kk to this browser's localStorage, but only if no language was saved before.
   - On my calculation, the 3:1 border contrast holds against the page and card backgrounds. It is not guaranteed where dark content scrolls under the semi-transparent header.

## Output used

Everything was kept and committed as `d3dc7c3`.

## Problems found

- Note 1 was a real bug the agent found in its own change (`.card { display:flex }` beats the
  `hidden` attribute) and fixed with `[hidden] { display:none !important }`.
- Note 3: I checked the link text myself in the browser – it is now
  "github.com/BKJN1 (откроется в новой вкладке)" with the space.

## Changes made

None on top of the agent's changes.

## Verification sources

- `docs/evidence/check-run-4.txt` – my re-run: ALL CHECKS PASSED, exit 0.
- Browser pane, http://localhost:8811/?lang=ru – link texts read with JavaScript.
