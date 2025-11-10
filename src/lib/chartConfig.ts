import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js'

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
)

export const chartPalette = [
  '#38bdf8',
  '#14b8a6',
  '#f59e0b',
  '#f97316',
  '#e879f9',
  '#94a3b8',
  '#22d3ee',
  '#60a5fa',
  '#fda4af',
  '#34d399',
]


