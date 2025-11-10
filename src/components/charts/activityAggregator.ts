import { format } from 'date-fns'
import type { ActivityItem } from '../../lib/githubClient'

export interface AggregatedActivity {
  key: string
  label: string
  eventCount: number
  commits: number
}

export function aggregateActivity(data: ActivityItem[] = [], days = 14): AggregatedActivity[] {
  const buckets = new Map<string, AggregatedActivity>()

  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000

  data.forEach((item) => {
    if (!item.createdAt) return
    const timestamp = new Date(item.createdAt).getTime()
    if (Number.isNaN(timestamp) || timestamp < cutoff) return

    const date = new Date(timestamp)
    const key = format(date, 'yyyy-MM-dd')
    const label = format(date, 'MMM d')
    const existing = buckets.get(key)

    const commitCount = item.metadata?.commitCount ?? (item.type === 'PushEvent' ? 1 : 0)

    if (existing) {
      existing.eventCount += 1
      existing.commits += commitCount
    } else {
      buckets.set(key, {
        key,
        label,
        eventCount: 1,
        commits: commitCount,
      })
    }
  })

  return Array.from(buckets.values()).sort((a, b) => a.key.localeCompare(b.key))
}


