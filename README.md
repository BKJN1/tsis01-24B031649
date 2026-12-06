# TSIS #01 personal website

Personal website of Bekezhan Argin, built for Software Engineering (CSCI2208, KBTU, Fall 2026),
TSIS #01 "Vibe-Coded Personal Website". Static HTML, CSS and JavaScript in Kazakh, Russian
and English.

## Student

- Name: Bekezhan Argin
- Student ID: 24B031649
- Group: Thu, 14 - 17
- Programme: BSc Information Systems, Kazakh-British Technical University

## Links

- Website: see `submission.json` → `site_url` (InfinityFree, HTTPS)
- Repository: https://github.com/BKJN1/tsis01-24B031649
- Vibe-coding tool: Claude Code (Anthropic) – desktop app, agent sessions; the AI exchanges
  are in `ai/`.

## Scope

One-page site with eight content blocks (`data-section`: intro, education, subjects,
activities, projects, plans, contact, privacy) and a translated 404 page. Language buttons on
every page, language remembered in `localStorage`, contact form that validates input and opens
the visitor's e-mail client. No login, no database, no cookies of our own, no trackers.
Requirements: `docs/01_requirements.md`, `docs/requirements.csv`.

## How to run

```bash
# local preview (any static server works)
cd src
python -m http.server 8811
# open http://localhost:8811/

# automated checks (Node.js 18+, no packages)
node tools/check-site.mjs
```

Deploy: upload the contents of `src/` (including `.htaccess`) to `htdocs/` on InfinityFree
with the online File Manager or FTP. Details: `docs/06_deployment.md`.

## Repository map

```
src/                 website, exactly as uploaded to htdocs
  index.html         one page, 8 data-section blocks
  404.html           not-found page
  css/style.css      layout, light/dark theme, responsive rules
  js/i18n.js         kk/ru/en dictionaries + setLanguage()
  js/main.js         menu, scroll reveal, contact form validation
  img/, favicon.svg  own SVG graphics
  .htaccess          HTTPS redirect, 404 page, security headers
tools/check-site.mjs automated static checks
docs/                requirements, privacy, design, testing, review, deployment, reflection
docs/diagrams/       Mermaid / PlantUML sources, sitemap, wireframes
docs/evidence/       initial prompt, first AI output, screenshots
ai/                  AI exchanges 01–06 (exact prompts and complete responses)
submission/          report, AI evidence, demo file, presentation
```

> This repository is public. Never commit passwords, tokens, test logins or private data.
> Every hosting platform and public URL used in this project must work over HTTPS.

> In submission.json, `group` must be exactly one of: `Tue, 13 - 16`, `Tue, 16 - 19`, `Thu, 14 - 17`.
