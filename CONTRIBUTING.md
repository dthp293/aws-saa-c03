# Contributing conventions

These rules cover commit messages, branch names, pull request titles and pull request descriptions. Write all of them in **English**, even though the site started in Vietnamese.

The README exists in two languages: `README.md` (English, shown on GitHub) and `README.vi.md` (Vietnamese). When one changes, update the other in the same PR.

Licensing: code is under the MIT License (`LICENSE`) and study content in `content/` and `i18n/` under CC BY 4.0 (`LICENSE-CONTENT.md`). By contributing, you agree that your contribution is licensed the same way.

## 1. Commit messages

Format, based on [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <summary>

<body: optional, explains why>

<footer: optional>
```

### Type

| Type | Use for |
|---|---|
| `feat` | New behavior in the app (`js/`, `index.html`, `style.css`) |
| `fix` | Bug fix in the app |
| `content` | Vietnamese source content under `content/`: questions, lessons, glossary, services, exam pool, tags |
| `i18n` | Translations under `i18n/` (UI strings or en/ja content) |
| `docs` | README (`README.md` + `README.vi.md`), CONTRIBUTING, `i18n/FILES.txt`, code comments only |
| `chore` | Service worker, manifest, icons, repo config, CI workflows, templates |
| `test` | Test or validation scripts |
| `refactor` | Code change with no behavior change |
| `style` | CSS or formatting only, no behavior change |

### Scope

Optional but recommended. Use the area that changed:

- **App:** `app`, `srs`, `exam`, `practice`, `lessons`, `settings`, `i18n`
- **Content:** `questions`, `lessons`, `exam`, `meta`, `glossary`
- **Translations:** `ui`, `en`, `ja`
- **Other:** `pwa`, `repo`, `ci` (GitHub Actions workflows, Dependabot)

### Summary

- Imperative mood: "add", "fix", "use", not "added" / "fixes".
- Lowercase first word, no trailing period, at most 72 characters including the prefix.
- Say what changes for the learner or the content, not which file was edited.

### Body and footer

- **Body:** explain *why* when it isn't obvious, for example an AWS fact that changed (with the source URL) or a bug's cause. Wrap at 72 characters.
- **Breaking changes:** a change that breaks saved progress (the localStorage format) needs a footer `BREAKING CHANGE: <what happens to existing data>`.
- **AI-assisted commits** end with a `Co-Authored-By:` line.

### One commit per role

Do not put everything in one commit. Split a change by role, in this order:

1. Vietnamese source content (`content`)
2. App code (`feat` / `fix`)
3. UI strings (`i18n(ui)`)
4. Translations per language (`i18n(en)`, `i18n(ja)`)
5. Service worker (`chore(pwa)`)
6. Docs (`docs`)

Each commit should leave the site working.

### Examples

```
content(questions): use current Well-Architected design principle names
feat(srs): never show learned cards before due
fix(app): keep current language when importing an old backup
i18n(ja): translate questions using official AWS Japanese terms
chore(pwa): bump service worker to v7
docs: describe language selection in README
```

To get this template in your editor when running `git commit`, run once:

```bash
git config commit.template .gitmessage
```

## 2. Branch names

`<kind>/<short-kebab-description>`, where kind is one of `feature`, `fix`, `content`, `i18n`, `refactor`, `docs`, `chore`.

Examples: `feature/srs-scheduling`, `feature/i18n`, `content/update-support-plans`, `chore/conventions`.

Never commit directly to `main`. Every change goes through a pull request.

## 3. Pull request titles

Same format as a commit message, so the PR list can be sorted by area at a glance:

```
<type>(<scope>): <summary>
```

- **Type and scope:** use the same lists as for commits (section 1). Pick the type of the PR's main change, using this priority: `feat` > `fix` > `content` > `i18n` > `refactor` > `test` > `chore` > `docs` > `style`. The scope names the area most affected, for example `srs`, `i18n`, `questions`, `ci`.
- **Summary:** English, imperative, lowercase first word, no trailing period. The whole title is at most 72 characters.
- **Two independent changes:** join them with `;` rather than "and".

Examples:

- `feat(srs): never show learned cards early; add free-practice schedule`
- `feat(i18n): add English and Japanese editions with official AWS terms`
- `chore(repo): add contribution conventions; run ESLint and tests in CI`
- `content(questions): update support plans to the 2026 lineup`
- `fix(exam): keep the timer running after switching tabs`

## 4. Pull request descriptions

Use the template in `.github/pull_request_template.md`; GitHub fills it in automatically. Sections:

1. **Summary:** 1–3 sentences on what changes for the learner and why.
2. **Changes:** grouped by area (App, Content, Translations, PWA, Docs). Name the concrete behavior, not every file.
3. **Sources:** official AWS URLs for any changed exam fact. Leave it out if no facts changed.
4. **Test plan:** `npm run check` plus a checklist of what was actually run, with results. Anything not verified stays unchecked with a short reason. Never check a box for something that wasn't run.
5. **Notes:** follow-ups or anything the reviewer should know. Optional.

AI-generated descriptions end with the line `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.

## 5. Checks (CI)

Every pull request and every push to `main` runs `.github/workflows/ci.yml`. Run the same locally before opening a PR:

```bash
npm install
npm run check
```

- `npm run lint`: ESLint (recommended rules only, no style rules) on `js/`, `sw.js`, `tests/` and `scripts/`. Content data files (`content/`, `i18n/`) are not linted.
- `npm test` runs `tests/run.js`, which covers:
  - `node --check` on every JS file
  - i18n keys and placeholders identical in vi/en/ja
  - en/ja translation coverage and shape against the Vietnamese source
  - render of every screen in en/ja
  - SRS rules
  - Vietnamese content consistency (`content-vi.test.js`): answer keys, "(Choose TWO.)" markers, a "Đúng"/"Sai" reason per option, tags, lesson links
  - the fact register (`facts.test.js`): every fact in `tests/facts.json` cites an official AWS page and its `where` (question, lesson, quick summary card, service or glossary entry) still exists, and the outdated values listed under `deny` never come back
  - stale translations (`i18n-stamps.test.js`): no Vietnamese source text was edited after its en/ja translation was last synced (see "Keeping translations in sync" below)
  - the text helpers and the retry logic of the weekly facts watch (`facts-watch.test.js`)
  - the service worker (`sw.test.js`): precaching, en/ja translation files fetched network-first (never a stale copy while online), offline fallback, cache clean-up on update
  - the service worker version rule (`sw-stamp.test.js`): the files in `FILES` did not change without a `VERSION` bump (`npm run sw:stamp` records the current state)
  - the Content Security Policy (`csp.test.js`): the policy in `index.html` exists, allows only the site's own scripts, and the hash of the inline script matches

`.github/workflows/facts-watch.yml` runs every Monday (and on demand from the Actions tab). It re-opens every source page in `tests/facts.json` and checks, for each fact with a verbatim `quote` or `watch` terms, that the text is still on one of the fact's source pages. A quote must be found whole on one page; each `watch` term (a short exact string such as `up to 72%` or `< 30 mins`) must be on at least one of them. Facts with neither are only checked for their source pages still loading; the report states both counts. A page that fails to load with a temporary error (network error, timeout, HTTP 404, 408, 429 or 5xx) is tried again after 5 s and 20 s, with at most 20 retries per run, so a brief AWS hiccup doesn't open an issue; the report shows how many attempts a failed page got. When a page is gone or text no longer matches (usually because AWS changed something), it opens or updates one issue labelled `facts-watch`; it closes that issue once everything matches again. Run it locally with `npm run facts:watch`.

GitHub disables scheduled workflows after 60 days without repository activity. On each scheduled run a separate `keepalive` job re-enables the workflow through the API (only that job has `actions: write`), which restarts that countdown without pushing commits. The job that fetches the AWS pages has only `contents: read` and `issues: write`, and does not keep the token in `.git/config`. A report longer than an issue allows is cut, with a link to the full run log. If it ever shows as disabled in the Actions tab, enable it there by hand.

`.github/dependabot.yml` opens at most one grouped pull request a week for the npm devDependencies and one for the GitHub Actions versions.

### Keeping translations in sync

`tests/i18n-stamps.json` records, for `en` and `ja` separately, a hash of the source text each translation was last synced with: question explanations and reasons (for `ja` also the English stem and options), lessons, glossary entries, service cards, quick summary cards and domain names. When the source of an id changes, `npm test` fails and lists the ids per language. To fix it:

1. Update those ids in `i18n/en` and `i18n/ja` (or check that the translation still says the same).
2. Run `npm run i18n:stamp` and commit `tests/i18n-stamps.json` with the translations. Use `npm run i18n:stamp -- --lang ja` (or `en`) to stamp one language only, when the other is not updated yet.

The script prints the ids it stamped; never run it just to make the test pass. Whitespace-only edits do not change a hash, and running the script twice changes nothing.

### Checking content accuracy

When AWS changes something, or before a large content release:

1. **Blind solve.** Give two different models only the English stems and options (no key, no explanations), and let each answer every question. Any question where a solver disagrees with the key, or is unsure, is then checked against official AWS pages. The full run in November 2026 had 552/552 and 551/552 agreement; all 12 flagged questions were confirmed.
2. **Facts.** Check numbers, limits, dates and plan names in lessons and explanations against `docs.aws.amazon.com` / `aws.amazon.com`, and get a second opinion with a verbatim quote before changing anything.
3. **Everything else.** Have reviewers read all remaining text (lessons, explanations, glossary, service cards) and flag only statements they believe are wrong or outdated, then verify just those online.
4. **Record.** Add what you confirmed or fixed to `tests/facts.json`, with `checks` (1 or 2) and `result` (`confirmed`, `fixed` or `indirect`) saying how strong the evidence is. List only the pages the fact was actually checked on under `sources`, and give it a verbatim `quote` or a few `watch` terms copied from those pages, so the weekly watch can tell when the page changes. When a value changes (for example Lambda's timeout going from 15 to 30 minutes), add a `deny` rule for the old value.

There is no formatter. Keep the existing style of the file you edit.

## 6. Release checklist (in the PR)

- **Any change to a file in `FILES`** (code, styles, Vietnamese content, `i18n/vi/ui.js`, icons): bump `VERSION` in `sw.js`, then run `npm run sw:stamp`. Installed apps serve these files only from the versioned cache, so without a bump they never see the change; `tests/sw-stamp.test.js` fails when the files changed but `VERSION` did not. Edited more files after stamping, in a pull request whose `VERSION` is not released yet? Run `npm run sw:stamp -- --force`. A new or renamed file also goes into `FILES`. en/ja files under `i18n/` are fetched network-first, cached on demand and not listed.
- **Existing question ids:** never reorder, remove or re-key their options. Saved mock-exam answers store option indexes, and en/ja translations (network-first) can briefly be paired with an older cached app, so a reordered question would be scored against the wrong key. Fix a wrong option by editing its text, or retire the id and add a new one.
- **Content Security Policy:** `index.html` allows only the site's own scripts plus its one inline script by hash. Don't add inline `on…=` handlers or third-party scripts; if you edit the inline script, update its hash in the CSP meta tag (`tests/csp.test.js` prints it).
- **Changed question, lesson, glossary, service or quick summary text:** update `i18n/en` and `i18n/ja` for the same ids, then run `npm run i18n:stamp`.
- **New UI string:** add the key to all three `i18n/*/ui.js` files.
