import { Link, useLocation } from 'react-router-dom'
import { Home, BookOpen, Type, PenLine, Brain, RotateCcw, Sun, Moon } from 'lucide-react'
import { useTheme } from '../store/useTheme'

const NAV_ITEMS = [
  { to: '/', icon: Home, label: 'Home', short: 'Home' },
  { to: '/hiragana', icon: Type, label: 'Hiragana', short: 'Hira' },
  { to: '/katakana', icon: Type, label: 'Katakana', short: 'Kata' },
  { to: '/kanji', icon: PenLine, label: 'Kanji', short: 'Kanji' },
  { to: '/vocabulary', icon: BookOpen, label: 'Vocab', short: 'Vocab' },
  { to: '/grammar', icon: Brain, label: 'Grammar', short: 'Gram' },
  { to: '/review', icon: RotateCcw, label: 'Review', short: 'Review' },
]

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation()
  const { dark, toggle } = useTheme()

  return (
    <div className="min-h-screen flex flex-col">
      {/* Desktop top nav */}
      <header className="hidden md:flex items-center justify-between px-8 h-16
                         bg-white/80 dark:bg-[#0E0C1A]/90
                         backdrop-blur-md border-b border-zinc-200 dark:border-[#2D2A3E]
                         sticky top-0 z-40">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="text-2xl">⛩️</span>
          <span className="font-extrabold text-lg tracking-tight">
            <span className="text-gradient">Nihongo</span>
            <span className="text-zinc-800 dark:text-zinc-100"> Quest</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
            const active = to === '/' ? pathname === '/' : pathname.startsWith(to)
            return (
              <Link key={to} to={to} className={`nav-link ${active ? 'active' : ''}`}>
                <Icon size={18} />
                <span className="text-xs">{label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Dark mode toggle — desktop */}
        <button
          onClick={toggle}
          className="ml-2 p-2 rounded-xl text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100
                     hover:bg-zinc-100 dark:hover:bg-[#231F35] transition-all"
          aria-label="Toggle dark mode"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      {/* Mobile header */}
      <header className="md:hidden flex items-center justify-between px-4 h-14
                         bg-white/90 dark:bg-[#0E0C1A]/95
                         backdrop-blur-md border-b border-zinc-100 dark:border-[#2D2A3E]
                         sticky top-0 z-40">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl">⛩️</span>
          <span className="font-extrabold tracking-tight">
            <span className="text-gradient">Nihongo</span>
            <span className="text-zinc-800 dark:text-zinc-100"> Quest</span>
          </span>
        </Link>

        {/* Dark mode toggle — mobile header */}
        <button
          onClick={toggle}
          className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400
                     hover:bg-zinc-100 dark:hover:bg-[#231F35] transition-all"
          aria-label="Toggle dark mode"
        >
          {dark
            ? <Sun size={18} className="text-amber-400" />
            : <Moon size={18} />
          }
        </button>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto px-4 py-6 page-enter">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40
                      bg-white/95 dark:bg-[#0E0C1A]/97
                      backdrop-blur-md border-t border-zinc-100 dark:border-[#2D2A3E]">
        <div className="flex items-center justify-around px-2 py-2">
          {NAV_ITEMS.map(({ to, icon: Icon, label, short }) => {
            const active = to === '/' ? pathname === '/' : pathname.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                aria-label={label}
                className={`flex flex-col items-center gap-0.5 px-1.5 py-1 rounded-xl text-xs font-medium
                  transition-all min-w-0 flex-1
                  ${active
                    ? 'text-ink-700 dark:text-violet-300'
                    : 'text-zinc-400 dark:text-zinc-600'
                  }`}
              >
                <div className={`p-1.5 rounded-xl transition-all
                  ${active ? 'bg-ink-100 dark:bg-[#231F35]' : ''}`}
                >
                  <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
                </div>
                <span className={`text-[10px] truncate w-full text-center ${active ? 'font-semibold' : ''}`}>{short}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
