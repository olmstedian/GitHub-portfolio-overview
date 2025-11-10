import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import { useGitHubOverview } from './useGitHubStats'
import * as githubClient from '../lib/githubClient'
import type {
  GitHubRepoSummary,
  GitHubUserProfile,
  ActivityItem,
  LanguageUsageStat,
} from '../lib/githubClient'

vi.mock('../lib/githubClient', () => ({
  fetchUserProfile: vi.fn(),
  fetchTopRepositories: vi.fn(),
  fetchLanguageUsage: vi.fn(),
  fetchRecentActivity: vi.fn(),
}))

const mockedClient = {
  fetchUserProfile: vi.mocked(githubClient.fetchUserProfile),
  fetchTopRepositories: vi.mocked(githubClient.fetchTopRepositories),
  fetchLanguageUsage: vi.mocked(githubClient.fetchLanguageUsage),
  fetchRecentActivity: vi.mocked(githubClient.fetchRecentActivity),
}

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
    },
  })

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('useGitHubOverview', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedClient.fetchUserProfile.mockResolvedValue({
      id: 1,
      login: 'octocat',
      name: 'The Octocat',
      avatarUrl: '',
      bio: null,
      location: null,
      company: null,
      followers: 10,
      following: 5,
      publicRepos: 2,
      publicGists: 1,
      htmlUrl: '',
      blog: null,
      twitterUsername: null,
      createdAt: '',
      updatedAt: '',
    } satisfies GitHubUserProfile)

    mockedClient.fetchTopRepositories.mockResolvedValue([
      {
        id: 11,
        name: 'hello-world',
        fullName: 'octocat/hello-world',
        description: 'Hello world example',
        htmlUrl: 'https://github.com/octocat/hello-world',
        homepage: null,
        stargazersCount: 42,
        forksCount: 10,
        openIssuesCount: 1,
        watchersCount: 50,
        primaryLanguage: 'TypeScript',
        topics: ['example'],
        pushedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        defaultBranch: 'main',
        latestCommit: {
          sha: 'abc123',
          message: 'Initial commit',
          url: '',
          authorName: 'octocat',
          committedDate: new Date().toISOString(),
        },
      },
    ] satisfies GitHubRepoSummary[])

    mockedClient.fetchLanguageUsage.mockResolvedValue([
      { language: 'TypeScript', bytes: 100, percentage: 100 },
    ] satisfies LanguageUsageStat[])

    mockedClient.fetchRecentActivity.mockResolvedValue([
      {
        id: 'evt1',
        type: 'PushEvent',
        createdAt: new Date().toISOString(),
        repoName: 'octocat/hello-world',
        repoUrl: 'https://github.com/octocat/hello-world',
        summary: 'Pushed commits',
        metadata: { commitCount: 3 },
      },
    ] satisfies ActivityItem[])
  })

  it('returns GitHub overview data when queries succeed', async () => {
    const wrapper = createWrapper()

    const { result } = renderHook(
      () =>
        useGitHubOverview({
          username: 'octocat',
          repoLimit: 3,
          activityLimit: 10,
        }),
      { wrapper },
    )

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.user.data?.login).toBe('octocat')
    expect(result.current.topRepos.data?.[0].stargazersCount).toBe(42)
    expect(result.current.languages.data?.[0].language).toBe('TypeScript')
    expect(result.current.activity.data?.[0].metadata?.commitCount).toBe(3)
  })

  it('disables queries when username is empty', async () => {
    const wrapper = createWrapper()

    const { result } = renderHook(
      () =>
        useGitHubOverview({
          username: '   ',
        }),
      { wrapper },
    )

    expect(result.current.user.fetchStatus).toBe('idle')
    expect(mockedClient.fetchUserProfile).not.toHaveBeenCalled()
  })
})


