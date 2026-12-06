# Supervision checkpoints

Honest record. The project was built in one intensive session on 6 December 2026. The five
checkpoints below were run as review gates at the end of each stage; each gate lists what
was presented, the feedback received and what changed afterwards. No separate written
feedback from the teacher was received for this project before the deadline, so the
"feedback" column records the review that actually happened (my own review and the AI agent
reviews referenced in `ai/`). Commit hashes show the state at each gate.

## 01 Requirements

- When: 2026-12-06, after `ai/exchange-01.md`.
- Presented: scope, public / private / omitted content, user stories US-01…US-08, acceptance
  criteria AC-01…AC-14, 2-iteration backlog.
- Feedback: the AI draft excluded a contact form, but the brief asks to test forms and
  translated validation messages; the AI also suggested a noreply commit e-mail that is not
  needed because the e-mail is published on purpose.
- Changed: FR-10 now includes a mailto contact form; new AC-15 for validation messages;
  NFR-04 reworded. Commit "T1: requirements baseline …".

## 02 Design

- When: 2026-12-06, before code generation.
- Presented: sitemap, desktop and mobile wireframes, use-case, sequence and component
  diagrams, language-switching plan, storage plan.
- Feedback: keep the language buttons outside the mobile menu so a language change is always
  one tap; keep English text in the HTML as a no-JS fallback.
- Changed: both rules were written into the initial implementation prompt
  (`docs/evidence/initial-prompt.md`).

## 03 Prototype

- When: 2026-12-06, after the first AI-generated version (`ai/exchange-02.md`).
- Presented: local version at http://localhost:8811/, repository structure, risks raised by
  the agent (SVG namespace vs `http://` check, untested `.htaccess`, CSP vs host scripts,
  general course descriptions, Kazakh wording).
- Feedback: scroll-reveal hides sections from screenshots and scripts; privacy text must be
  re-checked against the host's own cookie.
- Changed: see `ai/exchange-04.md` and `docs/05_ai_review.md`.

## 04 Quality

- When: 2026-12-06, after the automated checks, my own browser tests (run with Claude Code in the browser pane) and the agentic review. Testing with another person: see `04_testing.md`.
- Presented: `docs/tests.csv`, traceability AC → test, defects and fixes
  (`docs/04_testing.md`), agentic review table (`docs/05_ai_review.md`).
- Feedback and changes: listed in `docs/04_testing.md` (defects D-xx) and
  `docs/05_ai_review.md` (R-xx).

## 05 Launch

- When: 2026-12-06, after deployment to InfinityFree (https://24b031649.page.gd/).
- Presented: public HTTPS URL, checks on the hosted site, release tag `v1.0`, reflection.
- Feedback: the File Manager could not log in until the control panel was opened once; the host
  sets a `__test` cookie (privacy text already covers it) and adds its own Permissions-Policy.
- Changed: hosting limitations recorded in `docs/06_deployment.md`.
- User test (classmate Bağdar, iPhone / Safari): all tasks OK; the terminal card was redesigned
  after the feedback, and two courses I do not take were removed (`04_testing.md`, T-29).
