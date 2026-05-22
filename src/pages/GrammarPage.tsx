import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import { grammar } from '../data/grammar'
import type { GrammarPoint } from '../data/grammar'

const DIFFICULTY_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: 'Beginner', color: 'bg-matcha-400/20 text-matcha-600' },
  2: { label: 'Intermediate', color: 'bg-amber-100 text-amber-700' },
  3: { label: 'Advanced', color: 'bg-sakura-100 text-sakura-700' },
}

function GrammarCard({ gp }: { gp: GrammarPoint }) {
  const [open, setOpen] = useState(false)
  const diff = DIFFICULTY_LABELS[gp.difficulty]

  return (
    <motion.div
      layout
      className="card overflow-hidden"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-zinc-50 transition-colors active:bg-zinc-100"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-zinc-800">{gp.title}</span>
            <span className={`badge ${diff.color} text-[10px]`}>{diff.label}</span>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5 truncate">{gp.meaning}</p>
        </div>
        <div className="text-zinc-400 flex-shrink-0">
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {/* Pattern chip */}
      <div className="px-4 pb-3">
        <div className="inline-block bg-ink-50 text-ink-700 font-mono text-sm font-semibold px-3 py-1.5 rounded-xl jp">
          {gp.pattern}
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-5 space-y-4 border-t border-zinc-100 pt-4">
              {/* Explanation */}
              <div>
                <p className="section-title mb-1.5">Explanation</p>
                <p className="text-sm text-zinc-700 leading-relaxed">{gp.explanation}</p>
              </div>

              {/* Formation */}
              <div>
                <p className="section-title mb-2">Formation</p>
                <div className="space-y-1.5">
                  {gp.formation.map((f, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-ink-400 mt-0.5 flex-shrink-0">→</span>
                      <code className="text-sm text-ink-700 font-mono bg-ink-50 px-2 py-0.5 rounded-lg jp">{f}</code>
                    </div>
                  ))}
                </div>
              </div>

              {/* Examples */}
              <div>
                <p className="section-title mb-2">Examples</p>
                <div className="space-y-3">
                  {gp.examples.map((ex, i) => (
                    <div key={i} className="bg-zinc-50 rounded-2xl p-3.5 space-y-1">
                      <p className="jp text-base font-medium text-zinc-800">{ex.ja}</p>
                      <p className="text-xs text-zinc-400">{ex.reading}</p>
                      <p className="text-sm text-zinc-600">{ex.en}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              {gp.notes && gp.notes.length > 0 && (
                <div className="bg-amber-50 rounded-2xl p-3.5">
                  <p className="section-title text-amber-600 mb-2">Notes</p>
                  <ul className="space-y-1">
                    {gp.notes.map((note, i) => (
                      <li key={i} className="text-sm text-amber-800 flex items-start gap-2">
                        <span className="text-amber-500 mt-0.5">•</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export function GrammarPage() {
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState<number | 'all'>('all')

  const filtered = grammar.filter(gp => {
    const matchDiff = difficulty === 'all' || gp.difficulty === difficulty
    const q = search.toLowerCase()
    const matchSearch = !q || gp.title.toLowerCase().includes(q) ||
      gp.pattern.toLowerCase().includes(q) || gp.meaning.toLowerCase().includes(q) ||
      gp.explanation.toLowerCase().includes(q)
    return matchDiff && matchSearch
  })

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-800">N5 Grammar</h1>
            <p className="text-sm text-zinc-400 mt-0.5">文法 — {grammar.length} key patterns</p>
            <p className="text-sm text-zinc-500 mt-2 max-w-sm">
              Tap any grammar point to expand its full explanation, formation rules, and example sentences.
            </p>
          </div>
          <div className="text-5xl jp font-medium text-teal-200 select-none leading-none">文</div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search grammar patterns…"
          className="w-full bg-white rounded-xl pl-9 pr-4 py-3 text-sm border border-zinc-200 focus:outline-none focus:border-ink-400 focus:ring-2 focus:ring-ink-100 transition-all"
        />
      </div>

      {/* Difficulty filter */}
      <div className="flex gap-2">
        {([['all', 'All'], [1, 'Beginner'], [2, 'Intermediate'], [3, 'Advanced']] as const).map(([val, label]) => (
          <button
            key={String(val)}
            onClick={() => setDifficulty(val)}
            className={`flex-1 px-3 py-2 rounded-xl text-sm font-semibold transition-all
              ${difficulty === val ? 'bg-ink-700 text-white' : 'bg-white text-zinc-500 hover:text-ink-700'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Quick reference tip */}
      <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4">
        <p className="text-sm text-teal-800">
          <span className="font-semibold">💡 Tip:</span> Start with the Beginner patterns — master は/が/を particles first, then build up to verb conjugations.
        </p>
      </div>

      {/* Grammar list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-zinc-400">
            <div className="text-4xl mb-2">🔍</div>
            <p>No patterns found</p>
          </div>
        ) : (
          filtered.map(gp => <GrammarCard key={gp.id} gp={gp} />)
        )}
      </div>
    </div>
  )
}
