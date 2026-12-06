# Content, privacy and ethics

## Content inventory (kk, ru, en)

All texts live in `src/js/i18n.js` under the same key in three dictionaries; English is also
written in the HTML as the no-JS fallback. `tools/check-site.mjs` fails if a key is missing in
any language.

| Block (`data-section`) | Content | kk | ru | en | Source of the facts | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| header / nav | Name, section links, language buttons, menu label | ✔ | ✔ | ✔ | — | Author |
| intro | Name, role line, short summary, buttons, terminal card, avatar alt | ✔ | ✔ | ✔ | Author's CV | Author |
| education | KBTU – BSc Information Systems, 2024–2028 (expected); BIL (Bilim-Innovation Lyceum), Kokshetau | ✔ | ✔ | ✔ | CV; author's answer 2026-12-06 | Author |
| subjects | 6 Fall 2026 courses with one-line descriptions, no grades | ✔ | ✔ | ✔ | Course list in the author's MS Teams | Author |
| activities | Versola role, Nomad Hackathon 1st place, hobbies (gym, hackathons, open source) | ✔ | ✔ | ✔ | CV; author's answer | Author |
| projects | Versola, versola-cli, OquCRM, Lovers Gym (all public repositories) | ✔ | ✔ | ✔ | Public GitHub repos; CV | Author / Versola contributors |
| plans | Degree until 2028; backend / security engineering in identity and authentication | ✔ | ✔ | ✔ | CV ("looking for a backend engineering role") | Author |
| contact | GitHub, LinkedIn, e-mail links; form labels and validation messages | ✔ | ✔ | ✔ | Author's answer (which contacts to show) | Author |
| privacy | Privacy statement | ✔ | ✔ | ✔ | — | Author |
| 404 page | Not-found message and link home | ✔ | ✔ | ✔ | — | Author |
| page metadata | `<title>`, meta description per language | ✔ | ✔ | ✔ | — | Author |

External items:

| Item | Source | Owner | License / permission |
| --- | --- | --- | --- |
| Avatar `img/avatar.svg` (monogram "BA") | Created as SVG code for this site | Author | Own work (MIT) |
| `favicon.svg` | Created as SVG code | Author | Own work (MIT) |
| Photographs | none used | — | — |
| Certificates / diplomas | none published | — | — |
| Icons from libraries | none used | — | — |
| Fonts | system fonts only, nothing downloaded | — | — |
| Links to github.com, linkedin.com | public profiles / repositories | Author, Versola contributors | Linking only |
| Terminal card in the hero (`whoami`, `cat role.txt` …) | Written for the site | Author | Kept in English on purpose in all three languages (marked `lang="en"`): it imitates shell commands; its caption is translated |

## Public / private / omitted

| Personal detail | Class | Reason |
| --- | --- | --- |
| Full name | Public | Needed to identify the site owner |
| University, programme, years | Public | Required content |
| Previous school (BIL, Kokshetau) | Public | Required content; city only, no class or year |
| Current courses | Public | Required content; names only, no grades |
| Employer role at Versola, open-source contributions | Public | Already public on GitHub |
| Hackathon result | Public | Public achievement |
| Hobbies (gym, hackathons, open source) | Public | Chosen by the author |
| E-mail address | Public | The author chose to publish it as the contact method |
| GitHub and LinkedIn profiles | Public | Professional links |
| Student ID | Omitted on the site | Private identifier; appears only in the repository name and submission files, as the course requires |
| GPA, grades, IELTS score | Omitted | Course rule: no grades |
| Phone number | Omitted | Course rule; also on the CV, deliberately not copied |
| Home address / district | Omitted | Course rule; only the city of the university is mentioned |
| Documents, certificates, diplomas | Omitted | Course rule |
| Personal photos | Omitted | A monogram avatar is used instead |
| Information about other people (teammates, colleagues) | Omitted | No permission was asked, so no names or photos of other people are published |

## Permissions

- No other person is named or shown, so no permission was needed.
- Versola is an open-source project with a public repository; only its public name and link
  are used and only the author's own contributions are described.

## Risk assessment: oversharing, copyright, false claims, bias, account security

| Risk | Where it could happen | Control |
| --- | --- | --- |
| Oversharing | CV contains phone, GPA and IELTS | Classification above; the check script fails on phone patterns, "GPA" and "IELTS" in `src/` |
| Oversharing via metadata | Photos with EXIF / location | No photos; only hand-written SVG |
| Copyright | Copying a design or assets from reference sites | Only general patterns studied; no code, images or fonts copied (`LICENSES.md`) |
| False claims | AI adds achievements, numbers or skills | Agent may use only `context-facts.md`; every number ("200+ PRs", "9 vulnerabilities") checked against the CV; course descriptions kept general |
| Bias in generated text | AI tends to write inflated, salesy wording or one-sided language versions | Plain tone requested; the review agent compared kk / ru / en line by line and 9 wording differences were fixed (R-12 in `05_ai_review.md`) |
| Wrong or machine-like Kazakh | AI writing Russian words in Kazakh | Line-by-line language review; check script requires Kazakh letters in the kk dictionary; the check script also fails if a Kazakh text is a copy of the Russian one |
| Account security | Hosting and GitHub accounts | Hosting password is never written in the repo, documents or AI prompts; no FTP credentials in any file; the AI agent never typed passwords – the author signed in personally |
| Secrets in public repo | Tokens or passwords committed by mistake | Nothing secret is needed by the site; `git log -p` checked before tagging |
| Spam to the published e-mail | Address visible on the page | Accepted risk; it is a contact address and can be filtered |

## Contact method

GitHub and LinkedIn links plus an e-mail link. The contact form does not send data anywhere:
it checks the fields in the browser and then opens the visitor's own e-mail program with the
message filled in. The visitor's data never reaches a server of this site, and the site stores
nothing about the visitor except the chosen language (in the visitor's own browser).
