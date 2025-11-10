# Portfolio Overview Dashboard

Single-page dashboard that surfaces live GitHub insights for any public username. Enter a profile to explore their top repositories, language usage, and recent public activity—all fetched client-side via the GitHub REST API.

## Features

- Username search with optional personal access token to unlock higher rate limits
- Profile overview with key stats, bio, badges, and curated summary metrics
- Top repositories grid with stars, forks, topics, and latest commit context
- Language usage doughnut chart across recent repositories
- Recent activity bar chart summarising pushes and commits over time
- React Query caching, loading states, and error handling baked in

## Tech Stack

- [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [@octokit/rest](https://github.com/octokit/octokit.js) for GitHub REST API calls
- [TanStack Query](https://tanstack.com/query/latest) for data fetching and caching
- [Chart.js](https://www.chartjs.org/) with [react-chartjs-2](https://react-chartjs-2.js.org/) for visualizations
- [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) for unit tests

## Getting Started

```bash
pnpm install
pnpm dev
```

The dev server runs on [http://localhost:5173](http://localhost:5173) by default.

### Optional: Increase GitHub Rate Limits

Unauthenticated requests are capped at 60/hour per IP. Create a [classic personal access token](https://github.com/settings/tokens) with no scopes and either:

- Paste it into the dashboard’s “Use Personal Token” field (stored in-memory only), or
- Add it to a `.env.local` file:

  ```bash
  VITE_GITHUB_TOKEN=ghp_exampleToken
  ```

## Testing

```bash
pnpm test
```

Vitest runs in a JSDOM environment and covers query aggregation plus chart helpers.

## Deployment (GitHub Pages)

1. Enable GitHub Pages for the repository (Settings → Pages → Build and deployment → GitHub Actions).
2. Push to `main`. The included workflow at `.github/workflows/deploy.yml` installs deps, runs tests, builds the site, and publishes the `dist` artifact.

### How the build config works

- The Vite `base` path is derived from GitHub environment variables during the workflow (`GITHUB_PAGES=true`). Repository sites deploy under `/<repo-name>/`, while `username.github.io` sites stay at `/`.
- For local validation of the Pages build output (replace `owner/repo` as needed):

  ```bash
  GITHUB_PAGES=true GITHUB_REPOSITORY=owner/repo pnpm build
  pnpm preview
  ```

If you rename the repository, no additional configuration is required—Vite will detect the repo name automatically at build time.

## Additional Commands

- `pnpm lint` – run ESLint
- `pnpm preview` – serve the production build locally

## Notes & Limitations

- Only public GitHub data is surfaced. Private metrics would require a server-side proxy.
- Language stats sample the 30 most recently pushed, non-fork repositories to stay within rate limits.
- Recent activity aggregates the last 30 public events and highlights commit-heavy updates.
