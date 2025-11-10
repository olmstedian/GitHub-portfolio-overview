import { describe, expect, it } from 'vitest'
import { aggregateActivity } from './activityAggregator'
import type { ActivityItem } from '../../lib/githubClient'

function createActivity(overrides: Partial<ActivityItem>): ActivityItem {
  return {
    id: '1',
    type: 'PushEvent',
    createdAt: new Date().toISOString(),
    repoName: 'example/repo',
    repoUrl: 'https://github.com/example/repo',
    summary: 'Pushed commits',
    metadata: { commitCount: 2 },
    ...overrides,
  }
}

describe('aggregateActivity', () => {
  it('groups events by day and sums commit metadata', () => {
    const today = new Date()
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)

    const data: ActivityItem[] = [
      createActivity({ id: 'a', createdAt: today.toISOString(), metadata: { commitCount: 3 } }),
      createActivity({ id: 'b', createdAt: today.toISOString(), metadata: { commitCount: 1 } }),
      createActivity({ id: 'c', createdAt: yesterday.toISOString(), metadata: { commitCount: 5 } }),
      createActivity({ id: 'd', createdAt: yesterday.toISOString(), type: 'IssuesEvent', metadata: {} }),
    ]

    const aggregated = aggregateActivity(data, 7)

    expect(aggregated).toHaveLength(2)
    const first = aggregated.find((item) => item.eventCount === 2 && item.commits === 4)
    expect(first).toBeTruthy()
    const second = aggregated.find((item) => item.commits === 5)
    expect(second).toBeTruthy()
  })

  it('omits activity older than the requested window', () => {
    const data: ActivityItem[] = [
      createActivity({
        id: 'recent',
        createdAt: new Date().toISOString(),
      }),
      createActivity({
        id: 'old',
        createdAt: new Date('2000-01-01').toISOString(),
      }),
    ]

    const aggregated = aggregateActivity(data, 7)

    expect(aggregated).toHaveLength(1)
    expect(aggregated[0].eventCount).toBe(1)
  })
})


