# Contributing

Thanks for taking the time to contribute! This project is a Vite + React dashboard that surfaces GitHub profile insights. The guidelines below keep the repository consistent and easy to maintain.

## Prerequisites

- Node.js 20.x
- `pnpm` ≥ 9 (`npm install -g pnpm`)

Install dependencies after cloning:

```bash
pnpm install
```

## Development Workflow

1. Create a feature branch off `main`.
2. Run the dev server while you work:

   ```bash
   pnpm dev
   ```

3. Add tests or update existing ones where relevant.
4. Ensure the test suite and build succeed:

   ```bash
   pnpm test
   pnpm build
   ```

5. Format and lint (optional but encouraged):

   ```bash
   pnpm lint
   ```

6. Commit using clear, conventional commit messages.

## Testing

- `pnpm test` runs Vitest in JSDOM.
- `pnpm build` ensures TypeScript types are sound and the production bundle compiles.

## Pull Requests

- Keep PRs focused; small, logical changes are easier to review.
- Link related issues or discussions when possible.
- Describe what changed, why, and include screenshots for UI updates.

## Reporting Issues

When filing an issue, include:

- A concise description of the problem.
- Steps to reproduce.
- Expected vs. actual behavior.
- Environment details (OS, browser, Node.js version).

## Security

Please do not publicly file security vulnerabilities. Instead, reach out privately to the repository maintainer so the issue can be resolved responsibly.

## Code Style

- Follow existing component patterns (functional components, hooks, Tailwind for styling).
- Prefer type-only imports to keep compatibility with `verbatimModuleSyntax`.
- Use descriptive names and keep functions small and composable.

## License

By contributing, you agree that your contributions will be licensed under the repository’s license (see `LICENSE` if present).

Thanks again for helping improve the Portfolio Overview Dashboard! Your contributions make the project better for everyone.
