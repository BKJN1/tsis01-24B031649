# Testing, security and quality

All executed tests with expected and actual results are in `docs/tests.csv` (30 tests,
every AC-01…AC-15 covered at least once). This document explains how they were run and what
was found.

## Requirements traceability

| AC | User story → requirement | Test(s) | Result |
| --- | --- | --- | --- |
| AC-01 | US-01 → FR-03 | T-01 | PASS |
| AC-02 | US-01 → FR-03 | T-02, T-03 | PASS |
| AC-03 | US-02 → FR-04 | T-04 | PASS |
| AC-04 | US-02 → FR-04 | T-05 | PASS |
| AC-05 | US-03 → FR-02, NFR-01 | T-06, T-26 | PASS |
| AC-06 | US-03 → FR-02, FR-12 | T-07 | PASS (after fix R-03) |
| AC-07 | US-04 → FR-01 | T-08 | PASS |
| AC-08 | US-04 → FR-05 | T-09 | PASS |
| AC-09 | US-05 → FR-08 | T-10 | PASS |
| AC-10 | US-05 → FR-08 | T-11 | PASS (after Lovers Gym link fix) |
| AC-11 | US-06 → FR-06 | T-12 | PASS |
| AC-12 | US-07 → FR-10 | T-13 | PASS |
| AC-13 | US-07 → FR-11 | T-14 | PASS (after fix D-05) |
| AC-14 | US-08 → FR-02, NFR-03, NFR-08 | T-16 | PASS (after fixes D-01, D-02) |
| AC-15 | US-07 → FR-10 | T-15, T-23 | PASS (after fixes R-10, Q-02) |
| — | NFR-05 security | T-17, T-20, T-28 | PASS |
| — | error handling | T-18, T-19, T-27 | PASS |
| — | NFR-08 compatibility | T-21 | PASS (Chromium-based browsers only) |
| — | NFR-03 accessibility | T-22 | PASS (after fixes R-03, R-04, R-08) |
| — | visual quality | T-24 | PASS (after fixes Q-04 … Q-07) |
| — | deployed InfinityFree site | T-25 – T-28 | PASS |
| — | manual test with another person | T-29, T-30 | PASS (after terminal fix) |

## Automated checks

`tools/check-site.mjs` (Node.js, no packages) runs 28 checks: meta charset / viewport / title /
`<html lang>` on every page, the three language buttons, the menu button, the 8
`data-section` blocks, one `h1`, non-empty `alt` on every image, `rel="noopener noreferrer"`
on new-tab links, no `http://` URLs, identical kk/ru/en dictionary keys, no empty translations,
every used key present, Kazakh-specific letters, no Kazakh value copied from Russian, no
phone-number pattern, no "GPA" / "IELTS", total size under 200 KB.

| Run | When | Result | Evidence |
| --- | --- | --- | --- |
| 1 | after the first AI version | 3 FAIL (empty logo alt ×2, "GPA" in privacy text) | `docs/evidence/check-run-1.txt` |
| 2 | after debugging | ALL CHECKS PASSED | `docs/evidence/check-run-2.txt` |
| 3 | after refactoring | ALL CHECKS PASSED | `docs/evidence/check-run-3.txt` |
| 4 | after review fixes (+1 new check) | ALL CHECKS PASSED | `docs/evidence/check-run-4.txt` |
| 5 | after the QA round | ALL CHECKS PASSED | `docs/evidence/check-run-5.txt` |

The same script runs in GitHub Actions on every push (`.github/workflows/pages.yml`); the
mirror is only published when it passes.

Browser checks were run in the Claude desktop browser pane (Chromium) against the local server
and the deployed HTTPS mirror, at 1366×850, 1280×800 and 375×812, reading the DOM with
JavaScript (language, title, `scrollWidth`, loaded resources, link attributes, form messages)
and taking screenshots (`docs/evidence/`).

## Manual user testing

Done on 2026-12-06 with one classmate on the deployed InfinityFree site (test T-29).

| Task for the tester | What to observe |
| --- | --- |
| Open the site on your phone and switch to your preferred language | Is the language switch easy to find? Is every text translated? |
| Find where I study and which school I finished | Time to find; any confusion |
| Open one project on GitHub | Does it open in a new tab? |
| Send me a test message with the form | Does the mail app open with the text? |
| Read the privacy statement | Is it understandable? |

| Item | Result |
| --- | --- |
| Tester | Bağdar (classmate; first name only, with permission) |
| Device / browser | iPhone, Safari |
| Date | 2026-12-06 (the tester wrote "06.11.2026" in the message; the test took place on 6 December – the site went live that day) |
| Tasks | All completed – "everything OK" |
| Problem found | The terminal card in the hero "looks like one solid block of text"; key places should be highlighted |
| Fix | Commands dimmed, key values (name, Versola, KBTU) yellow, skills green, blank lines between command blocks; contrast checked (T-30) |

At the same time I reviewed the content myself and found that two listed courses (AI
Fundamentals, UX/UI) are not my courses: they came from the list of Teams teams. Both were
removed from the site and the facts file (T-12).

## Defects and corrections

| ID | Found by | Defect | Fix | Commit |
| --- | --- | --- | --- | --- |
| D-01 | check script (T-16) | Header logo `<img>` had empty alt | Short translated alt, link keeps its own label | `f4776b0` |
| D-02 | check script (T-16) | Word "GPA" in the privacy text | Reworded to "grades and grade averages" in 3 languages | `f4776b0` |
| D-03 | my screenshot at 1366×850 | Scroll-reveal left sections invisible until scrolled (screenshots, print, non-scrolling checkers) | First a timeout (`64b4225`), then a timer-free animation that never hides content (`2159157`) | `64b4225`, `2159157` |
| D-04 | UI test (T-05) | A shared `?lang=` link overwrote a returning visitor's saved language | `?lang=` shown but only saved if nothing was saved before | `f4776b0` |
| D-05 | my review of the hosting | Privacy text claimed "no cookies" although the free host may set a security cookie | Wording: the site sets no cookies; the host may set a technical one | `f4776b0` |
| Q-01…Q-12 | fresh QA of the deployed mirror | Broken mirror 404 page, long Cyrillic messages refused, alignment, error border, line breaks, wording, Lovers Gym shown as private although public | See `docs/05_ai_review.md` (second round) | `3a21748` |
| U-01 | manual user test (T-29) | Terminal card read as a solid block of text | Highlighted key values, dimmed commands, spacing | see commit "User test fixes" |
| U-02 | my own content review | Two courses listed that I do not take | Removed AI Fundamentals and UX/UI | see commit "User test fixes" |
| R-01…R-12 | agentic review | Form without JS, menu focus order, border contrast, mailto length, CSP, language of parts, link names, status message, unsupported claims, translation wording | See `docs/05_ai_review.md` | `d3dc7c3` |

## HTTPS, input validation, secrets, authentication, failure handling, backup

| Area | Status | How it was checked |
| --- | --- | --- |
| HTTPS | All public URLs are HTTPS; `.htaccess` redirects http → https on InfinityFree; GitHub Pages enforces HTTPS (http returned 301) | T-20; `src/.htaccess`; `docs/06_deployment.md` |
| Mixed content | No `http://` URL in `src/` except the SVG namespace identifier, which the browser does not download; 0 http requests on the deployed page | check script; T-20 |
| Content-Security-Policy | `default-src 'self'`, no inline scripts or styles, `object-src 'none'`, `frame-ancestors 'none'`, unused sources `'none'` | `src/.htaccess`; no inline code (check by review) |
| Other headers | `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` | `src/.htaccess` (effective only on Apache/InfinityFree) |
| Input validation | Name required, e-mail pattern, message 10–2000 characters, encoded mailto ≤ 1800 characters; all values passed through `encodeURIComponent`, so no e-mail header injection | T-15, T-18; review R-02 |
| Data handling | No server-side processing; the form only opens the visitor's mail app; only `localStorage["lang"]` is stored | code review; privacy text |
| Secrets | None needed; repository history searched for passwords/tokens before tagging; hosting credentials never written to any file or prompt | `git log -p` search; `02_content_privacy.md` |
| Authentication | Not used (optional in the brief) – no login page, so no cosmetic login | — |
| Graceful failure | English text in HTML if JS fails; form hidden without JS (mailto link stays); translated 404 page; `try/catch` around `localStorage` | T-17, T-19 |
| Backup | Full source in the public GitHub repository (remote copy) plus the local clone; the release is tagged `v1.0`; `src/` can be re-uploaded at any time | `docs/06_deployment.md` |
