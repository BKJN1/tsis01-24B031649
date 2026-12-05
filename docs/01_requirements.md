# Requirements baseline

Written before any code was generated. First drafted with an AI agent (`ai/exchange-01.md`),
then edited by me. The list with stable IDs is `docs/requirements.csv`
(12 FR, 8 NFR, 8 US, 15 AC, iterations 1 and 2).

## Target audience

| # | Group | What they need |
| --- | --- | --- |
| A1 | Teacher / grader of TSIS #01 | Check every required section, all three languages, the `data-testid` / `data-section` markers, HTTPS and the 375 px layout. |
| A2 | Recruiters and tech leads (internships, backend roles) | Understand the profile in about 30 seconds: KBTU Information Systems, backend work on Versola, versola-cli, hackathon win; then open GitHub or LinkedIn. |
| A3 | Classmates, hackathon teammates, open-source contributors | Find projects and the tech stack, contact me; Kazakh and Russian speakers may prefer their own language. |

## User goals

- Read a short, true introduction and understand who I am.
- Switch between Kazakh, Russian and English on any page, and keep that choice.
- See education, current courses, activities, projects and plans.
- Open the public repositories and contact me without exposing anyone's data.

## Scope

In scope: one-page personal website (intro, education, subjects, activities, projects, plans,
contact, privacy) plus a 404 page; full kk / ru / en texts; responsive layout; contact form
that opens the visitor's e-mail client; deployment to InfinityFree over HTTPS; public GitHub
repository with documentation and evidence.

## Constraints

- Static hosting on the InfinityFree free plan with a free subdomain; no purchases.
- No build step and no external libraries: plain HTML, CSS and JavaScript, so the files in
  `src/` are exactly what is uploaded to `htdocs`.
- Built by one student in one day before the deadline (6 December 2026, 23:59 UTC+5).
- Public repository: no secrets and no private data, including in commit history.

## Risks

| Risk | Mitigation |
| --- | --- |
| InfinityFree SSL or the subdomain is slow to activate | Create the account first; test locally meanwhile; record any delay in `06_deployment.md`. |
| Free host injects scripts or blocks non-browser clients | Check the live page source and console after upload; use a real browser for checks. |
| Mixed content (`http://` assets) | Only local assets and system fonts; the check script fails on `http://`. |
| Weak Kazakh / Russian translations | One dictionary with identical keys, checked by script; I review the texts myself. |
| JavaScript fails and the page is empty | English text is written in the HTML; JavaScript only replaces it. |
| Oversharing personal data | Content classification in `02_content_privacy.md`; the check script searches for phone numbers and grades. |
| Inflated or false claims | Only facts from my CV; numbers worded as "200+"; no claims I cannot link or explain. |

## Exclusions

- No phone number, home address, student ID on the site, GPA or grades, IELTS score,
  documents, certificates, private photos or photos of other people.
- No login, database, CMS, comments, analytics or cookies.
- No link to the private Lovers Gym repository.

## Backlog and iterations

| Priority | Item | Requirements | Iteration |
| --- | --- | --- | --- |
| 1 | HTML skeleton with landmarks and 8 `data-section` blocks, header with language buttons | FR-01, FR-02, AC-14 | 1 |
| 2 | English content for all sections | FR-05 – FR-09, FR-11 | 1 |
| 3 | i18n dictionary, `setLanguage()`, `<html lang>`, title and alt switching | FR-03, NFR-07 | 1 |
| 4 | Kazakh and Russian texts + missing-key check | FR-03, NFR-07 | 1 |
| 5 | Mobile-first CSS and mobile menu | FR-12, NFR-01, NFR-02 | 1 |
| 6 | Accessibility pass: focus, skip link, contrast, reduced motion | NFR-03 | 1 |
| 7 | Remember language, `?lang=` links | FR-04 | 2 |
| 8 | Contact form with translated validation (mailto) | FR-10, AC-15 | 2 |
| 9 | 404 page, `.htaccess` (HTTPS redirect, headers), CSP | FR-12, NFR-05 | 2 |
| 10 | Deployment to InfinityFree and checks on the live site | NFR-05, NFR-08 | 2 |

Iteration 1 (core content and languages) and iteration 2 (form, persistence, security,
deployment) are both visible in the commit history. What changed after each checkpoint is in
`08_checkpoints.md`.
