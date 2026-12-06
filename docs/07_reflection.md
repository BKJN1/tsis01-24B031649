# Reflection (400-600 words)

## From first prompt to launch

I started this project the opposite way from how I usually vibe-code: before any code existed,
I collected only true facts about myself in one file (`context-facts.md`) and asked an AI agent
to plan requirements, user stories and risks. The first plan was useful but not blindly
correct. It excluded a contact form, although the brief asks me to test forms and validation
messages, so I changed FR-10 and added AC-15. That set the pattern for the whole project: the
AI drafts quickly, and my job is to check every draft against the brief and the facts.

The initial implementation prompt was long on purpose. It named the requirement IDs, the
files to read, the folder to write, the forbidden things (frameworks, CDNs, invented facts)
and the markers the automated grader looks for. The first output was already usable, which I
think is mostly thanks to that context and not to luck. It is kept unchanged in
`docs/evidence/first-output/`, so the difference between the first output and the release can
be compared file by file.

The most interesting change was the scroll animation. The first version hid every section
until it scrolled into view. It looked nice, but a full-page screenshot showed an empty page,
and an automated checker that does not scroll would see nothing. The first fix added a timer,
which technically solved it but removed the effect for slow readers. The refactoring step
replaced both with a simpler animation that never hides content. Three versions of one small
feature taught me that "works on my screen" is not the same as "works for a grader, a printer
and a screen reader".

## What I verified

I did not accept "all checks passed" from the agents without re-running them. The check
script ran four times (3 failures in the first run, then all green) and now runs in GitHub
Actions on every push. I checked the language switching, the 375 px layout, the menu, the
form messages and the loaded resources myself on the deployed HTTPS copy, and after the InfinityFree launch I confirmed HTTPS, the translated 404 page and the active security policy on the real host. The agentic review
found 13 issues; I confirmed each one before deciding. I accepted eight, corrected three
(for example, a 300-character message limit would have made the form useless, so I limited
the encoded mail link instead) and rejected two with reasons. A classmate tested the live site on an iPhone; the only remark, the plain terminal card, was fixed. I also compared the Kazakh and
Russian texts line by line with the English ones, because the review showed that small
wording differences change meaning, such as "the Versola project's engineer" versus
"engineer at Versola".

## Remaining limitations

- Only Chromium-based browsers (the desktop browser pane and Microsoft Edge) were tested;
  Firefox and Safari were not available.
- The site is translated in the browser, so search engines and visitors without JavaScript
  see English only.
- The GitHub Pages mirror does not apply `.htaccess`, so it sends no security headers;
  InfinityFree is the main host.
- The contact form depends on the visitor having an e-mail app.
- The course descriptions are short general summaries, not quotes from the syllabi.

## Next improvement

The next step is separate URLs per language (`/kk/`, `/ru/`, `/en/`) generated from the same
dictionary by a small script, so that each language has its own indexable page and works
without JavaScript, while translations still cannot drift apart. After that I would like to
run a proper usability test with several classmates on different phones, including iPhones,
and test the site in Firefox and Safari.
