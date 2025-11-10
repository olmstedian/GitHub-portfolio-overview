import type { ChartData } from 'chart.js'
import { useMemo } from 'react'
import { Doughnut } from 'react-chartjs-2'
import type { LanguageUsageStat } from '../../lib/githubClient'
import { chartPalette } from '../../lib/chartConfig'
import { cn } from '../../lib/utils'

interface LanguageUsageChartProps {
  data?: LanguageUsageStat[]
  isLoading?: boolean
  className?: string
}

export function LanguageUsageChart({
  data,
  isLoading = false,
  className,
}: LanguageUsageChartProps) {
  const hasData = (data?.length ?? 0) > 0

  const chartData = useMemo<ChartData<'doughnut'>>(() => {
    const languages = data?.slice(0, chartPalette.length) ?? []

    return {
      labels: languages.map((item) => item.language),
      datasets: [
        {
          data: languages.map((item) => Number(item.percentage.toFixed(2))),
          backgroundColor: chartPalette.slice(0, languages.length),
          borderWidth: 0,
        },
      ],
    }
  }, [data])

  if (isLoading) {
    return (
      <div className={cn('flex h-64 flex-col items-center justify-center gap-4', className)}>
        <div className="h-40 w-40 animate-pulse rounded-full border-8 border-slate-800/80" />
        <div className="h-3 w-32 animate-pulse rounded bg-slate-800/80" />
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
        <span>No language data available.</span>
        <span className="text-xs text-slate-500">
          This user may not have public repositories with language statistics.
        </span>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col gap-6 lg:flex-row', className)}>
      <div className="mx-auto h-64 w-64 max-w-full">
        <Doughnut
          data={chartData}
          options={{
            plugins: {
              legend: {
                position: 'right',
                labels: {
                  color: '#e2e8f0',
                  boxWidth: 14,
                  boxHeight: 14,
                  padding: 12,
                  usePointStyle: true,
                },
              },
              tooltip: {
                callbacks: {
                  label: (context) =>
                    `${context.label}: ${context.parsed.toFixed(2)}% (${Number(
                      data?.[context.dataIndex]?.bytes ?? 0,
                    ).toLocaleString()} bytes)`,
                },
              },
            },
            responsive: true,
            maintainAspectRatio: false,
            cutout: '60%',
          }}
        />
      </div>
      <dl className="grid flex-1 gap-3 text-sm text-slate-300">
        {data
          ?.slice(0, chartPalette.length)
          .map((item, index) => (
            <div
              key={item.language}
              className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/50 px-3 py-2"
            >
              <div className="flex items-center gap-3">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: chartPalette[index] }}
                  aria-hidden
                />
                <dt>{item.language}</dt>
              </div>
              <dd className="tabular-nums text-slate-200">
                {item.percentage.toFixed(1)}%
              </dd>
            </div>
          ))}
      </dl>
    </div>
  )
}


