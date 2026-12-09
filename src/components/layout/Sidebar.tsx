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
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Timer', icon: Clock3, to: '/timer' },
  { label: 'Algorithms', icon: BookOpen, to: '/' },
  { label: 'Learning', icon: Box },
  { label: 'Statistics', icon: BarChart3 },
  { label: 'Settings', icon: Settings2 },
]

const navigationClass =
  'flex h-9 items-center gap-3 rounded-md px-3 text-[13px] transition-colors lg:w-full'

function Sidebar() {
  return (
    <aside className="z-10 w-full shrink-0 border-b border-white/[0.07] bg-[#0e1116] lg:sticky lg:top-0 lg:h-screen lg:w-[248px] lg:border-b-0 lg:border-r">
      <div className="flex h-[60px] items-center gap-3 px-5 lg:h-[72px] lg:px-6">
        <div className="grid h-8 w-8 grid-cols-3 grid-rows-3 gap-[2px] rounded-md border border-cyan-400/25 bg-cyan-400/[0.07] p-[5px]">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((cell) => (
            <span
              key={cell}
              className={`rounded-[1px] ${cell === 4 ? 'bg-cyan-300' : 'bg-cyan-400/35'}`}
            />
          ))}
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-white">
          Cube<span className="text-cyan-400">Lab</span>
        </span>
      </div>

      <nav aria-label="Main navigation" className="px-3 pb-3 lg:px-3 lg:pt-5">
        <p className="hidden px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600 lg:block">
          Workspace
        </p>
        <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {navigationItems.map(({ label, icon: Icon, to }) => (
            <li key={label} className="shrink-0">
              {to ? (
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    `${navigationClass} ${
                      isActive
                        ? 'bg-cyan-400/[0.1] font-medium text-cyan-300'
                        : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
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
                  className={`${navigationClass} cursor-not-allowed text-slate-500 opacity-75`}
                >
                  <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span>{label}</span>
                  <span className="hidden text-[10px] text-slate-600 lg:ml-auto lg:inline">
                    SOON
                  </span>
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
