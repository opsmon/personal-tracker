# Tracker website

All website implementation and tooling live in this directory. The activity
logs remain in [`../content/`](../content/).

```text
src/components/          # Dashboard sections and activity cards
src/lib/                 # Shared catalog, filters and public URL handling
src/styles/              # Dashboard styles
src/generated/           # Generated JSON; ignored by Git
public/certificates/     # Original certificate PDFs, organized by year
scripts/                 # Data generation and isolated preview verification
tests/                   # Parser and browser tests, including Playwright config
package.json             # All npm commands and dependencies
package-lock.json
.nvmrc                   # Node.js version
vite.config.js
index.html
```

Dependencies, build output, caches and reports also stay here:
`node_modules/`, `dist/`, `.vite/`, `test-results/` and `playwright-report/` are
ignored by Git. CI uses `app/` as its working directory and publishes `app/dist/`.

## Development

Use Node.js 24 or newer (`nvm use`), then:

```bash
npm ci
npm run dev
```

Open <http://127.0.0.1:5173/personal-tracker/>. Markdown edits regenerate the
activity data automatically. Invalid dates, month headings or missing local
certificate files produce an error with the source file and line number.

## Updating the tracker

Edit `content/<year>/<category>.md` in the repository. Start a year with a
four-digit folder and logs named `books.md`, `courses.md`, `events.md` and
`webinars.md`. Begin each log with a year heading and use English month headings.
The newest year opens by default. Until its first entry the dashboard shows
archive folders with previous totals. Use `?year=2026` to link to a specific year.

Put certificates in `app/public/certificates/<year>/` and link them from the log
using a real repository-relative path, for example:

```markdown
- ML in production (22.10.2026) - Cloud.ru - [certificate](../../app/public/certificates/2026/Cloud.ru_Certificate_Sergey_Frolov_ML_in_Production_EN.pdf)
```

The link opens on GitHub and becomes `/personal-tracker/certificates/...` on the
website. Match the exact filename, including punctuation and capitalization.
PDFs are copied unchanged to the published site.

Courses include all learning programs I complete or intentionally work through:
personal growth, refreshing fundamentals, testing educational materials at
people's request, evaluating platforms, and keeping practical skills current.

## Verification and publishing

```bash
npm test
npm run build
npm run smoke
npx playwright install chromium
npm run test:browser
npm run preview
```

Run all commands above from `app/`. The build generates data automatically; `npm run data` also validates and
regenerates it independently. `npm run smoke` starts an isolated production
preview, checks built assets and every local PDF, and compares served PDF
SHA-256 checksums with the originals. Browser tests exercise search, filters,
keyboard focus, certificate links and a mobile viewport.

PRs run these checks and attach the verified static site, its candidate commit,
file checksums and a mobile screenshot as an Actions artifact. Only `main`
deploys to GitHub Pages, after validation; PRs never deploy to production.
Enable `Settings → Pages → GitHub Actions` for publishing.

The default deployment path is `/personal-tracker/`. For another host, set the
same `SITE_BASE_PATH` for build and preview:

```bash
SITE_BASE_PATH=/ npm run build
SITE_BASE_PATH=/ npm run preview
```

## Templates

The default view at `/personal-tracker/` uses a neutral book mark, centered layout and monochrome themes. The footer links to the original light design at [Classic view](https://opsmon.github.io/personal-tracker/classic/). Both paths also work under the configured `SITE_BASE_PATH`.

Edit the classic header, overview and styles in [classic/](classic/). Both entry points mount [App.svelte](src/App.svelte) and share the activity data, timeline, search, chart, glossary and certificates. Run the same dev and build commands for both views. The [previous portrait design](https://github.com/opsmon/personal-tracker/tree/be322e0e9d23246a325e49cb5f6593a71f74fcbd/app) remains available in Git history.
