---
id: 8
date: 2026-12-06
tool: Claude Code (desktop app, Code tab) – general-purpose sub-agent with file tools and the browser pane
model: Claude Opus 5.5 (claude-opus-5-5)
stage: debugging
---
## Prompt summary

Second review round. A fresh, independent QA agent tested the deployed HTTPS mirror at three
widths in three languages and reported Q-01…Q-12. I decided on each finding (accepted,
corrected or rejected) and gave the decisions to this agent to implement and verify.

## Exact prompt

```text
Stage: debugging (second review round). Repository C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649 – static trilingual site in src/ (index.html, 404.html, css/style.css, js/i18n.js, js/main.js, .htaccess), CI in .github/workflows/pages.yml, checks in tools/check-site.mjs, facts in docs/evidence/context-facts.md (read it – Lovers Gym is now a PUBLIC repo: https://github.com/BKJN1/lovers-gym). Do not run git. Keep kk/ru/en keys identical; do not invent facts. Edit only src/ and .github/workflows/pages.yml.

A fresh QA review of the deployed GitHub Pages mirror (https://bkjn1.github.io/tsis01-24B031649/) found defects Q-01…Q-12. Implement my decisions:

ACCEPTED
- Q-01: 404.html uses root paths (/css/…, /js/…, /img/…, /#education …) which break on the GitHub Pages project mirror. InfinityFree (main host) serves from the domain root, so keep root paths in src/404.html, but in .github/workflows/pages.yml add a step before upload-pages-artifact that rewrites the CI copy only: sed -i 's#="/#="/tsis01-24B031649/#g' src/404.html (check it also covers href="/" for home).
- Q-04: project links not aligned to the card bottom – .project .tags + .project-link margin-top overrides margin-top:auto; keep auto and use padding-top for spacing.
- Q-05: invalid field border disappears on hover/focus – add higher-specificity rules so [aria-invalid="true"] keeps var(--danger) border on :hover and :focus-visible (focus ring may stay).
- Q-06: contact list keys of different widths misalign values (kk key "ЭЛЕКТРОНДЫҚ ПОШТА") – lay out the list as a grid with a max-content first column. Also use one Kazakh term: "электрондық пошта" instead of "e-mail" in kk contact text.
- Q-07: awkward breaks – "Backend-инженер" (ru/kk) must not break at the hyphen (use U+2011 non-breaking hyphen in the dictionary values or a nowrap span); "пул-реквестов" same; terminal "2024–2028 (exp.)" must not wrap mid-way (nowrap / no-break spaces).
- Q-08 (part): the subjects note should say the one-line descriptions are short summaries of each course topic (all three languages). Keep the CSCI2208 tag.
- Q-09: kk hobbies "Жаттығу залы және күш жаттығулары" → "Спорт залы және күш жаттығулары" (or equally natural, no repetition); ru "стал core-контрибьютором открытого self-hosted сервера" → "стал одним из основных контрибьюторов открытого self-hosted сервера" (adjust grammar of the whole sentence); ru nav/label "Приватность" → "Конфиденциальность" so nav and heading use one word; English: use US spelling consistently in site texts (organizations, centers, defenses, modeling, visualization) except the official course name may stay as in the facts file.
- Q-11: "Things I build" / "Что я создаю" / "Мен жасайтын жобалар" → "Projects I work on" / "Проекты, над которыми я работаю" / "Мен жұмыс істейтін жобалар".
- Q-12: contact section at desktop has a big empty block under the short left column – rebalance (e.g. align items start and make the left column sticky or put the intro text above both columns); keep mobile unchanged.
- NEW: Lovers Gym card – the repository is now public: replace the "Private repository" badge with a normal "View on GitHub" link to https://github.com/BKJN1/lovers-gym (target="_blank" rel="noopener noreferrer", same aria-describedby pattern as the other project links). Remove the now-unused proj.private key from all three languages.

ACCEPTED WITH CORRECTION
- Q-02: the mailto length limit (MAX_MAILTO = 1800 on the encoded URL) rejects Russian/Kazakh messages over ~260 characters. Do not just raise the limit. Instead: if the encoded href is too long, copy the full message to the clipboard (navigator.clipboard.writeText, works on HTTPS), then open the mailto link with a short translated body asking the visitor to paste the copied message, and show a translated status explaining that the message was copied and should be pasted. If the clipboard API is unavailable or fails, keep the current "too long" status. Add the needed keys in kk/ru/en (replace form.err.tooLong if it is no longer used).

REJECTED (do nothing): Q-03 (cookie sentence refers to InfinityFree, the main host), Q-08 removing the course code, Q-09 kk hackathon label change, Q-10 stats band duplication (design choice).

Then: run node tools/check-site.mjs (must be ALL CHECKS PASSED; include full output); in the browser pane at http://localhost:8811/ (a static server for src/ may not be running – if not, start one in the background: python -m http.server 8811 from src/) verify Q-04, Q-05, Q-06, Q-07 at 1366 and 375 px in kk and ru, Q-12 at 1366, the Lovers Gym link, and Q-02 by stubbing navigator.clipboard.writeText and window.location assignment rather than opening a mail client; check no horizontal scroll at 375 and no console errors; reset the viewport to desktop. Answer with a table: item → files → before/after → verification, then the full check output.
```

## Complete response

All accepted items are done. `node tools/check-site.mjs` ends with **ALL CHECKS PASSED** (exit 0). Each item was checked in the browser pane at http://localhost:8811/, where a server was already running. I edited only `src/` and `.github/workflows/pages.yml` and did not run git. Each language has 118 keys and the three sets match.

| Item | Files | Before → After | Verification |
|---|---|---|---|
| Q-01 | `.github/workflows/pages.yml` | 404 used root paths on the Pages mirror → new step "Prefix 404.html root paths for the project-site mirror" between `configure-pages` and `upload-pages-artifact` runs `sed -i 's#="/#="/tsis01-24B031649/#g' src/404.html` and prints the rewritten links in the CI log. `src/404.html` keeps root paths. | Ran the same sed on a temp copy: all 16 links became `/tsis01-24B031649/…`, including both `href="/"` (logo and "Back to the home page"); `href="#main"` is unchanged. The real CI run was not tested. Local `/404.html?lang=kk` loads CSS and kk text. |
| Q-04 | `src/css/style.css` | `.project .tags + .project-link { margin-top: .75rem }` overrode `margin-top:auto` → override removed; `margin-top:auto` kept, `padding-top: .75rem` gives the spacing | 1366 kk/ru: cards in a row share a top and links share a top; every link sits 21 px above its card bottom. 375: same 21 px. |
| Q-05 | `style.css` | red border was replaced on hover/focus → `.field [aria-invalid="true"]:hover` and `:focus-visible` keep `var(--danger)` | After an empty submit: e-mail field focused by Tab has `:focus-visible`, red border and the blue focus ring; message field under a real mouse hover is red. Zoom screenshot confirms. |
| Q-06 | `style.css`, `index.html`, `js/i18n.js` | key column had a fixed min-width, so values misaligned → `.contact-list` is a grid `max-content minmax(0,1fr)`, each row uses `subgrid`, `min-width` removed. kk `contact.text`: "e-mail" → "электрондық пошта". | kk: all three values start at one x (316 px at 1366, 176 px at 375). ru: 241 / 102 px. 375 kk fits with no overflow. |
| Q-07 | `i18n.js`, `index.html`, `style.css` | U+2011 non-breaking hyphen in "Backend‑инженер" / "backend‑инженер" (ru/kk `intro.role`, `act.versola.title`, `proj.versola.desc`; ru `plans.long.text`) and in "пул‑реквестов" (ru `act.stat.prs`, `act.versola.text`, `act.security.text`). Terminal line: `<span class="nowrap">2024–2028 (exp.)</span>` plus a `.nowrap` rule. | Measured with DOM ranges at 1366 and 375, kk and ru: each word stays on one line and the terminal span is one line with no overflow. At 375 the whole span moves to the next line. The U+2011 glyph renders as a normal hyphen. |
| Q-08 (part) | `i18n.js`, `index.html` | `subj.note` in en/ru/kk now says the one-line description under each course is a short summary of its topic. CSCI2208 tag kept. | Text read on the page in all three languages. |
| Q-09 | `i18n.js`, `index.html` | kk hobbies now "Спорт залы және күш жаттығулары, …". ru `act.versola.text` now "…стажёром и стал одним из основных контрибьюторов открытого self-hosted сервера…". ru nav and section label now "Конфиденциальность". en: organizations, centers, defenses, modeling. | Text read on the page. Grep finds no British spellings left in `src/` except the course name "Power BI: business analysis and data visualisation", kept as in the facts file. ru nav at 1366 fits on one row. |
| Q-11 | `i18n.js`, `index.html` | Section titles: "Projects I work on" / "Проекты, над которыми я работаю" / "Мен жұмыс істейтін жобалар" | Text read on the page in all three languages. |
| Q-12 | `style.css`, `index.html` | Left column (196 px tall) sat beside a 564 px form with empty space below → it gets class `contact-info` and, from 896 px up only, `position: sticky` below the header | At 1366, after scrolling into the form the left column stays in view and ends level with the form (screenshot). At 375 it is `static` and stacked as before. |
| NEW Lovers Gym | `index.html`, `i18n.js`, `style.css` | "Private repository" badge → "View on GitHub ↗" link to https://github.com/BKJN1/lovers-gym. `proj.private` removed from en/ru/kk and the `.badge-private` CSS removed. | Link has `target="_blank"`, `rel="noopener noreferrer"`, and `aria-describedby` pointing to the "Lovers Gym" heading. 4 project links, 0 badges left. |
| Q-02 (corrected) | `src/js/main.js`, `i18n.js` | Too-long mailto now copies the full message to the clipboard and opens a short mailto. New keys `form.copied` and `form.pasteBody` in en/ru/kk. `form.err.tooLong` is kept because it is still the fallback. | Tested by re-running main.js on a clone of the form with a stubbed `writeText` and a captured `location.href` (no mail client opened). Results below. |

Q-02 results, in ru:
- **Short message:** the normal mailto (442 characters) and the `form.ok` status.
- **419-character message** (the full mailto would be 2526 characters): the clipboard got the full body including the name/e-mail signature, the mailto is 559 characters with the short paste body, and the status is `form.copied`. That status re-translates when switching to kk and en.
- **`writeText` fails, or no clipboard API:** no navigation, the `form.err.tooLong` error, and focus moves to the message field.

Other checks:
- **Horizontal scroll at 375:** none in kk, ru, en or on the 404 page.
- **Console:** no errors from the site. The only one is a 404 from a `/does-not-exist` request I made on purpose.
- **Clean-up:** viewport reset to desktop and my test storage key removed. The language choice in the pane's localStorage is now `en`.

Two things I added beyond the brief:
- In ru `proj.versola.desc`, "core-контрибьютор" became "один из основных контрибьюторов", so it matches the Q-09 wording.
- The `<title>` and meta description keys in ru/kk still use a normal hyphen, since they are not shown in page text.

Full check output:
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
PASS index.html: target=_blank links have rel="noopener noreferrer" (6 links)
PASS index.html: exactly one <h1>
PASS index.html: button data-testid="menu"
PASS index.html: 8 data-section blocks
PASS src: no "http://" (except SVG xmlns)
PASS i18n.js: loads in vm and exposes kk, ru, en dictionaries
PASS i18n.js: kk, ru, en have identical key sets (kk=118, ru=118, en=118)
PASS i18n.js: no empty translations
PASS i18n: every data-i18n / data-i18n-attr key exists in kk, ru, en (110 keys used)
PASS i18n.js: Kazakh dictionary uses Kazakh-specific letters (қүіәҚғңұөӘҰ)
PASS i18n.js: no kk value > 12 chars identical to ru (0 kk without Cyrillic)
PASS privacy: no phone-number-like pattern (+7/8 + 10 digits)
PASS privacy: no "GPA"
PASS privacy: no "IELTS"
PASS size: total src 92.0 KB < 200 KB (8 files)

ALL CHECKS PASSED
```

Files changed: `src/index.html`, `src/css/style.css`, `src/js/i18n.js`, `src/js/main.js`, `.github/workflows/pages.yml`. `src/404.html` is unchanged.

## Output used

All changes kept, commit `3a21748`.

## Problems found

- The agent could not test the CI rewrite of `404.html` on the real mirror; I did it after the
  push: https://bkjn1.github.io/tsis01-24B031649/nope now returns our 404 page with every
  link and asset under `/tsis01-24B031649/`.
- The clipboard path was tested with a stub, not with a real mail app.

## Changes made

None on top of the agent's changes.

## Verification sources

- `docs/evidence/check-run-5.txt` – my re-run: ALL CHECKS PASSED, exit 0.
- Mirror 404 page fetched after deployment (links listed above).
