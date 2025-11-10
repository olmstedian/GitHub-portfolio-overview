/// <reference types="vitest" />

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1]
const isGitHubPages = process.env.GITHUB_PAGES === 'true'
const baseFromEnv = process.env.BASE_PATH

const derivedBase =
  isGitHubPages && repoName && !repoName.endsWith('.github.io') ? `/${repoName}/` : '/'

// https://vite.dev/config/
export default defineConfig({
  base: baseFromEnv ?? (isGitHubPages ? derivedBase : '/'),
  plugins: [react()],
  // @ts-expect-error - Vitest extends Vite config with the `test` field at runtime
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.ts',
  },
})
