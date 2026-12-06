---
id: 6
date: 2026-12-06
tool: Claude Code (desktop app, Code tab) – general-purpose sub-agent, read-only, with the browser pane
model: Claude Opus 5.5 (claude-opus-5-5)
stage: review
---
## Prompt summary

Agentic code review of the whole repository against the requirements, security, accessibility
(WCAG 2.2 AA), maintainability and truthfulness / translation consistency. Read-only; findings
with severity, evidence and a suggested fix. My decision on every finding is in
`docs/05_ai_review.md`; the accepted fixes were implemented in exchange 07.

## Exact prompt

```text
Stage: review. You are a strict code reviewer. Repository C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649 – a static trilingual (kk/ru/en) personal website for a university assignment. Read-only: do not edit any file and do not run git commands that change anything (git log / git show are fine).

Context to load first:
- Requirements and acceptance criteria: docs/requirements.csv, docs/01_requirements.md
- Allowed facts and privacy rules: docs/evidence/context-facts.md, docs/02_content_privacy.md
- Design and conventions: docs/03_design.md, AGENTS.md
- Code: src/index.html, src/404.html, src/css/style.css, src/js/i18n.js, src/js/main.js, src/.htaccess, src/img/avatar.svg, src/favicon.svg
- Checks: tools/check-site.mjs (run `node tools/check-site.mjs`)
- Course rules for automated grading: language buttons data-testid="lang-kk|lang-ru|lang-en" on every main page, data-testid="menu" on a mobile menu button, <html lang> changes with the language, data-section blocks intro/education/subjects/activities/projects/plans/contact/privacy, utf-8 + viewport meta + meaningful title, alt on every image, no horizontal scroll at 375 px, no http:// assets, HTTPS everywhere; no phone/address/grades/documents/private photos.

Review the code against: (1) the requirements and acceptance criteria, (2) security (CSP and headers in .htaccess, the mailto form – header injection or overly long mailto URLs, external links, anything that could leak data), (3) accessibility (WCAG 2.2 AA: landmarks, headings order, labels, error announcement, focus management, contrast, keyboard use of the menu, language attributes on mixed-language content), (4) maintainability (structure, duplication, naming, comments), (5) truthfulness – any text on the site not supported by context-facts.md, and translation consistency between kk, ru and en (compare meaning line by line; flag Kazakh that is actually Russian or unnatural). You may open http://localhost:8811/ in the browser pane (already served) to verify behaviour; reset the viewport to desktop afterwards.

Output: a numbered list of findings R-01, R-02, … each with: severity (high/medium/low), file and line, the problem, evidence (what you saw), and a concrete suggested fix. Give at least 8 findings if they exist, but do not invent problems – if something is fine, say so in a short "checked and OK" list at the end.
```

## Complete response

Code review of tsis01-24B031649. I changed no files and ran no git commands that change anything.

**What I ran:** `node tools/check-site.mjs` passes (27 PASS, exit 0). I also tested in the browser pane at 375 px:
- No horizontal scroll in ru or kk (scrollWidth is 375).
- `<html lang>` and the title follow the language.
- The menu button toggles `aria-expanded`.

Testing in the browser pane changed its saved `localStorage` language, but I set it back to ru, which is what it was before. I cleared the form and reset the viewport to desktop.

##### Findings

**R-01 — medium (privacy / security) — src/index.html:280 (the `<form>` has no action or method), src/js/main.js:143**
- **Problem:** The form only works safely with JavaScript. If main.js fails to load or is blocked, the browser does a normal GET submit to the page itself. The name, e-mail and message then go into the query string, so they end up in the host's access logs and the browser history. That contradicts the text "Nothing is sent to a server" (form.note, privacy.p3). `novalidate` also turns off the browser's own checks in that case.
- **Evidence:** The `<form>` has only `novalidate` and the id. The design says pages must work without JS (03_design: "readable even if JavaScript fails").
- **Fix:** Hide the form when JS is off with `html:not(.js) .contact-form{display:none}`, or give it the `hidden` attribute and remove it in `initForm()`. Also add `method="post"` so data never goes into a URL. Keep the plain `mailto:` link as the no-JS way to make contact.

**R-02 — medium (security / robustness) — src/js/main.js:156-165, src/index.html:294 (`maxlength="2000"`)**
- **Problem:** There is no length limit on the `mailto:` URL. Encoding is done correctly: `encodeURIComponent` turns CR/LF, `&` and `?` into escapes, so no extra headers (cc/bcc) can be injected. But a Cyrillic or Kazakh message becomes about 6 characters per letter after encoding.
- **Evidence:** In the browser, a 2000-character Kazakh message gave a `mailto:` href of **11,249 characters**. Long mailto URLs are known to be cut off or ignored by some mail handlers. I did not check the exact limits; roughly 2,000 characters is a figure often quoted for Outlook/Windows, and that is a hypothesis.
- **Fix:** If `href.length > ~1800`, do not navigate. Instead show a translated message such as "message too long, please write to arginb6@gmail.com directly" and offer to copy the text, or lower `maxlength` to about 300 for Cyrillic. Also say clearly in the status text that the message may not open in every mail app.

**R-03 — medium (a11y, WCAG 2.4.3 Focus Order) — src/index.html:24-45, src/js/main.js:27-29**
- **Problem:** The mobile menu panel comes before the menu button in the DOM. After a keyboard user opens the menu, Tab moves forward into `<main>`, and the menu links can only be reached with Shift+Tab back through the language buttons. The menu also stays open when focus leaves it.
- **Evidence:** At 375 px with the menu open, the focus order is: skip, brand, 7 nav links, KK, RU, EN, **Menu**, then "Смотреть проекты".
- **Fix:** Move `<nav id="site-nav">` after `.header-actions` in the DOM (with `order` in CSS for desktop), or move focus to the first nav link when the menu opens. Optionally close the menu on `focusout` or on a click outside it. Apply the same change to src/404.html.

**R-04 — medium (a11y, WCAG 1.4.11 Non-text Contrast) — src/css/style.css:16, 580-588 (and 200, 232)**
- **Problem:** Input, textarea, language switch and menu button borders use `--line-strong`. My calculation (not measured with a tool) gives:
  - #c9c9c2 against the input background #fafaf8: about 1.6:1.
  - Dark theme #3a404c against #0d0f13: about 1.9:1.
  - Both are below the 3:1 needed for the visible edge of a form field.
- **Fix:** Use a darker border token for form controls, for example `--control-border: #8a8f98` in light (about 3.3:1) and something like #6b7280 in dark. Re-check both values with a contrast tool.

**R-05 — medium (deployment / maintainability) — src/404.html:9-12, 9-29 (absolute `/css`, `/js`, `/img`, `/#…` paths) and .github/workflows/pages.yml**
- **Problem:** `src/` is also published as a GitHub Pages project mirror under `/tsis01-24B031649/`. There, the absolute paths in 404.html point to the domain root. On the mirror, any unknown URL would show an unstyled 404 page without JS, so the language buttons would do nothing (inferred from the paths, not tested live). The mirror also does not apply `.htaccess`, so it sends no CSP or security headers.
- **Fix:** Either drop the mirror or say in the docs that it has no CSP or headers. If you keep it, add `<base href>` per host, or use relative paths and accept they only work for 404s at the top level. Also add a `<meta http-equiv="Content-Security-Policy">` copy of the policy to both pages (everything except `frame-ancestors` works in a meta tag).

**R-06 — low/medium (security headers) — src/.htaccess:18-25**
- No `Strict-Transport-Security`, although NFR-05 requires "HTTPS only". Add `Header always set Strict-Transport-Security "max-age=31536000"` only on HTTPS responses, with no `includeSubDomains` on a shared free subdomain.
- `connect-src 'self'` and `font-src 'self'` are not used. Set them to `'none'`, and add `manifest-src 'none'` and `worker-src 'none'`.
- `form-action 'self'` does not cover the JS `location.href = mailto:` navigation (fine), but it does allow the no-JS GET submit from R-01.
- Not checked: whether InfinityFree's free plan actually applies `mod_headers` from `.htaccess`. CSP is also not active on the local `python -m http.server`, so the policy has never been tested. Check it on the live site with DevTools → Network → Response headers and record the result.

**R-07 — low (a11y, WCAG 3.1.2 Language of Parts) — src/index.html:69-78, 147, and the Latin terminal text**
- The terminal `<pre>` is English ("whoami", "backend engineer @ versola", "kbtu · bsc information systems") but has no `lang="en"`. On kk and ru pages a screen reader reads it with Kazakh or Russian pronunciation. Add `lang="en"` to `.terminal-body`.
- In English the heading "Abai studies (Абайтану)" has Cyrillic with no language tag. Wrap it as `<span lang="kk">Абайтану</span>`; that needs a separate key or HTML outside the translated text.

**R-08 — low (a11y) — src/index.html:267, 271**
- **Problem:** The visually hidden "(opens in a new tab)" has no space before it, so the two words run together for screen readers.
- **Evidence:** The link's accessible text in the browser was `"github.com/BKJN1(откроется в новой вкладке)"`. Same for LinkedIn.
- **Fix:** Add a space before the span, or a leading space or `&nbsp;` in the translated value.
- **Also:** The three project links are all named "View on GitHub (opens in a new tab)", which is ambiguous in a list of links. Add the project name, for example `aria-describedby` pointing to the card's h3, or a hidden "Versola".

**R-09 — low (a11y / i18n) — src/js/i18n.js:548-550**
- **Problem:** `<html lang>` is set to the detected language (kk or ru) in `<head>`, but the text is still the English fallback until DOMContentLoaded.
- **Fix:** Usually this window is very short, so it is acceptable, but it does break 3.1.1 briefly. Either set `lang` only inside `setLanguage()`, or hide the page until it is translated with `.js:not(.i18n-ready) main{visibility:hidden}`. The second option needs care for the no-JS case.

**R-10 — low (a11y / UX) — src/js/main.js:114-118, 164**
- The status "Please correct the highlighted fields" stays on screen after the user fixes every field. Clear the status in the `input` handler once there are no `[aria-invalid]` fields left.
- "form.ok" is shown before navigating and also stays, even if no mail client opened. The text already covers this ("If nothing happens…"), which is fine.

**R-11 — low (truthfulness) — i18n `privacy.p1` (en, ru, kk), i18n `contact.text`**
- "The hosting provider may set a technical security cookie that the site does not read" is not in context-facts.md. It sounds like InfinityFree's `__test` anti-bot cookie, but that is a hypothesis I did not check. Confirm it on the live site (DevTools → Application → Cookies) and note the result in the docs, or reword it.
- "The fastest way to reach me is e-mail or LinkedIn" is also not in context-facts. The facts only list which contacts to show. Have the author confirm it or make it neutral ("You can reach me by e-mail or LinkedIn").
- Smaller points:
  - The terminal line "2024–2028" drops "(expected)"; it should be "2024–2028 (exp.)".
  - The course one-liners are generic text not taken from a source. This is allowed by 02_content_privacy, but the docs should say so.

**R-12 — low (translation quality) — src/js/i18n.js (kk / ru dictionaries)**
- kk `nav.privacy` / `privacy.label` "Құпиялық" → the standard term is **"Құпиялылық"** (as in "Құпиялылық саясаты"). The heading "Құпиялық туралы мәлімдеме" should become "Құпиялылық туралы мәлімдеме".
- kk `act.stat.vulns` with the number reads "9 аутентификация процестерінде түзетілген осалдық". Here the 9 reads as belonging to "аутентификация" (authentication processes). Better: "аутентификациядағы түзетілген осалдықтар" or word order "түзетілген осалдық (аутентификация)".
- kk `act.stat.hack` "#1 Nomad Hackathon-дағы орын" is unnatural. Use "орын, Nomad Hackathon" or change the stat value to "1-орын".
- kk "Versola жобасының backend-инженері" (role, title, act.versola.title) says "the Versola *project's* engineer", while en and ru say "at Versola". The meaning is close, but the three languages differ. Pick one, for example "Versola-да backend-инженер".
- ru `nav.activities` / `act.label` "Активность" is unnatural for this section. Use **"Деятельность"**.
- ru "200+ принятых pull request" and "26 pull request по безопасности" do not inflect. Use "pull request'ов" or "пул-реквестов".
- ru `privacy.title` "Политика конфиденциальности" (privacy *policy*) does not match en "Privacy statement" or kk "мәлімдеме". Use "Заявление о конфиденциальности", or rename all three.
- ru `plans.now.text` "Учиться на «Информационных системах»" is conversational. Use "Учиться по специальности «Информационные системы» в КБТУ".
- ru and kk `meta.title` keep the Latin name "Bekezhan Argin" inside Cyrillic sentences, which is acceptable. The only real Russian loan in the kk text is "хоббилер"; it is understandable, but "әуестіктер" or "хобби" would read better.
- I found no Kazakh line that is actually Russian. All keys are present in all three languages.

**R-13 — low (maintainability)**
- The e-mail address is hard-coded in 3 places: index.html:275, main.js:83, and 3× in i18n.js `form.ok`. Put it in one constant, for example a `data-recipient` attribute on the form, and insert it into `form.ok` with a `{email}` placeholder.
- The ~40-line header is copied in index.html and 404.html. That is acceptable without a build step, but check-site should compare the two headers.
- check-site's Kazakh test only needs 3 Kazakh-specific letters anywhere in the dictionary, so it would pass a Kazakh dictionary that is mostly Russian. Make it check each value, for example flag kk values with no Kazakh letters that do not match ru or en.

##### Checked and OK
- **Course markers:** All 8 `data-section` blocks are present. `lang-kk`, `lang-ru` and `lang-en` are on index.html and 404.html. `data-testid="menu"` is on a real button with `aria-expanded` and `aria-controls`. The page has utf-8, the viewport meta and a meaningful translated title. Every `<img>` has an alt. There are no `http://` URLs apart from the SVG xmlns.
- **Mobile layout:** No horizontal scroll at 375 px in ru or kk; I verified this in the browser. Escape closes the menu and returns focus.
- **Language switching:** `<html lang>` changes. Title, meta description, alt and aria-label are translated. `aria-pressed` is set. The choice is saved in localStorage and restored, and `?lang=` wins without overwriting a saved choice (AC-03/04). Visible form errors are translated again after a language switch.
- **External links:** All use `https://`, `target="_blank"` and `rel="noopener noreferrer"`. Lovers Gym has no link and says "Private repository".
- **Mailto encoding:** No header injection. Subject and body go through `encodeURIComponent`, and the visitor's data only goes into the body.
- **Landmarks and headings:** Landmarks are present: banner, nav with a label, main with the skip-link target, contentinfo, sections labelled by their headings, and the form labelled by its title. There is one h1 and the heading order is h1→h2→h3 with no skipped levels. Every form field has a `<label for>`, `aria-describedby` points to its error, `aria-invalid` is set, focus moves to the first invalid field, and a summary is announced in `role=status`.
- **Contrast and motion:** Text contrast for `--muted`, `--accent`, `--danger` and `--success` in both themes is at or above 4.5:1 by my calculation. Focus is visible with `:focus-visible`. Smooth scroll, transitions and the reveal animation are turned off for `prefers-reduced-motion`. Content is never hidden before the reveal animation.
- **Privacy:** No phone number, address, grades, GPA, IELTS score, documents or photos are in `src/`. The student ID is not on the site.
- **Facts:** Every other fact matches context-facts.md: KBTU 2024–2028 (expected), BIL Kokshetau, Versola since June 2026, 200+ PRs, 9 vulnerabilities, 26 security PRs, 5 secret leaks, OpenBao, Nomad Hackathon 1st place, the 8 courses, the skills, the plans and the links.
- **Weight and dependencies:** No external fonts, libraries or trackers. Total size is 86.5 KB.

Files reviewed: src/index.html, src/404.html, src/css/style.css, src/js/i18n.js, src/js/main.js, src/.htaccess, tools/check-site.mjs, .github/workflows/pages.yml.

## Output used

Findings R-01, R-03, R-04, R-07, R-08, R-10, R-11 and R-12 accepted; R-02 and R-06 accepted
with corrections; R-05, R-09 and R-13 rejected. Reasons and evidence: `docs/05_ai_review.md`.

## Problems found

- R-02 suggests lowering `maxlength` to about 300 – that would make the form useless for a
  normal message; the length should be checked on the encoded URL instead.
- R-06 suggests HSTS. On a shared free subdomain where I do not control SSL renewal, HSTS can
  lock visitors out if the certificate lapses.
- The 2,000-character mailto limit is the agent's hypothesis (it said so); 1,800 was chosen as
  a safe margin, not a measured limit.

## Changes made

Implemented in exchange 07 (`ai/exchange-07.md`) and the commit "Apply accepted review
findings".

## Verification sources

- WCAG 2.2: 1.4.11 Non-text Contrast, 2.4.3 Focus Order, 3.1.2 Language of Parts
  (https://www.w3.org/TR/WCAG22/).
- My own re-check of the cited lines in `src/` before deciding.
