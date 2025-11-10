import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import type { ChartData } from 'chart.js'
import type { ActivityItem } from '../../lib/githubClient'
import { chartPalette } from '../../lib/chartConfig'
import { cn } from '../../lib/utils'
import { aggregateActivity } from './activityAggregator'

interface ActivityChartProps {
  data?: ActivityItem[]
  isLoading?: boolean
  className?: string
}

export function ActivityChart({ data, isLoading = false, className }: ActivityChartProps) {
  const aggregated = useMemo(() => aggregateActivity(data), [data])
  const hasData = aggregated.length > 0

  const chartData = useMemo<ChartData<'bar'>>(
    () => ({
      labels: aggregated.map((item) => item.label),
      datasets: [
        {
          label: 'Events',
          data: aggregated.map((item) => item.eventCount),
          backgroundColor: chartPalette[0],
          borderRadius: 12,
          borderSkipped: false,
        },
        {
          label: 'Commits',
          data: aggregated.map((item) => item.commits),
          backgroundColor: chartPalette[1],
          borderRadius: 12,
          borderSkipped: false,
        },
      ],
    }),
    [aggregated],
  )

  if (isLoading) {
    return (
      <div className={cn('flex h-64 flex-col justify-between gap-4', className)}>
        {[...Array(4)].map((_, index) => (
          <div
            key={`activity-skeleton-${index}`}
            className="h-full animate-pulse rounded-lg bg-slate-800/60"
          />
        ))}
      </div>
    )
  }

  if (!hasData) {
    return (
      <div
        className={cn(
          'flex h-64 flex-col items-center justify-center gap-2 text-sm text-slate-400',
          className,
        )}
      >
        <span>No public activity available.</span>
        <span className="text-xs text-slate-500">
          Try expanding the lookback window or loading a different profile.
        </span>
      </div>
    )
  }

  return (
    <div className={cn('h-64 w-full', className)}>
      <Bar
        data={chartData}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index' as const, intersect: false },
          plugins: {
            legend: {
              position: 'bottom' as const,
              labels: {
                color: '#cbd5f5',
                usePointStyle: true,
                padding: 16,
              },
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const label = context.dataset.label ?? ''
                  const value = context.parsed.y ?? 0
                  return `${label}: ${value}`
                },
              },
            },
          },
          scales: {
            x: {
              ticks: {
                color: '#94a3b8',
              },
              grid: {
                color: 'rgba(148, 163, 184, 0.1)',
              },
            },
            y: {
              ticks: {
                color: '#94a3b8',
                precision: 0,
                stepSize: 1,
              },
              grid: {
                color: 'rgba(148, 163, 184, 0.1)',
              },
              beginAtZero: true,
            },
          },
        }}
      />
    </div>
  )
}


