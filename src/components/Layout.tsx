import { Link, useLocation } from 'react-router-dom'
import { Home, BookOpen, Type, PenLine, Brain, RotateCcw } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/hiragana', icon: Type, label: 'Hiragana' },
  { to: '/katakana', icon: Type, label: 'Katakana' },
  { to: '/kanji', icon: PenLine, label: 'Kanji' },
  { to: '/vocabulary', icon: BookOpen, label: 'Vocab' },
  { to: '/grammar', icon: Brain, label: 'Grammar' },
  { to: '/review', icon: RotateCcw, label: 'Review' },
]

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen flex flex-col">
      {/* Desktop top nav */}
      <header className="hidden md:flex items-center justify-between px-8 h-16 bg-white/80 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-40">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="text-2xl">⛩️</span>
          <span className="font-extrabold text-lg tracking-tight">
            <span className="text-gradient">Nihongo</span>
            <span className="text-zinc-800"> Quest</span>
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
      </header>

      {/* Mobile header */}
      <header className="md:hidden flex items-center px-4 h-14 bg-white/90 backdrop-blur-md border-b border-zinc-100 sticky top-0 z-40">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl">⛩️</span>
          <span className="font-extrabold tracking-tight">
            <span className="text-gradient">Nihongo</span>
            <span className="text-zinc-800"> Quest</span>
          </span>
        </Link>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto px-4 py-6 page-enter">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-100 safe-area-bottom">
        <div className="flex items-center justify-around px-2 py-2">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
            const active = to === '/' ? pathname === '/' : pathname.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-xs font-medium transition-all min-w-[48px]
                  ${active ? 'text-ink-700' : 'text-zinc-400'}`}
              >
                <div className={`p-1.5 rounded-xl transition-all ${active ? 'bg-ink-100' : ''}`}>
                  <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
                </div>
                <span className={`text-[10px] ${active ? 'font-semibold text-ink-700' : ''}`}>{label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
