---
id: 1
date: 2026-12-06
tool: Claude Code (desktop app, Code tab) – general-purpose sub-agent
model: Claude Opus 5.5 (claude-opus-5-5)
stage: planning
---
## Prompt summary

Asked the agent to plan the site before any code: audience, scope, constraints, risks,
exclusions, at least 8 FR / 6 NFR, at least 6 user stories with Given/When/Then criteria and
a 2-iteration backlog. The prompt carried the full assignment constraints (automated-check
markers, privacy rules) and the verified facts from `docs/evidence/context-facts.md`.

## Exact prompt

```text
You are helping a KBTU Information Systems student plan a personal website for the course assignment "TSIS #01 – Vibe-Coded Personal Website". Do not write any code yet; this is the planning stage only. Do not read or write any files; answer in text only.

Assignment constraints (from the teacher's brief):
- Static personal website hosted on InfinityFree (free subdomain, HTTPS), source in a public GitHub repo.
- Must support Kazakh (kk), Russian (ru) and English (en) fully, on desktop and mobile; <html lang> must change when the language changes.
- Language buttons on every main page with data-testid="lang-kk|lang-ru|lang-en"; if inside a mobile menu, the menu button has data-testid="menu".
- Content blocks marked with data-section: intro, education, subjects, activities, projects, plans, contact, privacy.
- meta charset utf-8, viewport meta, meaningful <title>, alt text on every image, no horizontal scroll at 375 px, no http:// assets.
- No phone number, home address, grades, documents or private photos may be published. Authentication is optional; the student does not want a login.
- Required content: home intro + language selector; education (KBTU, major, previous high school); completed subjects / learning portfolio; hobbies, achievements, extracurricular; projects with safe links; future plans; contact links + short privacy statement.

Facts about the student (all true, public): Bekezhan Argin; KBTU, BSc Information Systems 2024–2028 (expected); previous school BIL (Bilim-Innovation Lyceum), Kokshetau; Backend Engineer at Versola (open-source OAuth 2.1 / OIDC server) since June 2026, 200+ merged PRs, sole author of versola-cli (Go), fixed 9 auth vulnerabilities; 1st place Nomad Hackathon; projects: Versola, versola-cli, OquCRM (Next.js + Supabase, trilingual CRM), Lovers Gym (private repo, no link); hobbies: gym, hackathons, open source; Fall 2026 courses: Software Engineering, Basics of IS, Fundamentals of Business for IS, Power BI, Cybersecurity Essentials, AI Fundamentals, UX/UI, Abai studies; contacts: GitHub, LinkedIn, e-mail.

Produce, in Markdown:
1. Target audience (2–3 groups) and their goals.
2. Scope, constraints, risks (with mitigation) and explicit exclusions.
3. At least 8 functional requirements (FR-01…) and at least 6 non-functional requirements (NFR-01…) covering responsiveness, usability, accessibility, privacy, security, performance and maintainability.
4. At least 6 user stories (US-01…) each with one or more Given/When/Then acceptance criteria (AC-01…), linked to FRs.
5. A prioritized backlog split into 2 iterations.
Keep it concise and realistic for a one-day build by one student.
```

## Complete response

### TSIS #01: Personal Website Plan (Bekezhan Argin)

**Assumed architecture (needs your OK):** one static `index.html` with all 8 `data-section` blocks, one CSS file, and one small JS file. The JS holds a kk/ru/en dictionary and changes `<html lang>` when you switch language. Optional extra pages (for example `projects.html`) reuse the same header and switcher. There is no backend, no login and no build step. The files are uploaded to InfinityFree `htdocs`, and the same files are in a public GitHub repo.

---

#### 1. Target audience

| # | Group | Goals |
|---|-------|-------|
| A1 | **Teacher / grader** (TSIS #01) | Check every required section, all 3 languages, the `data-testid` and `data-section` markup, HTTPS, mobile layout at 375 px, and the privacy rules. Probably checked partly by automated tests. |
| A2 | **Recruiters / tech leads** (internships, backend roles) | Understand the profile within 30 seconds: KBTU IS, Versola backend work, versola-cli, hackathon win. Then go to GitHub or LinkedIn. |
| A3 | **Classmates, hackathon teammates, open-source contributors** | Find projects and stack, then contact you through GitHub or e-mail. Russian or Kazakh speakers may prefer their own language. |

#### 2. Scope, constraints, risks, exclusions

**In scope:** the intro and language selector; Education (KBTU BSc IS 2024–2028 expected, BIL Kokshetau); Subjects (8 Fall 2026 courses); Activities (gym, hackathons, open source, 1st place Nomad Hackathon); Projects (Versola, versola-cli, OquCRM, and Lovers Gym without a link); Plans; Contact (GitHub, LinkedIn, e-mail); Privacy statement; full kk/ru/en text; responsive layout; deployment to InfinityFree plus GitHub.

**Constraints:** static files only; free InfinityFree subdomain over HTTPS; one student, one day; no frameworks needed (plain HTML/CSS/JS is enough); all assets served over https or local paths.

**Explicit exclusions:**
- No phone number, home address, grades/GPA, transcripts, ID documents or private photos.
- No login, CMS, database, contact form or comments.
- No analytics or tracking cookies.
- No link to the private Lovers Gym repo.
- No blog. No dark-mode toggle unless there is time left.

**Risks and mitigation**

| Risk | Mitigation |
|------|-----------|
| InfinityFree SSL is slow to issue or the subdomain is slow to activate (hypothesis, not checked against current InfinityFree docs) | Create the account and request SSL **first thing**. Build locally and test with a local server while waiting. |
| The free host may add its own scripts or markup (not checked) | After deploying, check the live page source and the browser console for injected http:// assets or errors. Note anything you find in the README. |
| Mixed content (`http://` fonts, images or links) | Use only local assets or system fonts. Before submitting, search the code for `http://`. |
| Weak Kazakh or Russian translation | Write the text yourself or check AI drafts. Keep the dictionary keys identical in all 3 languages. Add a check that warns about missing keys. |
| A JS failure leaves the page blank | Put the default (en) text in the HTML itself, so the page still has content without JS. JS then replaces it. |
| Horizontal scroll at 375 px (long URLs, code names, tables) | Use `overflow-wrap:anywhere`, `max-width:100%` on images and a fluid layout. Test in DevTools at 375 px. |
| Private data leaks (photo metadata with location, e-mail scraping) | Remove metadata from photos (or use an avatar/illustration). E-mail as a `mailto:` link only. Do a privacy pass before release. |
| Claims that are inflated or can't be checked | Link only to public repos or PR lists. Keep the numbers (200+ PRs, 9 fixes) accurate as of the build date. |
| Time overrun | Two-iteration backlog: iteration 1 alone meets the brief. |

#### 3. Requirements

##### Functional
- **FR-01** The home page shows an intro: name, "IS student at KBTU", a one-line summary of the backend/open-source role, and a profile image with alt text or no image (`data-section="intro"`).
- **FR-02** A language switcher with buttons `data-testid="lang-kk"`, `"lang-ru"` and `"lang-en"` is on every main page. On mobile, if the switcher sits inside a menu, the menu button has `data-testid="menu"`.
- **FR-03** Switching language translates all visible text, the `<title>`, alt texts and aria-labels, and sets `document.documentElement.lang` to `kk`, `ru` or `en`.
- **FR-04** The chosen language is saved in `localStorage` and restored on the next visit. If nothing is saved, the browser language picks it (kk/ru, otherwise en).
- **FR-05** The Education section (`education`) lists KBTU, BSc Information Systems 2024–2028 (expected), and BIL (Bilim-Innovation Lyceum), Kokshetau.
- **FR-06** The Subjects section (`subjects`) lists the 8 Fall 2026 courses, each with a one-line "what I learned / built". No grades.
- **FR-07** The Activities section (`activities`) covers the Versola role (since June 2026, 200+ merged PRs, 9 auth vulnerabilities fixed), 1st place at Nomad Hackathon, and hobbies (gym, hackathons, open source).
- **FR-08** The Projects section (`projects`) has cards for Versola, versola-cli (Go), OquCRM (Next.js + Supabase, trilingual) and Lovers Gym. External links use HTTPS and `rel="noopener noreferrer"`. Lovers Gym is marked "private" and has no link.
- **FR-09** The Plans section (`plans`) gives short-term and long-term goals.
- **FR-10** The Contact section (`contact`) has links to GitHub, LinkedIn and a `mailto:` e-mail. There is no form.
- **FR-11** The Privacy section (`privacy`) says: no cookies or tracking, the language choice is stored only in your browser, and which personal data is intentionally left out.
- **FR-12** Navigation (header anchors or a mobile menu) reaches every section.

##### Non-functional
- **NFR-01 Responsiveness:** works from 375 px to 1440 px with no horizontal scroll at 375 px (`scrollWidth <= clientWidth`). A mobile menu appears below about 768 px.
- **NFR-02 Usability:** the language switcher is visible without scrolling on desktop and one tap away on mobile. The active language is highlighted (`aria-pressed="true"`).
- **NFR-03 Accessibility:** semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), one `h1`, alt text on every image, visible keyboard focus, text contrast of at least 4.5:1, and the menu button has `aria-expanded`. Target: Lighthouse Accessibility ≥ 90.
- **NFR-04 Privacy:** none of the excluded data appears in the HTML, JS, images, repo history or commit e-mails (use the GitHub noreply address). No third-party trackers.
- **NFR-05 Security:** HTTPS only, no `http://` assets, no inline secrets, external links use `noopener`. Add a CSP `<meta>` if it doesn't break anything (`default-src 'self'`).
- **NFR-06 Performance:** total page weight under about 500 KB, images under 100 KB (WebP), no blocking third-party requests. Target: Lighthouse Performance ≥ 90 on mobile.
- **NFR-07 Maintainability:** all texts live in one `i18n` object (or `i18n/{kk,ru,en}.json`) with identical keys. A README explains structure, how to add a string, and how to deploy. Commit messages are clear.
- **NFR-08 Compatibility:** latest Chrome, Firefox and Safari plus mobile Chrome and Safari. `<meta charset="utf-8">` and a viewport meta tag on every page.

#### 4. User stories and acceptance criteria

**US-01** As a grader, I want to switch the site language so that I can check full kk/ru/en support. *(FR-02, FR-03)*
- AC-01: Given the home page in en, when I click `lang-kk`, then all section text is in Kazakh and `<html lang="kk">`.
- AC-02: Given any language, when I click `lang-ru`, then `<title>` and image alt texts are also in Russian and `lang="ru"`.

**US-02** As a returning visitor, I want my language remembered so that I don't have to choose it again. *(FR-04)*
- AC-03: Given I chose ru and reload the page, when it loads, then it shows Russian and `lang="ru"`.
- AC-04: Given no saved choice and a browser set to kk, when I first open the site, then it shows Kazakh.

**US-03** As a mobile user (375 px), I want a usable menu and layout so that I can read everything with one hand. *(FR-02, FR-12, NFR-01)*
- AC-05: Given a 375 px viewport, when the page loads, then there is no horizontal scroll.
- AC-06: Given a 375 px viewport, when I tap `menu`, then the navigation and the 3 language buttons appear, and tapping `lang-en` switches the language.

**US-04** As a recruiter, I want to see education and experience quickly so that I can judge fit. *(FR-01, FR-05, FR-07)*
- AC-07: Given the home page, when it loads, then the intro shows the name, KBTU IS and the Versola backend role without scrolling on desktop.
- AC-08: Given the education section, when I read it, then I see KBTU BSc IS 2024–2028 (expected) and BIL Kokshetau, and no grades.

**US-05** As a developer, I want to open project links safely so that I can review the code. *(FR-08)*
- AC-09: Given the projects section, when I click Versola, versola-cli or OquCRM, then an HTTPS page opens in a new tab with `rel="noopener noreferrer"`.
- AC-10: Given the Lovers Gym card, when I look at it, then it is labelled "private repo" and has no link.

**US-06** As a visitor, I want to see the courses taken so that I understand the learning path. *(FR-06)*
- AC-11: Given the subjects section in any language, when I read it, then all 8 Fall 2026 courses are listed with translated names and no grades.

**US-07** As a visitor, I want contact links and a privacy note so that I can reach the student and know my data is not tracked. *(FR-10, FR-11)*
- AC-12: Given the contact section, when I click e-mail, then a `mailto:` link opens. No phone number or address appears anywhere on the site.
- AC-13: Given the privacy section, when I read it, then it says there are no cookies or tracking and only the language choice is stored locally.

**US-08** As a grader, I want correct markup so that automated checks pass. *(FR-02, NFR-03, NFR-08)*
- AC-14: Given the page source, when I inspect it, then there are 8 `data-section` blocks with the exact names, all 3 `data-testid` language buttons, charset utf-8, a viewport meta tag, a meaningful title, alt text on every `<img>`, and no `http://` URLs.

#### 5. Prioritized backlog

##### Iteration 1: "Meets the brief" (about 5–6 h, must-have)
1. Set up InfinityFree (account, subdomain, request SSL) and create a public GitHub repo. *Start first because SSL issuance may take time.*
2. HTML skeleton: meta tags, landmarks, 8 `data-section` blocks, header with language buttons and the `menu` button. (FR-01, FR-05–FR-12)
3. English content for all sections. (FR-05–FR-11)
4. i18n JS: dictionary, `setLang()`, `<html lang>`, `<title>` and alt switching, `localStorage`. (FR-02–FR-04)
5. Kazakh and Russian translations, plus a check for missing keys. (FR-03)
6. Mobile-first CSS and the mobile menu, tested at 375 px. (NFR-01, FR-12)
7. Privacy pass: remove photo metadata, check the noreply commit e-mail, search for `http://`. (NFR-04, NFR-05)
8. Deploy over FTP or the file manager, then check the live HTTPS site: AC-01 to AC-14 on desktop and phone.

##### Iteration 2: "Polish" (about 2–3 h, should/could)
1. Accessibility and performance: focus styles, contrast, `aria-pressed`/`aria-expanded`, WebP images, Lighthouse ≥ 90. (NFR-03, NFR-06)
2. Browser-language detection on first visit. (FR-04, AC-04)
3. One-line "what I built" notes for each course, and project cards with stack tags. (FR-06, FR-08)
4. CSP meta tag, and `favicon` and Open Graph tags (https image).
5. README: structure, how to add a translation, deploy steps, the live URL, and AI-use notes if the brief requires them (not checked).
6. *Could:* dark-mode toggle and smooth scrolling. Drop these first if time runs short.

**Definition of done:** the live HTTPS URL plus the public repo, AC-01 to AC-14 pass, and no private data anywhere in the repo or on the site.

**Not checked:** InfinityFree's current SSL timing, whether it injects anything into pages, and whether the brief asks for a README or AI-use notes.

## Output used

- Audience groups A1–A3, FR-01…FR-12, NFR-01…NFR-08, US-01…US-08 and AC-01…AC-14 were taken
  into `docs/01_requirements.md` and `docs/requirements.csv` (with the edits below).
- The 2-iteration backlog became the plan in `docs/01_requirements.md`.

## Problems found

- FR-10 and the exclusions say "no contact form". The brief asks to test *forms* and translated
  *validation messages*, so without a form those tests would have nothing to check.
- NFR-04 suggests a GitHub noreply commit e-mail. The author's e-mail is published on purpose
  as a contact link, so this is not needed for privacy.
- The agent marked InfinityFree SSL timing and script injection as unchecked hypotheses. That
  was correct; both are checked during deployment (`docs/06_deployment.md`).

## Changes made

- FR-10 changed: a contact form that validates input in the browser and opens the visitor's
  e-mail client (mailto:). Nothing is stored on a server. New AC-15 covers validation
  messages in all three languages.
- NFR-04 kept without the noreply part; the privacy check searches for the phone number,
  address and grades instead.

## Verification sources

- Teacher's brief `Lesson 14 - Software Engineering - TSIS 01.pdf` (pages 17–35) and
  `TSIS #01 Submission Guide.pdf` (pages 2–4): requirement counts, markers, privacy rules.
- `docs/evidence/context-facts.md`: every fact compared against the author's CV.
