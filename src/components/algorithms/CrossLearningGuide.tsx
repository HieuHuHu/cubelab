import { ArrowDown, Eye, LocateFixed, Puzzle } from 'lucide-react'

const crossPrinciples = [
  {
    icon: Puzzle,
    title: 'Solve four white edges',
    description:
      'Build a cross by placing all four white edge pieces around the white center.',
  },
  {
    icon: LocateFixed,
    title: 'Match side centers',
    description:
      'Each cross edge must also match the center color on its adjacent side.',
  },
  {
    icon: ArrowDown,
    title: 'Keep it on the bottom',
    description:
      'Whenever possible, solve the cross on the bottom so the first two layers stay visible.',
  },
  {
    icon: Eye,
    title: 'Plan during inspection',
    description:
      'Trace the four edge pieces before starting and plan as much of the cross as you can.',
  },
]

function CrossLearningGuide() {
  return (
    <section
      aria-labelledby="cross-guide-title"
      className="rounded-lg border border-white/[0.08] bg-[#10141a] p-5 sm:p-7"
    >
      <div className="flex flex-col gap-3 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-400">
            CFOP · first step
          </p>
          <h2
            id="cross-guide-title"
            className="mt-2 text-xl font-semibold text-white"
          >
            Build the Cross intuitively
          </h2>
        </div>
        <span className="w-fit rounded border border-cyan-400/20 bg-cyan-400/[0.07] px-2.5 py-1 text-[11px] font-medium text-cyan-300">
          No fixed algorithm set
        </span>
      </div>

      <p className="mt-5 max-w-3xl text-sm leading-6 text-slate-400">
        The Cross is a planning skill, not a collection of cases to memorize.
        Focus on the four white edges and how they move together.
      </p>

      <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {crossPrinciples.map(({ icon: Icon, title, description }, index) => (
          <li
            key={title}
            className="flex gap-3 rounded-md border border-white/[0.06] bg-[#0b0e12] p-4"
          >
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-cyan-400/15 bg-cyan-400/[0.06] text-cyan-300">
              <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-200">
                <span className="mr-2 font-mono text-xs text-slate-600">
                  0{index + 1}
                </span>
                {title}
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default CrossLearningGuide
