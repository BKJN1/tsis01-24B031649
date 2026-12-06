# AI workflow and agentic review

## Context given to the agent

The review agent (Claude Code sub-agent, model Claude Opus 5.5, read-only) received, instead
of a vague "review my site" prompt:

- the requirements and acceptance criteria (`docs/requirements.csv`, `docs/01_requirements.md`);
- the allowed-facts file and privacy rules (`docs/evidence/context-facts.md`,
  `docs/02_content_privacy.md`);
- the design and conventions (`docs/03_design.md`, `AGENTS.md`);
- a repository map of every file to read and the automated check command;
- the course's automated-grading rules (markers, HTTPS, 375 px, privacy);
- five review axes: requirements, security, accessibility (WCAG 2.2 AA), maintainability,
  truthfulness / translation consistency; a required output format with severity, evidence
  and a concrete fix.

Exact prompt and complete response: `ai/exchange-06.md`. The accepted fixes were implemented
by a second agent run with my decisions written into the prompt (`ai/exchange-07.md`) and
committed as `d3dc7c3`.

## AI workflow overview

| # | Stage | What the AI did | Record |
| --- | --- | --- | --- |
| 01 | planning | audience, risks, FR/NFR, user stories, backlog | `ai/exchange-01.md` |
| 02 | implementation | first full version of `src/` from the initial prompt | `ai/exchange-02.md`, `docs/evidence/initial-prompt.md`, `docs/evidence/first-output/` |
| 03 | testing | wrote `tools/check-site.mjs`, ran UI acceptance tests | `ai/exchange-03.md` |
| 04 | debugging | root causes and fixes for D-01…D-05 | `ai/exchange-04.md` |
| 05 | refactoring | timer-free reveal, dead code removed | `ai/exchange-05.md` |
| 06 | review | 13 findings R-01…R-13 | `ai/exchange-06.md` |
| 07 | review follow-up | implemented my decisions on R-01…R-13 | `ai/exchange-07.md` |
| 08 | debugging (QA round) | implemented my decisions on Q-01…Q-12 | `ai/exchange-08.md` |

## Review findings

How each important finding was verified: I opened the cited lines myself; behaviour findings
(focus order, accessible names, mailto length) were re-checked with Claude Code driving the
desktop browser pane, and contrast values were recalculated by the agent and checked against
the CSS values.

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| R-01 | Form submits as GET (data in the URL) if JavaScript fails; hide it without JS and use `method="post"` | accepted | Contradicted our own privacy text "nothing is sent to a server" | `d3dc7c3`, `src/index.html` (form `hidden` + `method="post"`), `src/js/main.js` `initForm()`, `src/css/style.css` `[hidden]`; T-17 |
| R-02 | Mailto URL can grow to 11 000+ characters for Cyrillic text; lower `maxlength` to ~300 | corrected | The risk is real, but `maxlength` 300 would make the form useless. Instead the encoded URL length is checked (limit 1800) and a translated message asks to shorten or write directly | `d3dc7c3`, `src/js/main.js` `MAX_MAILTO`, key `form.err.tooLong`; T-18 |
| R-03 | Mobile menu panel is before the button in the DOM, so Tab after opening goes into `main` | accepted | Confirmed focus order skip → links → KK RU EN → Menu → main at 375 px | `d3dc7c3`, `src/js/main.js` (focus first link on open, close on focusout); T-07 |
| R-04 | Form and switch borders ~1.6:1 / 1.9:1, below WCAG 1.4.11 (3:1) | accepted | Recalculated: below 3:1 | `d3dc7c3`, `src/css/style.css` `--control-border` (3.11:1 light, 3.97:1 dark) |
| R-05 | GitHub Pages mirror breaks root paths in `404.html` and sends no CSP headers; drop it or add `<base>` / meta CSP | rejected | InfinityFree is the graded host and serves from the domain root; the mirror is only an extra HTTPS copy for early testing. A `<base>` per host would need a build step. The limitation is documented instead | `docs/06_deployment.md` (hosting limitations) |
| R-06 | Add HSTS; set unused CSP sources to `'none'` | corrected | Tightened CSP accepted; HSTS rejected because SSL on a shared free subdomain is outside my control and HSTS could lock visitors out if the certificate lapses | `d3dc7c3`, `src/.htaccess` |
| R-07 | English terminal text has no `lang="en"` on kk/ru pages | accepted | Screen readers would read English with Russian/Kazakh rules | `d3dc7c3`, `src/index.html` `<pre … lang="en">` |
| R-08 | "(opens in a new tab)" glued to the link text; three identical "View on GitHub" link names | accepted | Confirmed `github.com/BKJN1(откроется…)` | `d3dc7c3`; re-checked in the browser: link text "github.com/BKJN1 (откроется в новой вкладке)"; project links have `aria-describedby` to the card title |
| R-09 | `<html lang>` is set before the text is translated; hide the page until translated | rejected | The gap lasts until DOMContentLoaded only (a few ms on a 90 KB page); hiding `main` would risk an empty page if JS fails, which is worse | — |
| R-10 | Error summary stays after all fields are fixed | accepted | Confusing for screen-reader users | `d3dc7c3`, `src/js/main.js` `validateField()`; T-15 |
| R-11 | "Fastest way to reach me" and terminal "2024–2028" without "(expected)" are not in the facts file | accepted | Truthfulness rule: only facts from `context-facts.md` | `d3dc7c3`, `contact.text` in kk/ru/en, terminal "2024–2028 (exp.)" |
| R-12 | Translation fixes: kk "Құпиялылық", vulnerability / hackathon labels, "Versola-да backend-инженер"; ru "Деятельность", "пул-реквестов", "Заявление о конфиденциальности", plans wording | accepted | Checked each line against the English text; the new wording is more natural and consistent | `d3dc7c3`, `src/js/i18n.js`; T-02, T-03 |
| R-13 | E-mail hard-coded in 3 places; compare headers in the checker; stronger Kazakh check | corrected | E-mail constant rejected (one address, changing it is a 3-line search-and-replace; a template placeholder adds code for no visitor benefit). Header comparison rejected (the refactoring pass already confirmed both headers match). The stronger Kazakh check was accepted and added | `d3dc7c3`, `tools/check-site.mjs` (kk-vs-ru check) |

Summary of round 1: 8 accepted (R-01, R-03, R-04, R-07, R-08, R-10, R-11, R-12), 3 corrected (R-02, R-06,
R-13), 2 rejected (R-05, R-09). R-05 was later fixed differently after the QA round confirmed the
broken mirror 404 page (Q-01).

## Second review round: fresh QA of the deployed mirror

A separate agent with no access to the earlier conversation tested
https://bkjn1.github.io/tsis01-24B031649/ at 1366, 768 and 375 px in kk, ru and en, in dark and
light themes. Its findings Q-01…Q-12 and my decisions (implemented in `ai/exchange-08.md`,
commit `3a21748`):

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| Q-01 | 404 page broken on the mirror (root paths) | accepted | Real broken links and missing files on a platform we publish | `3a21748`, `.github/workflows/pages.yml` rewrites paths in the CI copy only; T-19 |
| Q-02 | Mailto limit rejects Kazakh/Russian messages over ~260 characters | corrected | Raising the limit would bring back R-02; instead long messages are copied to the clipboard and a short mailto opens | `3a21748`, `src/js/main.js`, keys `form.copied`, `form.pasteBody`; T-23 |
| Q-03 | Remove the host-cookie sentence (mirror sets no cookie) | rejected | The sentence is about InfinityFree, the main host; checked there during deployment | `docs/06_deployment.md` |
| Q-04 | Project links not aligned to card bottoms | accepted | A CSS rule overrode `margin-top:auto` | `3a21748`, `src/css/style.css`; T-24 |
| Q-05 | Red invalid border lost on hover/focus | accepted | Error state must stay visible | `3a21748`, `src/css/style.css`; T-24 |
| Q-06 | Contact values misaligned in Kazakh; "e-mail" vs "электрондық пошта" | accepted | Layout and terminology | `3a21748`, grid in `style.css`, kk `contact.text`; T-24 |
| Q-07 | "Backend-инженер", "пул-реквестов", "2024–2028 (exp.)" break at the hyphen | accepted | Reading quality | `3a21748`, U+2011 in `i18n.js`, `.nowrap`; T-24 |
| Q-08 | Only one course has a code tag; descriptions not in the facts file | corrected | Kept the real code CSCI2208; the note now says the lines are short topic summaries | `3a21748`, `subj.note` |
| Q-09 | Wording: kk hobbies repetition, ru anglicisms, ru "Приватность" vs heading, mixed UK/US spelling; kk hackathon label | corrected | All accepted except the hackathon label (the first reviewer had asked for the opposite wording) | `3a21748`, `src/js/i18n.js` |
| Q-10 | Stats band repeats the cards below | rejected | Design choice: the band gives recruiters the numbers at a glance; the cards give the context | — |
| Q-11 | "Things I build" overclaims for Versola | accepted | I contribute to Versola, I did not build it alone | `3a21748`, `proj.title` |
| Q-12 | Empty space under the contact links on desktop | accepted | Visual balance | `3a21748`, `.contact-info` sticky ≥ 896 px |

Second-round summary: 8 accepted, 2 corrected, 2 rejected.

## Earlier AI suggestions that I corrected or rejected

- Exchange 01 proposed "no contact form" – corrected: a mailto form, because the brief tests
  forms and validation messages.
- Exchange 04 changed my suggested 1.5 s timeout to 1.0 s with a measurement – accepted, and the
  timer was later removed entirely in exchange 05.
