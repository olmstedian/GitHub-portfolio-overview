import { formatDistanceToNow } from 'date-fns'
import type { LucideIcon } from 'lucide-react'
import { CircleAlert, Eye, GitFork, Star } from 'lucide-react'
import type { GitHubRepoSummary } from '../lib/githubClient'
import { Badge } from './ui/Badge'
import { Button } from './ui/Button'
import { Card, CardContent } from './ui/Card'

interface TopRepositoriesProps {
  repos?: GitHubRepoSummary[]
  isLoading?: boolean
  isError?: boolean
}

const skeletonKeys = ['repo-skeleton-a', 'repo-skeleton-b', 'repo-skeleton-c', 'repo-skeleton-d'] as const

export function TopRepositories({ repos, isLoading = false, isError = false }: TopRepositoriesProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {skeletonKeys.map((key) => (
          <Card
            key={key}
            className="border-slate-800/80 bg-slate-900/40 px-4 py-5"
          >
            <div className="space-y-3">
              <div className="h-5 w-40 animate-pulse rounded bg-slate-800/70" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-800/60" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-slate-800/50" />
              <div className="h-4 w-32 animate-pulse rounded bg-slate-800/70" />
            </div>
          </Card>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-6 text-sm text-rose-200">
        Unable to load repositories right now. Please try again later.
      </div>
    )
  }

  if (!repos?.length) {
    return (
      <div className="flex h-40 flex-col items-center justify-center text-sm text-slate-400">
        <p>No public repositories to showcase.</p>
        <p className="text-xs text-slate-500">Try searching for another profile.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {repos.map((repo) => {
        const lastPushed =
          repo.pushedAt && !Number.isNaN(new Date(repo.pushedAt).getTime())
            ? formatDistanceToNow(new Date(repo.pushedAt), { addSuffix: true })
            : null
        const latestCommitDate = repo.latestCommit?.committedDate
        const latestCommitTime = latestCommitDate
          ? formatDistanceToNow(new Date(latestCommitDate), { addSuffix: true })
          : null

        return (
          <Card
            key={repo.id}
            className="flex h-full flex-col border-slate-800/80 bg-slate-900/50 transition hover:border-sky-500/40 hover:bg-slate-900/80"
          >
            <CardContent className="flex flex-1 flex-col gap-4 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="inline-flex items-center gap-2 text-lg font-semibold text-sky-100">
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="transition hover:text-sky-300"
                    >
                      {repo.name}
                    </a>
                    {repo.primaryLanguage && (
                      <Badge className="border border-slate-800/80 bg-slate-800/40 text-xs text-slate-300">
                        {repo.primaryLanguage}
                      </Badge>
                    )}
                  </h3>
                  {repo.description && (
                    <p className="mt-2 text-sm text-slate-300">{repo.description}</p>
                  )}
                </div>
                <Button
                  variant="secondary"
                  className="border-slate-700/80 bg-slate-800/60 px-3 py-1.5 text-xs text-slate-200 hover:border-sky-500/60 hover:bg-slate-800"
                  onClick={() => window.open(repo.htmlUrl, '_blank')}
                >
                  View Repo
                </Button>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs text-slate-400 sm:grid-cols-4">
                <InfoPill icon={Star} value={repo.stargazersCount} label="Stars" />
                <InfoPill icon={GitFork} value={repo.forksCount} label="Forks" />
                <InfoPill icon={CircleAlert} value={repo.openIssuesCount} label="Open Issues" />
                <InfoPill icon={Eye} value={repo.watchersCount} label="Watchers" />
              </dl>

              <div className="flex flex-col gap-2 text-xs text-slate-500">
                {latestCommitTime && repo.latestCommit?.message && (
                  <div className="truncate">
                    <span className="text-slate-400">Latest commit:</span>{' '}
                    <span className="text-slate-300" title={repo.latestCommit.message}>
                      {repo.latestCommit.message}
                    </span>
                    <span className="text-slate-500"> · {latestCommitTime}</span>
                  </div>
                )}
                {lastPushed && (
                  <div>
                    <span className="text-slate-400">Last push:</span>{' '}
                    <span className="text-slate-300">{lastPushed}</span>
                  </div>
                )}
                {repo.topics?.length ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {repo.topics.slice(0, 6).map((topic) => (
                      <span
                        key={`${repo.id}-${topic}`}
                        className="rounded-full border border-slate-800/80 bg-slate-900/60 px-2 py-1 text-[0.65rem] uppercase tracking-wide text-slate-400"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

function InfoPill({ icon: Icon, value, label }: { icon: LucideIcon; value: number; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-800/60 bg-slate-900/50 px-3 py-2">
      <span className="rounded-full border border-slate-800/60 bg-slate-900/60 p-1 text-slate-400">
        <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
      </span>
      <div>
        <div className="text-sm font-medium tabular-nums text-slate-200">
          {value.toLocaleString()}
        </div>
        <div className="uppercase tracking-wide text-[0.6rem] text-slate-500">{label}</div>
      </div>
    </div>
  )
}


