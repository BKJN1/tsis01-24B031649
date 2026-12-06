# Deployment and launch

## Hosting platforms (all must use HTTPS)

| Platform | Role | URL | HTTPS |
| --- | --- | --- | --- |
| InfinityFree (free plan, free subdomain) | Main host required by the brief | INFINITYFREE_URL | INFINITYFREE_HTTPS |
| GitHub Pages | Mirror of `src/`, published by GitHub Actions after the check script passes; used for early deployed-site tests | https://bkjn1.github.io/tsis01-24B031649/ | Yes – enforced; `http://` returns 301 to `https://` |
| GitHub | Source repository | https://github.com/BKJN1/tsis01-24B031649 | Yes |

No hosting, domain or subscription was bought.

## Public URL

Main: INFINITYFREE_URL

## Release tag

`v1.0` – the full 40-character SHA of `git rev-parse v1.0` is written in the submission form
and in `submission/04_Demo.txt`. Only this commit is graded.

## Launch date

INFINITYFREE_DATE

## Screenshots

| File | What it shows |
| --- | --- |
| `docs/evidence/t01-desktop-kk.png` | Deployed mirror, desktop 1366 px, Kazakh |
| `docs/evidence/t02-desktop-ru.png` | Deployed mirror, desktop 1366 px, Russian |
| `docs/evidence/t03-desktop-en.png` | Deployed mirror, desktop 1366 px, English |
| `docs/evidence/t06-mobile-375-kk-live.jpg` | Deployed mirror, 375 × 812, Kazakh, no horizontal scroll |
| `docs/evidence/t07-mobile-menu-open-kk-live.jpg` | Deployed mirror, 375 px, menu open |
| `docs/evidence/t15-form-validation-ru-live.jpg` | Deployed mirror, form validation messages in Russian |
| INFINITYFREE_SHOTS |

## Upload procedure (InfinityFree)

1. InfinityFree dashboard → *Create Account* → free subdomain → wait until the account is
   active.
2. *SSL Certificates* → request the free certificate for the subdomain and wait until it is
   issued.
3. *File Manager* → open `htdocs/`, delete the default `index2.html`, upload the contents of
   `src/` (including `.htaccess`, `css/`, `js/`, `img/`).
4. Open the HTTPS URL and run the checks below.

## Checks on hosted site

GitHub Pages mirror (2026-12-06), Claude desktop browser pane:

| Check | Result |
| --- | --- |
| Page opens over HTTPS; `http://` redirects (301) | PASS |
| Resources loaded: `style.css`, `i18n.js`, `main.js`, `avatar.svg` – all HTTP 200, 0 `http://` requests | PASS |
| `kk` / `ru` / `en`: `<html lang>`, title and texts switch | PASS |
| 375 × 812: `scrollWidth` 375 = `clientWidth` 375 | PASS |
| Menu opens, links and language buttons visible | PASS |
| Form validation messages in Russian | PASS |
| Console errors | none |
| Unknown URL → our 404 text (unstyled on this mirror, see limitations) | PASS |

InfinityFree: INFINITYFREE_CHECKS

## Hosting limitations

- GitHub Pages ignores `.htaccess`: the mirror sends no Content-Security-Policy or other
  security headers, and `404.html` (which uses root paths) loads without CSS because the
  mirror lives in a sub-folder. The graded host is InfinityFree, where both work.
- InfinityFree free plan: INFINITYFREE_LIMITS
