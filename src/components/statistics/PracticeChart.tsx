import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatTime } from '../timer/solveSessions'
import { distribution, type PracticePoint } from './practiceStats'

const axis = { fill: 'var(--color-cube-muted)', fontSize: 12 }
const tooltipStyle = {
  backgroundColor: 'var(--color-cube-panel)',
  borderColor: 'var(--color-cube-control)',
  color: 'var(--color-cube-ink)',
  borderRadius: 'var(--radius-control)',
  fontSize: '0.8125rem',
}

type PracticeChartProps = {
  points: PracticePoint[]
  kind: 'single' | 'rolling' | 'distribution'
  compact?: boolean
}

export default function PracticeChart({ points, kind, compact = false }: PracticeChartProps) {
  const bins = kind === 'distribution' ? distribution(points) : []
  const height = compact ? 200 : 250
  if (kind === 'distribution') {
    if (!bins.length) return <ChartEmpty>No finished solves to group.</ChartEmpty>
    return (
      <ResponsiveContainer width="100%" height={height} minWidth={0}>
        <BarChart data={bins} accessibilityLayer>
          <CartesianGrid vertical={false} stroke="var(--color-cube-rule)" />
          <XAxis dataKey="label" tick={axis} tickLine={false} />
          <YAxis allowDecimals={false} width={35} tick={axis} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} itemStyle={axis} cursor={{ fill: 'var(--color-cube-hover)' }} />
          <Bar dataKey="solves" name="Solves" fill="var(--color-cube-accent)" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    )
  }

  const rolling = kind === 'rolling'
  if (!points.some(point => rolling ? point.ao5 !== null || point.ao12 !== null : point.single !== null)) {
    return <ChartEmpty>{rolling ? 'Complete five attempts in one session to start tracking rolling averages.' : 'Record a finished solve to see your trend.'}</ChartEmpty>
  }
  return (
    <ResponsiveContainer width="100%" height={height} minWidth={0}>
      <LineChart data={points} margin={{ top: 10, right: 14, bottom: 3, left: 0 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke="var(--color-cube-rule)" />
        <XAxis dataKey="attempt" tick={axis} tickLine={false} allowDecimals={false} />
        <YAxis domain={['auto', 'auto']} width={58} tick={axis} tickLine={false} tickFormatter={value => `${value} s`} />
        <Tooltip
          contentStyle={tooltipStyle}
          itemStyle={axis}
          labelFormatter={value => `Attempt ${value}`}
          formatter={value => typeof value === 'number' ? formatTime(Math.round(value * 1000)) : '—'}
        />
        {rolling ? <>
          <Legend wrapperStyle={{ fontSize: '0.8125rem' }} />
          <Line dataKey="ao5" name="ao5" stroke="var(--color-cube-accent)" strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
          <Line dataKey="ao12" name="ao12" stroke="var(--color-cube-chart-secondary)" strokeWidth={2} strokeDasharray="5 3" dot={{ r: 2 }} isAnimationActive={false} />
        </> : <Line dataKey="single" name="Solve time" stroke="var(--color-cube-accent)" strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />}
      </LineChart>
    </ResponsiveContainer>
  )
}

function ChartEmpty({ children }: { children: string }) {
  return <p className="border-t border-cube-rule py-8 text-sm text-cube-muted">{children}</p>
}
