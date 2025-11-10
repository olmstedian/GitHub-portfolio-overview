import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { useGitHubOverview } from '../hooks/useGitHubStats'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card'
import { Alert } from '../components/feedback/Alert'
import { Badge } from '../components/ui/Badge'
import { LanguageUsageChart } from '../components/charts/LanguageUsageChart'
import { ActivityChart } from '../components/charts/ActivityChart'
import { TopRepositories } from '../components/TopRepositories'

const DEFAULT_USERNAME = 'octocat'

const summaryLabels = {
  totalStars: 'Total Stars',
  totalForks: 'Total Forks',
  recentCommits: 'Recent Commits (30d)',
  followers: 'Followers',
} as const

export function OverviewPage() {
  const [usernameInput, setUsernameInput] = useState(DEFAULT_USERNAME)
  const [activeUsername, setActiveUsername] = useState(DEFAULT_USERNAME)
  const [token, setToken] = useState('')
  const [showTokenField, setShowTokenField] = useState(false)

  const overview = useGitHubOverview({
    username: activeUsername,
    token: token.trim() ? token.trim() : undefined,
    repoLimit: 6,
    activityLimit: 30,
  })

  const summaryMetrics = useMemo(() => {
    const totalStars =
      overview.topRepos.data?.reduce((acc, repo) => acc + repo.stargazersCount, 0) ?? 0
    const totalForks =
      overview.topRepos.data?.reduce((acc, repo) => acc + repo.forksCount, 0) ?? 0
    const recentCommits =
      overview.activity.data?.reduce((acc, item) => {
        if (item.type === 'PushEvent') {
          return acc + (item.metadata?.commitCount ?? 0)
        }
        return acc
      }, 0) ?? 0
    const followers = overview.user.data?.followers ?? 0

    return { totalStars, totalForks, recentCommits, followers }
  }, [overview])

  const isLoading = overview.isLoading && !overview.isError

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = usernameInput.trim()
    if (!trimmed || trimmed === activeUsername) return
    setActiveUsername(trimmed)
  }

  const lastUpdated = overview.user.data?.updatedAt
    ? formatDistanceToNow(new Date(overview.user.data.updatedAt), { addSuffix: true })
    : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 pb-16 pt-12">
        <header className="flex flex-col gap-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-8 shadow-[0_40px_120px_-60px_rgba(56,189,248,0.35)] sm:p-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <Badge className="border-sky-400/40 bg-sky-500/10 text-sky-100">
                Live GitHub Insights
              </Badge>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Portfolio Overview Dashboard
              </h1>
              <p className="mt-3 max-w-2xl text-base text-slate-300">
                Search any GitHub username to explore their top repositories, language
                trends, and public activity. Perfect for profiling collaborators or sharing
                your own highlights.
              </p>
            </div>
            <Button
              variant="secondary"
              className="w-full max-w-fit border-sky-500/40 bg-sky-500/10 text-sky-100 hover:border-sky-400 hover:bg-sky-400/20"
              onClick={() =>
                window.open('https://github.com/olmstedian/portfolio-overview', '_blank')
              }
            >
              View Source on GitHub
            </Button>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 md:flex-row">
            <div className="flex-1">
              <label htmlFor="username" className="sr-only">
                GitHub username
              </label>
              <Input
                id="username"
                value={usernameInput}
                onChange={(event) => setUsernameInput(event.target.value)}
                placeholder="Enter GitHub username (e.g. gaearon)"
                autoComplete="off"
              />
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="ghost"
                className="text-slate-400 hover:text-slate-100"
                onClick={() => setShowTokenField((prev) => !prev)}
              >
                {showTokenField ? 'Hide Token' : 'Use Personal Token'}
              </Button>
              <Button type="submit" disabled={!usernameInput.trim() || isLoading}>
                {isLoading ? 'Loading…' : 'Load Overview'}
              </Button>
            </div>
          </form>
          {showTokenField && (
            <div className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900/40 p-4 md:flex-row md:items-center">
              <div className="flex-1">
                <label htmlFor="token" className="sr-only">
                  Optional GitHub token
                </label>
                <Input
                  id="token"
                  placeholder="Optional GitHub personal access token"
                  value={token}
                  onChange={(event) => setToken(event.target.value)}
                  autoComplete="off"
                  type="password"
                />
              </div>
              <p className="text-xs text-slate-400 md:max-w-xs">
                tokens are stored locally in-memory and help increase API rate limits when
                exploring many profiles.
              </p>
            </div>
          )}
        </header>

        {overview.isError && (
          <Alert variant="error">
            {overview.user.error?.message ?? 'Unable to load GitHub data. Please try again.'}
          </Alert>
        )}

        <main className="flex flex-col gap-8 pb-10">
          <section className="grid gap-6 lg:grid-cols-[320px,1fr]">
            <Card className="border-slate-800/80 bg-slate-900/70">
              <CardContent className="flex flex-col items-center gap-4 py-8 text-center sm:flex-row sm:text-left">
                {overview.user.data ? (
                  <>
                    <img
                      src={overview.user.data.avatarUrl}
                      alt={overview.user.data.name ?? overview.user.data.login}
                      className="h-24 w-24 rounded-full border border-slate-700 object-cover shadow-lg"
                    />
                    <div className="space-y-2">
                      <div>
                        <p className="text-lg font-semibold text-white">
                          {overview.user.data.name ?? overview.user.data.login}
                        </p>
                        <p className="text-sm text-slate-400">@{overview.user.data.login}</p>
                      </div>
                      {overview.user.data.bio && (
                        <p className="text-sm text-slate-300">{overview.user.data.bio}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                        {overview.user.data.company && <span>{overview.user.data.company}</span>}
                        {overview.user.data.location && <span>{overview.user.data.location}</span>}
                        {overview.user.data.blog && (
                          <a
                            className="text-sky-300 hover:text-sky-200"
                            href={overview.user.data.blog.startsWith('http') ? overview.user.data.blog : `https://${overview.user.data.blog}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Website
                          </a>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-4 sm:items-start">
                    <div className="h-24 w-24 animate-pulse rounded-full bg-slate-800" />
                    <div className="space-y-3">
                      <div className="h-4 w-40 animate-pulse rounded bg-slate-800" />
                      <div className="h-4 w-32 animate-pulse rounded bg-slate-800" />
                      <div className="h-3 w-48 animate-pulse rounded bg-slate-800" />
                    </div>
                  </div>
                )}
              </CardContent>
              {lastUpdated && (
                <div className="border-t border-slate-800/80 px-6 py-3 text-xs text-slate-500">
                  Profile updated {lastUpdated}
                </div>
              )}
            </Card>

            <div className="grid gap-4 sm:grid-cols-2">
              {Object.entries(summaryMetrics).map(([key, value]) => (
                <Card key={key} className="border-slate-800/80 bg-slate-900/70">
                  <CardHeader className="border-none pb-2">
                    <CardDescription className="uppercase tracking-[0.2em] text-slate-500">
                      {summaryLabels[key as keyof typeof summaryLabels]}
                    </CardDescription>
                    <CardTitle className="text-3xl font-semibold text-white">
                      {overview.isLoading ? (
                        <span className="h-9 w-24 animate-pulse rounded bg-slate-800" />
                      ) : (
                        value.toLocaleString()
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 text-xs text-slate-500">
                    {key === 'recentCommits'
                      ? 'Commits pushed in the last 30 public events'
                      : key === 'totalStars'
                      ? 'Sum of stars across highlighted repositories'
                      : key === 'totalForks'
                      ? 'Aggregated forks for top repositories'
                      : 'Public follower count'}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[minmax(0,3fr),minmax(0,2fr)]">
            <Card className="border-slate-800/80 bg-slate-900/70">
              <CardHeader>
                <CardTitle>Language Usage</CardTitle>
                <CardDescription className="text-slate-400">
                  Breakdown of language usage across recent repositories.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <LanguageUsageChart
                  data={overview.languages.data}
                  isLoading={overview.languages.isLoading && !overview.languages.isError}
                />
              </CardContent>
            </Card>
            <Card className="border-slate-800/80 bg-slate-900/70">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription className="text-slate-400">
                  Latest public GitHub events.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <ActivityChart
                  data={overview.activity.data}
                  isLoading={overview.activity.isLoading && !overview.activity.isError}
                />
              </CardContent>
            </Card>
          </section>

          <section>
            <Card className="border-slate-800/80 bg-slate-900/70">
              <CardHeader>
                <CardTitle>Top Repositories</CardTitle>
                <CardDescription className="text-slate-400">
                  Highlighted projects ranked by stars.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <TopRepositories
                  repos={overview.topRepos.data}
                  isLoading={overview.topRepos.isLoading && !overview.topRepos.isError}
                  isError={overview.topRepos.isError}
                />
              </CardContent>
            </Card>
          </section>
        </main>
      </div>
    </div>
  )
}


