# Deployment and launch

## Hosting platforms (all must use HTTPS)

| Platform | Role | URL | HTTPS |
| --- | --- | --- | --- |
| InfinityFree (free plan, free subdomain `24b031649.page.gd`) | Main host required by the brief | https://24b031649.page.gd/ | Yes – free certificate active; `http://` opened as `https://` in the browser |
| GitHub Pages | Mirror of `src/`, published by GitHub Actions after the check script passes; used for early deployed-site tests | https://bkjn1.github.io/tsis01-24B031649/ | Yes – enforced; `http://` returns 301 to `https://` |
| GitHub | Source repository | https://github.com/BKJN1/tsis01-24B031649 | Yes |

No hosting, domain or subscription was bought.

## Public URL

Main: https://24b031649.page.gd/

## Release tag

`v1.0` – the full 40-character SHA of `git rev-parse v1.0` is written in the submission form. Only this commit is graded.

## Launch date

2026-12-06 (account created and files uploaded the same day)

## Screenshots

| File | What it shows |
| --- | --- |
| `docs/evidence/t01-desktop-kk.png` | Deployed mirror, desktop 1366 px, Kazakh |
| `docs/evidence/t02-desktop-ru.png` | Deployed mirror, desktop 1366 px, Russian |
| `docs/evidence/t03-desktop-en.png` | Deployed mirror, desktop 1366 px, English |
| `docs/evidence/t06-mobile-375-kk-live.jpg` | Deployed mirror, 375 × 812, Kazakh, no horizontal scroll |
| `docs/evidence/t07-mobile-menu-open-kk-live.jpg` | Deployed mirror, 375 px, menu open |
| `docs/evidence/t15-form-validation-ru-live.jpg` | Deployed mirror, form validation messages in Russian |
| `docs/evidence/launch-infinityfree-desktop-kk.png` | InfinityFree, desktop 1366 px, Kazakh (Edge headless) |
| `docs/evidence/launch-infinityfree-desktop-ru.png` | InfinityFree, desktop 1366 px, Russian (Edge headless) |
| `docs/evidence/launch-infinityfree-desktop-en.png` | InfinityFree, desktop 1366 px, English (Edge headless) |
| `docs/evidence/launch-infinityfree-mobile-375-ru.jpg` | InfinityFree, 375 × 812, Russian (browser pane) |

## Upload procedure (InfinityFree)

1. InfinityFree dashboard → *Create Account* → free subdomain → wait until the account is
   active.
2. *SSL Certificates* → request the free certificate for the subdomain and wait until it is
   issued.
3. *File Manager* → open `htdocs/`, delete the default `index2.html`, upload the contents of
   `src/` (including `.htaccess`, `css/`, `js/`, `img/`).
4. Open the HTTPS URL and run the checks below.

## Upload log

| When (2026-12-06) | What was uploaded | How |
| --- | --- | --- |
| First launch | `src/` after review round 2 (commit `3a21748` content) | Online File Manager → Upload → *Zip & Extract* into `htdocs/` (8 files). The archive was built from `src/` and fetched into the File Manager page from a temporary branch of the repository (deleted afterwards), because the desktop browser pane cannot pick local files. |
| After the user test | Terminal card highlighting, two courses removed (commit `55163ff`) | Same method, files overwritten |
| Final | Versioned asset URLs `?v=1.0` (so no visitor keeps an old cached CSS) and UTF-8 charset for CSS/JS/SVG (commit `5d91447`) | Same method; checked live: 6 courses, new terminal colors, assets loaded with `?v=1.0` |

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
| Unknown URL → our styled 404 page with working links (after the CI path rewrite, Q-01) | PASS |

InfinityFree (2026-12-06, Claude desktop browser pane and Microsoft Edge headless):

| Check | Result |
| --- | --- |
| Page opens over HTTPS at https://24b031649.page.gd/ | PASS |
| `http://24b031649.page.gd/` ends on `https://` | PASS (the browser cannot show whether `.htaccess` or the browser's own HTTPS upgrade did it) |
| Resources: `/css/style.css`, `/js/i18n.js`, `/js/main.js`, `/img/avatar.svg` – all 200, 0 `http://` requests | PASS |
| kk / ru / en: `<html lang>`, title and headings switch ("Қайда оқимын" / "Где я учусь" / "Where I study") | PASS |
| 375 × 812: `scrollWidth` 375 = `clientWidth` 375; menu button present; all 8 `data-section` blocks | PASS |
| Unknown URL `/no-such-page?lang=kk` → HTTP 404 with our styled Kazakh 404 page (`ErrorDocument` from `.htaccess` works) | PASS |
| Content-Security-Policy from `.htaccess` is applied: a test `fetch()` from the page console was blocked with "violates … connect-src 'none'" | PASS |
| Cookies: the host sets `__test` (InfinityFree bot protection); the site itself sets none – matches the privacy statement | PASS |

## Hosting limitations

- GitHub Pages ignores `.htaccess`: the mirror sends no Content-Security-Policy or other
  security headers. Its `404.html` copy gets the `/tsis01-24B031649/` prefix in CI so links and
  assets work in the sub-folder. The graded host is InfinityFree.
- InfinityFree free plan: non-browser clients (curl, PowerShell) receive a JavaScript challenge page
  (`/aes.js`) instead of the site, and the `__test` cookie is set by the host; automated checks must
  use a real browser. The host adds its own `Permissions-Policy` entries, which Chrome reports as
  console warnings about unknown features (not from our `.htaccess`). New subdomains may take time
  to resolve everywhere (DNS caching, per the dashboard notice). The online File Manager failed with
  "FTP login failed" until the hosting control panel had been opened once.
