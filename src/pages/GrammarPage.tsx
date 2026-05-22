import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import { grammar } from '../data/grammar'
import type { GrammarPoint } from '../data/grammar'

const DIFFICULTY_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: 'Beginner',     color: 'bg-matcha-400/20 text-matcha-600 dark:text-matcha-400' },
  2: { label: 'Intermediate', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' },
  3: { label: 'Advanced',     color: 'bg-sakura-100 text-sakura-700 dark:bg-[#3A1F2A] dark:text-sakura-300' },
}

const filterTabCls = (active: boolean) =>
  `flex-1 px-3 py-2 rounded-xl text-sm font-semibold transition-all
   ${active
     ? 'bg-ink-700 text-white'
     : 'bg-white dark:bg-[#1B1928] text-zinc-500 dark:text-zinc-400 hover:text-ink-700 dark:hover:text-violet-300'}`

function GrammarCard({ gp }: { gp: GrammarPoint }) {
  const [open, setOpen] = useState(false)
  const diff = DIFFICULTY_LABELS[gp.difficulty]

  return (
    <motion.div layout className="card overflow-hidden" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 p-4 text-left
                   hover:bg-zinc-50 dark:hover:bg-[#231F35]/60 transition-colors active:bg-zinc-100 dark:active:bg-[#231F35]"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-zinc-800 dark:text-zinc-100">{gp.title}</span>
            <span className={`badge ${diff.color} text-[10px]`}>{diff.label}</span>
          </div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 truncate">{gp.meaning}</p>
        </div>
        <div className="text-zinc-400 flex-shrink-0">
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {/* Pattern chip */}
      <div className="px-4 pb-3">
        <div className="inline-block bg-ink-50 dark:bg-[#231F35] text-ink-700 dark:text-violet-300
                        font-mono text-sm font-semibold px-3 py-1.5 rounded-xl jp">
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
            <div className="px-4 pb-5 space-y-4 border-t border-zinc-100 dark:border-[#2D2A3E] pt-4">
              {/* Explanation */}
              <div>
                <p className="section-title mb-1.5">Explanation</p>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{gp.explanation}</p>
              </div>

              {/* Formation */}
              <div>
                <p className="section-title mb-2">Formation</p>
                <div className="space-y-1.5">
                  {gp.formation.map((f, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-ink-400 dark:text-violet-500 mt-0.5 flex-shrink-0">→</span>
                      <code className="text-sm text-ink-700 dark:text-violet-300 font-mono bg-ink-50 dark:bg-[#231F35] px-2 py-0.5 rounded-lg jp">{f}</code>
                    </div>
                  ))}
                </div>
              </div>

              {/* Examples */}
              <div>
                <p className="section-title mb-2">Examples</p>
                <div className="space-y-3">
                  {gp.examples.map((ex, i) => (
                    <div key={i} className="bg-zinc-50 dark:bg-[#14111F] rounded-2xl p-3.5 space-y-1">
                      <p className="jp text-base font-medium text-zinc-800 dark:text-zinc-100">{ex.ja}</p>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500">{ex.reading}</p>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">{ex.en}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              {gp.notes && gp.notes.length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl p-3.5">
                  <p className="section-title text-amber-600 dark:text-amber-400 mb-2">Notes</p>
                  <ul className="space-y-1">
                    {gp.notes.map((note, i) => (
                      <li key={i} className="text-sm text-amber-800 dark:text-amber-300 flex items-start gap-2">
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
            <h1 className="text-2xl font-extrabold text-zinc-800 dark:text-zinc-100">N5 Grammar</h1>
            <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-0.5">文法 — {grammar.length} key patterns</p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm">
              Tap any grammar point to expand its full explanation, formation rules, and example sentences.
            </p>
          </div>
          <div className="text-5xl jp font-medium text-teal-200 dark:text-teal-900/50 select-none leading-none">文</div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search grammar patterns…"
          className="w-full bg-white dark:bg-[#1B1928] text-zinc-800 dark:text-zinc-200 rounded-xl pl-9 pr-4 py-3 text-sm
                     border border-zinc-200 dark:border-[#2D2A3E]
                     focus:outline-none focus:border-ink-400 dark:focus:border-violet-500
                     focus:ring-2 focus:ring-ink-100 dark:focus:ring-violet-900/30
                     placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all" />
      </div>

      {/* Difficulty filter */}
      <div className="flex gap-2">
        {([['all', 'All'], [1, 'Beginner'], [2, 'Intermediate'], [3, 'Advanced']] as const).map(([val, label]) => (
          <button key={String(val)} onClick={() => setDifficulty(val)} className={filterTabCls(difficulty === val)}>
            {label}
          </button>
        ))}
      </div>

      {/* Tip */}
      <div className="bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-700/30 rounded-2xl p-4">
        <p className="text-sm text-teal-800 dark:text-teal-300">
          <span className="font-semibold">💡 Tip:</span> Start with the Beginner patterns — master は/が/を particles first, then build up to verb conjugations.
        </p>
      </div>

      {/* Grammar list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-zinc-400">
            <div className="text-4xl mb-2">🔍</div><p>No patterns found</p>
          </div>
        ) : filtered.map(gp => <GrammarCard key={gp.id} gp={gp} />)}
      </div>
    </div>
  )
}
