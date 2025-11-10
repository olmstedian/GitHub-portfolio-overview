import { useMemo } from 'react'
import { useQueries, useQuery } from '@tanstack/react-query'
import type { UseQueryOptions, UseQueryResult } from '@tanstack/react-query'
import type {
  ActivityItem,
  GitHubRepoSummary,
  GitHubUserProfile,
  LanguageUsageStat,
} from '../lib/githubClient'
import {
  fetchLanguageUsage,
  fetchRecentActivity,
  fetchTopRepositories,
  fetchUserProfile,
} from '../lib/githubClient'

export interface GitHubQueryParams {
  username: string
  token?: string
}

type QueryKey = readonly unknown[]

type BaseQueryOptions<TData, TQueryKey extends QueryKey> = Omit<
  UseQueryOptions<TData, Error, TData, TQueryKey>,
  'queryKey' | 'queryFn' | 'enabled'
> & {
  enabled?: boolean
}

function resolveEnabled(username: string, enabled?: boolean) {
  if (typeof enabled === 'boolean') {
    return enabled && username.trim().length > 0
  }
  return username.trim().length > 0
}

export function useGitHubUser(
  { username, token }: GitHubQueryParams,
  options?: BaseQueryOptions<GitHubUserProfile, ['github', 'user', string]>,
): UseQueryResult<GitHubUserProfile, Error> {
  const queryKey: ['github', 'user', string] = ['github', 'user', username]

  return useQuery({
    ...options,
    queryKey,
    queryFn: () => fetchUserProfile(username, { token }),
    enabled: resolveEnabled(username, options?.enabled),
    staleTime: options?.staleTime ?? 1000 * 60 * 5,
  })
}

export interface UseTopRepositoriesOptions
  extends BaseQueryOptions<GitHubRepoSummary[], ['github', 'repos', string, number]> {
  limit?: number
}

export function useTopRepositories(
  { username, token }: GitHubQueryParams,
  { limit = 6, ...options }: UseTopRepositoriesOptions = {},
): UseQueryResult<GitHubRepoSummary[], Error> {
  const queryKey: ['github', 'repos', string, number] = ['github', 'repos', username, limit]

  return useQuery({
    ...options,
    queryKey,
    queryFn: () => fetchTopRepositories(username, limit, { token }),
    enabled: resolveEnabled(username, options.enabled),
    placeholderData: (options.placeholderData ?? []) as GitHubRepoSummary[],
  })
}

export function useLanguageUsage(
  { username, token }: GitHubQueryParams,
  options?: BaseQueryOptions<LanguageUsageStat[], ['github', 'languages', string]>,
): UseQueryResult<LanguageUsageStat[], Error> {
  const queryKey: ['github', 'languages', string] = ['github', 'languages', username]

  return useQuery({
    ...options,
    queryKey,
    queryFn: () => fetchLanguageUsage(username, { token }),
    enabled: resolveEnabled(username, options?.enabled),
    placeholderData: (options?.placeholderData ?? []) as LanguageUsageStat[],
  })
}

export interface UseRecentActivityOptions
  extends BaseQueryOptions<ActivityItem[], ['github', 'activity', string, number]> {
  limit?: number
}

export function useRecentActivity(
  { username, token }: GitHubQueryParams,
  { limit = 20, ...options }: UseRecentActivityOptions = {},
): UseQueryResult<ActivityItem[], Error> {
  const queryKey: ['github', 'activity', string, number] = [
    'github',
    'activity',
    username,
    limit,
  ]

  return useQuery({
    ...options,
    queryKey,
    queryFn: () => fetchRecentActivity(username, { token }, limit),
    enabled: resolveEnabled(username, options.enabled),
    placeholderData: (options.placeholderData ?? []) as ActivityItem[],
  })
}

export interface GitHubOverviewResult {
  user: UseQueryResult<GitHubUserProfile, Error>
  topRepos: UseQueryResult<GitHubRepoSummary[], Error>
  languages: UseQueryResult<LanguageUsageStat[], Error>
  activity: UseQueryResult<ActivityItem[], Error>
  isLoading: boolean
  isError: boolean
  isSuccess: boolean
}

export interface GitHubOverviewParams extends GitHubQueryParams {
  repoLimit?: number
  activityLimit?: number
}

export function useGitHubOverview({
  username,
  token,
  repoLimit = 6,
  activityLimit = 20,
}: GitHubOverviewParams): GitHubOverviewResult {
  const enabled = resolveEnabled(username)

  const [user, topRepos, languages, activity] = useQueries({
    queries: [
      {
        queryKey: ['github', 'user', username],
        queryFn: () => fetchUserProfile(username, { token }),
        enabled,
        staleTime: 1000 * 60 * 5,
      },
      {
        queryKey: ['github', 'repos', username, repoLimit],
        queryFn: () => fetchTopRepositories(username, repoLimit, { token }),
        enabled,
        placeholderData: [] as GitHubRepoSummary[],
      },
      {
        queryKey: ['github', 'languages', username],
        queryFn: () => fetchLanguageUsage(username, { token }),
        enabled,
        placeholderData: [] as LanguageUsageStat[],
      },
      {
        queryKey: ['github', 'activity', username, activityLimit],
        queryFn: () => fetchRecentActivity(username, { token }, activityLimit),
        enabled,
        placeholderData: [] as ActivityItem[],
      },
    ],
  }) as [
    UseQueryResult<GitHubUserProfile, Error>,
    UseQueryResult<GitHubRepoSummary[], Error>,
    UseQueryResult<LanguageUsageStat[], Error>,
    UseQueryResult<ActivityItem[], Error>,
  ]

  const aggregate = useMemo(
    () => ({
      isLoading:
        user.isLoading || topRepos.isLoading || languages.isLoading || activity.isLoading,
      isError:
        user.isError || topRepos.isError || languages.isError || activity.isError,
      isSuccess:
        user.isSuccess && topRepos.isSuccess && languages.isSuccess && activity.isSuccess,
    }),
    [user, topRepos, languages, activity],
  )

  return {
    user,
    topRepos,
    languages,
    activity,
    ...aggregate,
  }
}


