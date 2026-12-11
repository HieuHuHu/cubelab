export default function MetricStrip({ label, metrics }: { label: string; metrics: [string, string][] }) {
  return (
    <dl aria-label={label} className="grid grid-cols-2 gap-px border-y border-cube-rule bg-cube-rule sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
      {metrics.map(([name, value]) => (
        <div key={name} className="min-w-0 bg-cube-base px-3 py-3 sm:px-4">
          <dt className="text-sm text-cube-muted">{name}</dt>
          <dd className="mt-1 font-data text-xl font-medium tabular-nums wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
