import { Octokit } from '@octokit/rest'

const clientCache = new Map<string | undefined, Octokit>()

function getOctokit(token?: string) {
  let octokit = clientCache.get(token)

  if (!octokit) {
    octokit = new Octokit({
      auth: token ?? import.meta.env.VITE_GITHUB_TOKEN,
      userAgent: 'portfolio-overview-app',
      request: {
        fetch: (...args: Parameters<typeof fetch>) => fetch(...args),
      },
    })

    clientCache.set(token, octokit)
  }

  return octokit
}

export type GitHubAuthConfig = {
  token?: string
}

export interface GitHubUserProfile {
  id: number
  login: string
  name: string | null
  avatarUrl: string
  bio: string | null
  location: string | null
  company: string | null
  followers: number
  following: number
  publicRepos: number
  publicGists: number
  htmlUrl: string
  blog: string | null
  twitterUsername: string | null
  createdAt: string
  updatedAt: string
}

export interface RepoCommitSummary {
  sha: string
  message: string
  url: string
  authorName: string | null
  committedDate: string
}

export interface GitHubRepoSummary {
  id: number
  name: string
  fullName: string
  description: string | null
  htmlUrl: string
  homepage: string | null
  stargazersCount: number
  forksCount: number
  openIssuesCount: number
  watchersCount: number
  primaryLanguage: string | null
  topics: string[]
  pushedAt: string
  updatedAt: string
  defaultBranch: string
  latestCommit?: RepoCommitSummary
}

export interface LanguageUsageStat {
  language: string
  bytes: number
  percentage: number
}

export interface ActivityItem {
  id: string
  type: string
  createdAt: string
  repoName: string
  repoUrl: string
  summary: string
  metadata?: {
    commitCount?: number
    branch?: string
    action?: string
    number?: number
  }
}

type GitHubEventPayload = {
  ref?: string
  size?: number
  commits?: Array<Record<string, unknown>>
  action?: string
  number?: number
  ref_type?: string
  issue?: {
    number?: number
  }
}

type GitHubApiEvent = {
  id: string
  type?: string
  created_at?: string
  repo?: {
    name?: string
  }
  payload?: GitHubEventPayload
}

export async function fetchUserProfile(username: string, auth?: GitHubAuthConfig) {
  const octokit = getOctokit(auth?.token)

  const { data } = await octokit.rest.users.getByUsername({ username })

  const profile: GitHubUserProfile = {
    id: data.id,
    login: data.login,
    name: data.name,
    avatarUrl: data.avatar_url,
    bio: data.bio,
    location: data.location,
    company: data.company,
    followers: data.followers,
    following: data.following,
    publicRepos: data.public_repos,
    publicGists: data.public_gists,
    htmlUrl: data.html_url,
    blog: data.blog,
    twitterUsername: data.twitter_username ?? null,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  }

  return profile
}

function sanitizeCommitMessage(message?: string | null) {
  if (!message) return 'No commit message'
  const firstLine = message.split('\n')[0]
  return firstLine.trim().length > 0 ? firstLine.trim() : 'No commit message'
}

async function fetchLatestCommit(octokit: Octokit, owner: string, repo: string) {
  const { data } = await octokit.rest.repos.listCommits({
    owner,
    repo,
    per_page: 1,
  })

  if (!data.length) return undefined

  const commit = data[0]

  return {
    sha: commit.sha,
    message: sanitizeCommitMessage(commit.commit.message),
    url: commit.html_url,
    authorName: commit.commit.author?.name ?? commit.author?.login ?? null,
    committedDate: commit.commit.author?.date ?? commit.commit.committer?.date ?? '',
  }
}

export async function fetchTopRepositories(
  username: string,
  limit = 6,
  auth?: GitHubAuthConfig,
) {
  const octokit = getOctokit(auth?.token)

  const repositories = await octokit.paginate(octokit.rest.repos.listForUser, {
    username,
    per_page: 100,
    sort: 'pushed',
  })

  const sorted = repositories
    .filter((repo) => !repo.fork)
    .sort((a, b) => (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0))
    .slice(0, limit)

  const withCommits = await Promise.all(
    sorted.map(async (repo) => {
      const latestCommit = await fetchLatestCommit(octokit, username, repo.name).catch(() => undefined)
      const summary: GitHubRepoSummary = {
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        htmlUrl: repo.html_url,
        homepage: repo.homepage ?? null,
        stargazersCount: repo.stargazers_count ?? 0,
        forksCount: repo.forks_count ?? 0,
        openIssuesCount: repo.open_issues_count ?? 0,
        watchersCount: repo.watchers_count ?? 0,
        primaryLanguage: repo.language ?? null,
        topics: repo.topics ?? [],
        pushedAt: repo.pushed_at ?? '',
        updatedAt: repo.updated_at ?? '',
        defaultBranch: repo.default_branch ?? 'main',
        latestCommit,
      }
      return summary
    }),
  )

  return withCommits
}

export async function fetchLanguageUsage(
  username: string,
  auth?: GitHubAuthConfig,
  repoSampleSize = 30,
) {
  const octokit = getOctokit(auth?.token)

  const repositories = await octokit.paginate(octokit.rest.repos.listForUser, {
    username,
    per_page: 100,
    sort: 'pushed',
  })

  const sampled = repositories
    .filter((repo) => !repo.fork)
    .slice(0, repoSampleSize)

  const languageTotals = new Map<string, number>()

  const languageRequests = sampled.map((repo) =>
    octokit.rest.repos
      .listLanguages({
        owner: username,
        repo: repo.name,
      })
      .then((res) => res.data)
      .catch(() => ({} as Record<string, number>)),
  )

  const languageResults = await Promise.all(languageRequests)

  languageResults.forEach((languages) => {
    Object.entries(languages).forEach(([language, bytes]) => {
      languageTotals.set(language, (languageTotals.get(language) ?? 0) + bytes)
    })
  })

  const totalBytes = Array.from(languageTotals.values()).reduce((acc, bytes) => acc + bytes, 0)

  const stats: LanguageUsageStat[] = Array.from(languageTotals.entries())
    .map(([language, bytes]) => ({
      language,
      bytes,
      percentage: totalBytes > 0 ? (bytes / totalBytes) * 100 : 0,
    }))
    .sort((a, b) => b.bytes - a.bytes)

  return stats
}

function describeActivityEvent(event: GitHubApiEvent): string {
  const type = event.type ?? 'Event'
  const payload = event.payload ?? {}

  switch (type) {
    case 'PushEvent': {
      const branch = payload.ref?.split('/').pop()
      const commitCount = payload.size ?? payload.commits?.length ?? 0
      return `Pushed ${commitCount} commit${commitCount === 1 ? '' : 's'} to ${branch ?? 'a branch'}`
    }
    case 'PullRequestEvent': {
      const action = payload.action ?? 'updated'
      const prNumber = payload.number ? `#${payload.number}` : ''
      return `Pull request ${prNumber} ${action}`
    }
    case 'IssuesEvent': {
      const action = payload.action ?? 'updated'
      const issueNumber = payload.issue?.number ? `#${payload.issue.number}` : ''
      return `Issue ${issueNumber} ${action}`
    }
    case 'CreateEvent': {
      const refType = payload.ref_type ?? 'repository'
      const ref = payload.ref ?? ''
      return `Created ${refType}${ref ? ` ${ref}` : ''}`
    }
    case 'ForkEvent': {
      return 'Forked a repository'
    }
    case 'WatchEvent': {
      return 'Starred a repository'
    }
    default:
      return type.replace(/([a-z])([A-Z])/g, '$1 $2')
  }
}

export async function fetchRecentActivity(username: string, auth?: GitHubAuthConfig, limit = 20) {
  const octokit = getOctokit(auth?.token)

  const { data } = await octokit.rest.activity.listPublicEventsForUser({
    username,
    per_page: Math.min(limit, 100),
  })

  const events = data.slice(0, limit) as GitHubApiEvent[]

  const activity: ActivityItem[] = events.map((event) => {
    const metadata: ActivityItem['metadata'] = {}

    if (event.type === 'PushEvent') {
      const branch = event.payload?.ref?.split('/').pop()
      metadata.commitCount = event.payload?.size ?? event.payload?.commits?.length ?? 0
      metadata.branch = branch
    }

    if (event.type === 'PullRequestEvent') {
      metadata.action = event.payload?.action
      metadata.number = event.payload?.number
    }

    if (event.type === 'IssuesEvent') {
      metadata.action = event.payload?.action
      metadata.number = event.payload?.issue?.number
    }

    return {
      id: event.id,
      type: event.type ?? 'Event',
      createdAt: event.created_at ?? '',
      repoName: event.repo?.name ?? '',
      repoUrl: event.repo ? `https://github.com/${event.repo.name}` : '',
      summary: describeActivityEvent(event),
      metadata,
    }
  })

  return activity
}


