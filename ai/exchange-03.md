---
id: 3
date: 2026-12-06
tool: Claude Code (desktop app, Code tab) – general-purpose sub-agent with file tools and the browser pane
model: Claude Opus 5.5 (claude-opus-5-5)
stage: testing
---
## Prompt summary

Write an automated, dependency-free check script for the markers, i18n keys, privacy and size
rules; run it; then run the UI acceptance checks AC-01…AC-06 and AC-15 in a real browser and
report defects without fixing them.

## Exact prompt

```text
Stage: testing. Repository: C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649 (static personal website in src/, requirements in docs/requirements.csv, acceptance criteria AC-01…AC-15). Do not modify anything in src/ and do not run git.

Task:
1. Write tools/check-site.mjs – a Node.js (v24, no npm packages) script that checks the files in src/ statically and exits with code 1 on any failure. Checks: every HTML page has <meta charset="utf-8">, a viewport meta, a non-empty <title>, lang attribute on <html>, the three buttons data-testid="lang-kk|lang-ru|lang-en"; index.html has exactly one <h1>, a data-testid="menu" button and the 8 data-section values intro, education, subjects, activities, projects, plans, contact, privacy; every <img> has a non-empty alt; every target="_blank" link has rel containing noopener and noreferrer; no "http://" anywhere in src except the SVG namespace string xmlns="http://www.w3.org/2000/svg"; the kk, ru and en dictionaries in src/js/i18n.js have identical key sets and every data-i18n / data-i18n-attr key used in the HTML exists in all three (load i18n.js in a node:vm sandbox with a stub window/document instead of parsing with regex if that is more reliable); the Kazakh dictionary contains at least some Kazakh-specific letters (ә ғ қ ң ө ұ ү і); privacy: no phone-number-like pattern (+7 or 8 followed by 10 digits, with or without spaces/dashes), no "GPA", no "IELTS" in src; total size of src under 200 KB. Print one line per check: PASS/FAIL + name.
2. Run it with node and include the full output in your answer.
3. Separately, using the browser pane (Claude_Browser tools) on http://localhost:8811/ (a local server is already serving src/ there), manually execute these UI checks and report actual results: switch to KK, RU, EN and confirm <html lang> and document.title change (AC-01, AC-02); reload after choosing RU (AC-03); open index.html?lang=kk with localStorage cleared (AC-04); at 375×812 viewport check document.documentElement.scrollWidth <= clientWidth (AC-05) and that the menu button opens the nav with aria-expanded=true (AC-06); submit the contact form empty and with an invalid e-mail and record the validation messages in the current language (AC-15); open /does-not-exist and see whether 404 appears (python http.server will not use 404.html – say so if it does not). Reset the viewport to desktop afterwards.
4. Answer with: the script you wrote (full content), its output, a table of the UI checks (check, expected, actual, PASS/FAIL), and a list of defects you found with a suggested fix for each (do not fix them).
```

## Complete response

#### Result

I wrote `C:\Users\RBk\Desktop\BekeJan\IT_PROJECTS\tsis01-24B031649\tools\check-site.mjs` and ran it. It **exits with code 1: 3 of 27 checks fail.** Two fail on the missing alt text of the small decorative logo image, one on the word "GPA" in the privacy note. All of the browser checks passed except the unknown-URL 404 check, which can't pass on the python test server. Nothing in `src/` was changed and git was not run.

##### 1. Script: `tools/check-site.mjs` (full content)

```js
#!/usr/bin/env node
// tools/check-site.mjs — static checks for the site in src/ (Node.js 24, no npm packages).
// Usage: node tools/check-site.mjs        Exit code 1 if any check fails.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const TEXT_EXT = new Set(['.html', '.css', '.js', '.svg', '.json', '.txt', '.md', '.xml', '.webmanifest', '']);
const MAX_BYTES = 200 * 1024;
const SECTIONS = ['intro', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact', 'privacy'];
const LANGS = ['kk', 'ru', 'en'];

let failed = 0;
function report(ok, name, detail = '') {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${!ok && detail ? ' — ' + detail : ''}`);
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const files = walk(SRC);
const rel = (p) => relative(SRC, p).replaceAll('\\', '/');
const textFiles = files.filter((f) => TEXT_EXT.has(extname(f).toLowerCase()) || rel(f) === '.htaccess');
const text = new Map(textFiles.map((f) => [rel(f), readFileSync(f, 'utf8')]));
const htmlFiles = [...text.keys()].filter((f) => f.endsWith('.html'));

// Strip HTML comments so commented-out markup does not count.
const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);
function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
}

// ---------- Per-page checks ----------
for (const file of htmlFiles) {
  const html = stripComments(text.get(file));
  const metas = tags(html, 'meta');

  report(metas.some((t) => (attr(t, 'charset') || '').toLowerCase() === 'utf-8'), `${file}: <meta charset="utf-8">`);

  const vp = metas.find((t) => (attr(t, 'name') || '').toLowerCase() === 'viewport');
  report(!!vp && /width\s*=\s*device-width/i.test(attr(vp, 'content') || ''), `${file}: viewport meta`);

  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  report(!!title && title[1].trim().length > 0, `${file}: non-empty <title>`);

  const htmlTag = tags(html, 'html')[0];
  report(!!htmlTag && !!(attr(htmlTag, 'lang') || '').trim(), `${file}: lang attribute on <html>`);

  const buttonIds = new Set(tags(html, 'button').map((t) => attr(t, 'data-testid')).filter(Boolean));
  const missingLang = LANGS.map((l) => `lang-${l}`).filter((id) => !buttonIds.has(id));
  report(missingLang.length === 0, `${file}: buttons lang-kk, lang-ru, lang-en`, `missing ${missingLang.join(', ')}`);

  const imgs = tags(html, 'img');
  // Non-empty alt is required for every <img> (stricter than WCAG, which allows alt="" for decorative images).
  const emptyAlt = imgs.filter((t) => !(attr(t, 'alt') || '').trim());
  report(emptyAlt.length === 0, `${file}: every <img> has a non-empty alt (${imgs.length} img)`,
    `${emptyAlt.length} img without non-empty alt: ${emptyAlt.map((t) => attr(t, 'src')).join(', ')}`);

  const blank = tags(html, 'a').concat(tags(html, 'form')).filter((t) => (attr(t, 'target') || '').toLowerCase() === '_blank');
  const unsafe = blank.filter((t) => {
    const r = (attr(t, 'rel') || '').toLowerCase().split(/\s+/);
    return !(r.includes('noopener') && r.includes('noreferrer'));
  });
  report(unsafe.length === 0, `${file}: target=_blank links have rel="noopener noreferrer" (${blank.length} links)`,
    unsafe.map((t) => attr(t, 'href')).join(', '));

  if (file === 'index.html') {
    const h1 = tags(html, 'h1').length;
    report(h1 === 1, `${file}: exactly one <h1>`, `found ${h1}`);
    report(buttonIds.has('menu'), `${file}: button data-testid="menu"`);
    const found = new Set(tags(html, '[a-z][a-z0-9-]*').map((t) => attr(t, 'data-section')).filter(Boolean));
    const missing = SECTIONS.filter((s) => !found.has(s));
    report(missing.length === 0, `${file}: 8 data-section blocks`, `missing ${missing.join(', ')}`);
  }
}

// ---------- No http:// ----------
{
  const hits = [];
  for (const [file, content] of text) {
    const cleaned = content.replaceAll('xmlns="http://www.w3.org/2000/svg"', '');
    cleaned.split('\n').forEach((line, i) => { if (/http:\/\//i.test(line)) hits.push(`${file}:${i + 1}`); });
  }
  report(hits.length === 0, 'src: no "http://" (except SVG xmlns)', hits.join(', '));
}

// ---------- i18n dictionaries ----------
let I18N = null;
try {
  const noop = () => {};
  const classList = { add: noop, remove: noop, toggle: noop, contains: () => false };
  const documentStub = {
    readyState: 'loading',
    documentElement: { classList, setAttribute: noop, getAttribute: () => null, lang: '' },
    addEventListener: noop, removeEventListener: noop, dispatchEvent: noop,
    querySelector: () => null, querySelectorAll: () => [], getElementById: () => null,
    title: ''
  };
  const sandbox = {
    document: documentStub,
    navigator: { languages: ['en'], language: 'en' },
    location: { search: '', href: 'https://example.test/' },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    URLSearchParams, console,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } },
    addEventListener: noop
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(text.get('js/i18n.js'), sandbox, { filename: 'src/js/i18n.js', timeout: 2000 });
  I18N = sandbox.I18N || sandbox.window.I18N || null;
  report(!!I18N && LANGS.every((l) => I18N[l] && typeof I18N[l] === 'object'), 'i18n.js: loads in vm and exposes kk, ru, en dictionaries');
} catch (e) {
  report(false, 'i18n.js: loads in vm and exposes kk, ru, en dictionaries', e.message);
}

if (I18N) {
  const keys = Object.fromEntries(LANGS.map((l) => [l, new Set(Object.keys(I18N[l] || {}))]));
  const all = new Set(LANGS.flatMap((l) => [...keys[l]]));
  const diffs = [];
  for (const l of LANGS) {
    const miss = [...all].filter((k) => !keys[l].has(k));
    if (miss.length) diffs.push(`${l} missing: ${miss.join(', ')}`);
  }
  report(diffs.length === 0, `i18n.js: kk, ru, en have identical key sets (${LANGS.map((l) => `${l}=${keys[l].size}`).join(', ')})`, diffs.join(' | '));

  const empty = [];
  for (const l of LANGS) for (const [k, v] of Object.entries(I18N[l] || {})) if (typeof v !== 'string' || !v.trim()) empty.push(`${l}:${k}`);
  report(empty.length === 0, 'i18n.js: no empty translations', empty.join(', '));

  const used = new Map();
  for (const file of htmlFiles) {
    const html = stripComments(text.get(file));
    for (const t of tags(html, '[a-z][a-z0-9-]*')) {
      const k = attr(t, 'data-i18n');
      if (k) used.set(k.trim(), file);
      const a = attr(t, 'data-i18n-attr');
      if (a) for (const pair of a.split(';')) {
        const [, key] = pair.split(':');
        if (key && key.trim()) used.set(key.trim(), file);
      }
    }
  }
  // Keys referenced from main.js via tr('...')
  for (const m of (text.get('js/main.js') || '').matchAll(/\btr\(\s*'([^']+)'\s*\)/g)) used.set(m[1], 'js/main.js');
  const missingUsed = [];
  for (const [k, file] of used) for (const l of LANGS) if (!keys[l].has(k)) missingUsed.push(`${l}:${k} (${file})`);
  report(missingUsed.length === 0, `i18n: every data-i18n / data-i18n-attr key exists in kk, ru, en (${used.size} keys used)`, missingUsed.join(', '));

  const kkText = Object.values(I18N.kk || {}).join(' ');
  const kkLetters = [...new Set(kkText.match(/[әғқңөұүіҺһӘҒҚҢӨҰҮІ]/g) || [])];
  report(kkLetters.length >= 3, `i18n.js: Kazakh dictionary uses Kazakh-specific letters (${kkLetters.join('') || 'none'})`);
}

// ---------- Privacy ----------
{
  const phoneRe = /(?:\+7|(?<![\d])8)[\s-]*\(?\d{3}\)?[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}(?!\d)/g;
  const phone = [], gpa = [], ielts = [];
  for (const [file, content] of text) {
    content.split('\n').forEach((line, i) => {
      if (phoneRe.test(line)) phone.push(`${file}:${i + 1}`);
      phoneRe.lastIndex = 0;
      if (/GPA/i.test(line)) gpa.push(`${file}:${i + 1}`);
      if (/IELTS/i.test(line)) ielts.push(`${file}:${i + 1}`);
    });
  }
  report(phone.length === 0, 'privacy: no phone-number-like pattern (+7/8 + 10 digits)', phone.join(', '));
  report(gpa.length === 0, 'privacy: no "GPA"', gpa.join(', '));
  report(ielts.length === 0, 'privacy: no "IELTS"', ielts.join(', '));
}

// ---------- Size ----------
{
  const total = files.reduce((sum, f) => sum + statSync(f).size, 0);
  report(total < MAX_BYTES, `size: total src ${(total / 1024).toFixed(1)} KB < 200 KB (${files.length} files)`);
}

console.log(`\n${failed === 0 ? 'ALL CHECKS PASSED' : failed + ' CHECK(S) FAILED'}`);
process.exit(failed === 0 ? 0 : 1);
```

How it works:
- **HTML checks:** tags are matched with regex after HTML comments are removed.
- **i18n.js:** it runs in a `node:vm` sandbox with a stub `window`/`document`. `readyState` is set to `'loading'`, so the DOM-dependent `init()` never runs and the script only reads `window.I18N`.
- **Keys used:** besides every `data-i18n` / `data-i18n-attr` key, it also checks the keys `main.js` uses through `tr('...')`.
- **Extra check:** it also fails on empty translations.
- **Phone pattern:** I tested it against `+7 701 123 45 67`, `87011234567`, `8-701-123-45-67` and `+77011234567` (all caught), and against `2024 – 2028` and `128 128` (not caught).

##### 2. Output (`node tools/check-site.mjs`, Node v24.13.1, exit code 1)

```
PASS 404.html: <meta charset="utf-8">
PASS 404.html: viewport meta
PASS 404.html: non-empty <title>
PASS 404.html: lang attribute on <html>
PASS 404.html: buttons lang-kk, lang-ru, lang-en
FAIL 404.html: every <img> has a non-empty alt (1 img) — 1 img without non-empty alt: /img/avatar.svg
PASS 404.html: target=_blank links have rel="noopener noreferrer" (0 links)
PASS index.html: <meta charset="utf-8">
PASS index.html: viewport meta
PASS index.html: non-empty <title>
PASS index.html: lang attribute on <html>
PASS index.html: buttons lang-kk, lang-ru, lang-en
FAIL index.html: every <img> has a non-empty alt (2 img) — 1 img without non-empty alt: img/avatar.svg
PASS index.html: target=_blank links have rel="noopener noreferrer" (5 links)
PASS index.html: exactly one <h1>
PASS index.html: button data-testid="menu"
PASS index.html: 8 data-section blocks
PASS src: no "http://" (except SVG xmlns)
PASS i18n.js: loads in vm and exposes kk, ru, en dictionaries
PASS i18n.js: kk, ru, en have identical key sets (kk=115, ru=115, en=115)
PASS i18n.js: no empty translations
PASS i18n: every data-i18n / data-i18n-attr key exists in kk, ru, en (109 keys used)
PASS i18n.js: Kazakh dictionary uses Kazakh-specific letters (қүіәҚғңұөҰӘ)
PASS privacy: no phone-number-like pattern (+7/8 + 10 digits)
FAIL privacy: no "GPA" — index.html:316, js/i18n.js:135, js/i18n.js:266, js/i18n.js:397
PASS privacy: no "IELTS"
PASS size: total src 85.6 KB < 200 KB (9 files)

3 CHECK(S) FAILED
```

##### 3. UI checks (browser pane, http://localhost:8811/)

| Check | Expected | Actual | Result |
|---|---|---|---|
| AC-01: click KK (real click, starting from EN, localStorage cleared) | `<html lang>`=kk, title, text and alt in Kazakh | lang=kk; title "Bekezhan Argin — ақпараттық жүйелер студенті және backend-инженер"; education heading "Қайда оқимын"; alt and meta description in Kazakh; aria-pressed kk=true; localStorage lang=kk; URL becomes `?lang=kk` | PASS |
| AC-02: click RU | lang=ru; title, meta description and alt in Russian | lang=ru; title "…студент по информационным системам и backend-инженер"; description "Личный сайт Bekezhan Argin…"; alt "Монограмма BA — аватар Bekezhan Argin"; aria-pressed ru=true | PASS |
| Switch to EN | lang=en, English title | lang=en; title "Bekezhan Argin — Information Systems student and backend engineer"; alt and description in English | PASS |
| AC-03: choose RU, then reload | Opens in Russian | `location.reload()` gives lang=ru and a Russian title. Opening bare `/` (no `?lang`) also gives lang=ru from localStorage (URL rewritten to `?lang=ru`) | PASS |
| AC-04: clear localStorage, open `/index.html?lang=kk` | Kazakh | lang=kk, Kazakh title and heading, aria-pressed kk=true (and the choice was saved to localStorage) | PASS |
| AC-05: 375×812, scrollWidth <= clientWidth | No horizontal scroll | 375/375 in kk, ru and en; no element extends past the right edge | PASS |
| AC-06: 375×812, tap menu | aria-expanded=true, links visible, lang buttons still usable | aria-expanded="true", nav has `is-open` and display:block, 7/7 links visible, all 3 lang buttons visible and not covered; icon changes to X; a second tap sets aria-expanded back to "false" | PASS |
| AC-15: empty submit (KK) | Messages in Kazakh, nothing sent | name "Атыңызды енгізіңіз."; e-mail "Электрондық пошта мекенжайыңызды енгізіңіз."; message "Кемінде 10 таңбадан тұратын хабарлама жазыңыз."; status "Белгіленген өрістерді түзетіңіз."; all 3 fields aria-invalid; focus on name; URL unchanged | PASS |
| AC-15: messages after switching to RU | Re-translated | "Введите ваше имя." / "Введите адрес электронной почты." / "Напишите сообщение длиной не меньше 10 символов." / "Исправьте отмеченные поля." | PASS |
| AC-15: invalid e-mail `not-an-email@` (RU, name and message valid) | Message in Russian, nothing sent | e-mail error "Введите корректный адрес электронной почты, например name@example.com."; only cf-email is aria-invalid and focused; status "Исправьте отмеченные поля."; no mailto navigation. After switching to EN: "Please enter a valid e-mail address, for example name@example.com." | PASS |
| `/does-not-exist` | Translated 404 page | HTTP 404 with python http.server's own "Error response / Error code: 404 / File not found" page. **python http.server does not use 404.html.** The `ErrorDocument 404 /404.html` rule in `src/.htaccess` only works on Apache, which I could not test. Opening `/404.html?lang=kk` directly shows a correct Kazakh page (title "Бет табылмады — Bekezhan Argin", h1 "Мұндай бет жоқ") | NOT VERIFIABLE locally (the 404.html page itself works) |

I reset the viewport to the desktop preset afterwards. The tab is left on `http://localhost:8811/?lang=kk`, and localStorage `lang` is now kk.

##### 4. Defects and suggested fixes (none fixed)

1. **Logo image has empty alt** (check fails in `index.html` line 20 and in `404.html`). `<img class="brand-mark" src="…avatar.svg" alt="">` sits inside the home link, next to the visible name.
   - Empty alt is correct for a decorative image under WCAG, and the link already has an aria-label. But it breaks the project's own rule in AC-14 / NFR-03: "alt on every img".
   - Fix: either give it a translated alt (e.g. `alt="BA" data-i18n-attr="alt:a11y.logoAlt"` and add the key to all 3 dictionaries), or replace the `<img>` with CSS or inline SVG marked `aria-hidden="true"`. Or change the rule in AC-14 and the check to allow `alt=""` on images marked decorative.
2. **"GPA" appears in src** (check fails in `index.html:316` and `i18n.js` lines 135, 266, 397). This is the privacy note listing what is deliberately left out ("grades and GPA"), so no real grade is leaked. It still fails the required "no GPA" check.
   - Fix: reword `privacy.p4` in all 3 languages and in the HTML fallback, e.g. "grades and grade averages" / "оценки и средний балл" / "бағалар мен орташа балл". Or make the check more precise if mentioning the word is acceptable.
3. **No translated 404 page on the local test server** (environment limit, not a code bug). python http.server ignores `.htaccess`, so FR-12's 404 part can only be checked on the Apache host.
   - Fix: test `/does-not-exist` on the deployed InfinityFree site, or serve locally with a server that supports a custom 404 page. Also note that `404.html` uses absolute paths (`/css/style.css`, `/js/i18n.js`), so it only works when the site is at the domain root.
4. **Minor: a `?lang=` link replaces a returning visitor's saved language** (`i18n.js`, where `detectLanguage` checks the query before localStorage and `init` saves it). Opening a shared `?lang=kk` link permanently overwrites a stored `ru`. FR-04 says `?lang=` is for the first visit.
   - Fix: on init, only save the `?lang=` value when nothing is stored yet, or apply it without saving (`persist:false`).

## Output used

- `tools/check-site.mjs` kept as the project's automated check (run before every commit).
- The UI results became tests T-01…T-10 in `docs/tests.csv`.
- Defects 1, 2 and 4 became D-01, D-02 and D-04 in `docs/04_testing.md`; defect 3 is checked on
  the deployed site.

## Problems found

- The check script is stricter than WCAG on `alt=""` for decorative images. I kept the strict
  rule because the course brief says "Every image has alt text".
- The "GPA" failure is a false positive for privacy (it is the list of omitted data), but the
  word is not needed, so rewording is cheaper than weakening the check.
- I added two defects myself: scroll-reveal hides content from non-scrolling checkers (D-03),
  and the privacy text about cookies (D-05).

## Changes made

All five defects were passed to the debugging exchange (`ai/exchange-04.md`).

## Verification sources

- I re-ran `node tools/check-site.mjs` myself; output saved in `docs/evidence/check-run-1.txt`
  (same 3 failures).
- The UI checks were run in the Claude desktop browser pane against http://localhost:8811/.
