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
      className="max-w-4xl"
    >
      <h2 id="cross-guide-title" className="text-xl font-semibold tracking-tight">Build the Cross</h2>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-cube-muted">
        Plan how to place all four white edges and match them to their side centers.
      </p>

      <ul className="mt-5 grid border-t border-cube-rule sm:grid-cols-2 sm:gap-x-8">
        {crossPrinciples.map(({ icon: Icon, title, description }) => (
          <li
            key={title}
            className="flex gap-3 border-b border-cube-rule py-4"
          >
            <Icon size={17} strokeWidth={1.8} aria-hidden="true" className="mt-0.5 shrink-0 text-cube-accent" />
            <div>
              <h3 className="text-sm font-medium">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-cube-muted">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default CrossLearningGuide
