import {
  BarChart3,
  BookOpen,
  Box,
  Clock3,
  LayoutDashboard,
  Settings2,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigationItems = [
  { label: 'Timer', icon: Clock3, to: '/timer' },
  { label: 'Algorithms', icon: BookOpen, to: '/' },
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Learning', icon: Box },
  { label: 'Statistics', icon: BarChart3 },
  { label: 'Settings', icon: Settings2 },
]

const navigationClass =
  'flex h-9 w-full items-center gap-2.5 rounded-control px-2.5 text-sm'

function Sidebar() {
  return (
    <aside className="z-10 w-full shrink-0 border-b border-cube-rule bg-cube-recess lg:sticky lg:top-0 lg:h-dvh lg:w-[188px] lg:border-r lg:border-b-0">
      <div className="flex h-14 items-center gap-2.5 px-4 lg:mx-3 lg:px-2">
        <div aria-hidden="true" className="grid size-6 grid-cols-3 grid-rows-3 gap-[2px]">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((cell) => (
            <span
              key={cell}
              className={`rounded-[1px] ${cell === 4 ? 'bg-cube-accent' : 'bg-cube-control'}`}
            />
          ))}
        </div>
        <span translate="no" className="text-[15px] font-semibold tracking-tight">
          CubeLab
        </span>
      </div>

      <nav aria-label="Main navigation" className="px-3 pb-2 lg:pt-2">
        <ul className="flex gap-1 overflow-x-auto p-0.5 lg:flex-col lg:overflow-visible">
          {navigationItems.map(({ label, icon: Icon, to }) => (
            <li key={label} className="shrink-0">
              {to ? (
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    `${navigationClass} ${
                      isActive
                        ? 'border-l-2 border-cube-accent bg-cube-hover pl-2 font-medium text-cube-ink'
                        : 'text-cube-muted hover:bg-cube-panel hover:text-cube-ink'
                    }`
                  }
                >
                  <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ) : (
                <button
                  type="button"
                  disabled
                  title={`${label} coming soon`}
                  className={`${navigationClass} cursor-not-allowed text-cube-muted opacity-60`}
                >
                  <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

export default Sidebar
