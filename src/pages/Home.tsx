import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Flame, Star, RotateCcw, ChevronRight, Zap } from 'lucide-react'
import { useProgress, getLevel } from '../store/useProgress'
import { ProgressRing } from '../components/ProgressRing'
import { hiragana } from '../data/hiragana'
import { katakana } from '../data/katakana'
import { kanji } from '../data/kanji'
import { vocabulary } from '../data/vocabulary'
import { grammar } from '../data/grammar'

const COURSES = [
  {
    to: '/hiragana',
    emoji: 'あ',
    title: 'Hiragana',
    subtitle: 'The first alphabet',
    type: 'hiragana',
    total: hiragana.length,
    color: 'from-violet-500 to-purple-600',
    bg: 'bg-violet-50',
    ring: '#7C3AED',
  },
  {
    to: '/katakana',
    emoji: 'ア',
    title: 'Katakana',
    subtitle: 'For foreign words',
    type: 'katakana',
    total: katakana.length,
    color: 'from-blue-500 to-indigo-600',
    bg: 'bg-blue-50',
    ring: '#3B82F6',
  },
  {
    to: '/kanji',
    emoji: '漢',
    title: 'Kanji',
    subtitle: '100 N5 characters',
    type: 'kanji',
    total: kanji.length,
    color: 'from-rose-500 to-pink-600',
    bg: 'bg-rose-50',
    ring: '#F43F5E',
  },
  {
    to: '/vocabulary',
    emoji: '語',
    title: 'Vocabulary',
    subtitle: 'Essential N5 words',
    type: 'vocab',
    total: vocabulary.length,
    color: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-50',
    ring: '#F59E0B',
  },
  {
    to: '/grammar',
    emoji: '文',
    title: 'Grammar',
    subtitle: 'N5 patterns',
    type: 'grammar',
    total: grammar.length,
    color: 'from-teal-500 to-emerald-600',
    bg: 'bg-teal-50',
    ring: '#14B8A6',
  },
]

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return { jp: 'おはようございます！', en: 'Good morning!' }
  if (h < 17) return { jp: 'こんにちは！', en: 'Good afternoon!' }
  return { jp: 'こんばんは！', en: 'Good evening!' }
}

const stagger = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.07 } } },
  item: { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } },
}

export function Home() {
  const { xp, streak, cards, getDueCards } = useProgress()
  const { level, title: lvlTitle, nextXP } = getLevel(xp)
  const greeting = getGreeting()

  const dueCount = (['hiragana', 'katakana', 'kanji', 'vocab'] as const)
    .reduce((n, t) => n + getDueCards(t).length, 0)

  const xpProgress = (xp / nextXP) * 100

  const learnedCount = Object.values(cards).filter(c => c.level >= 1).length

  return (
    <div className="space-y-8">
      {/* Hero greeting */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink-700 via-ink-600 to-sakura-600 p-6 md:p-8 text-white"
      >
        {/* Decorative JP chars */}
        <div className="absolute -top-4 -right-4 text-[140px] opacity-5 jp font-black select-none leading-none">日</div>
        <div className="absolute bottom-2 right-8 text-[80px] opacity-5 jp font-black select-none leading-none">本</div>

        <div className="relative z-10">
          <p className="jp text-2xl font-medium mb-0.5 opacity-90">{greeting.jp}</p>
          <p className="text-white/60 text-sm mb-5">{greeting.en}</p>

          {/* Level + XP */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white/15 rounded-2xl px-4 py-2.5">
              <Star size={16} className="text-amber-300" fill="currentColor" />
              <div>
                <div className="text-xs text-white/70">Level {level}</div>
                <div className="text-sm font-bold">{lvlTitle}</div>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex justify-between text-xs text-white/70 mb-1.5">
                <span>{xp.toLocaleString()} XP</span>
                <span>{nextXP.toLocaleString()} XP</span>
              </div>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(xpProgress, 100)}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                />
              </div>
            </div>

            {streak > 0 && (
              <div className="flex items-center gap-1.5 bg-orange-500/30 rounded-2xl px-3 py-2.5">
                <Flame size={16} className="text-orange-300" fill="currentColor" />
                <span className="font-bold text-sm">{streak}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Stats row */}
      <motion.div
        variants={stagger.container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-3 gap-3"
      >
        {[
          { label: 'Items learned', value: learnedCount, icon: '📖' },
          { label: 'Day streak', value: streak, icon: '🔥' },
          { label: 'Total XP', value: xp.toLocaleString(), icon: '⚡' },
        ].map(stat => (
          <motion.div key={stat.label} variants={stagger.item} className="card p-4 text-center">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-xl font-bold text-zinc-800">{stat.value}</div>
            <div className="text-xs text-zinc-400 mt-0.5">{stat.label}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Due for review */}
      {dueCount > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Link to="/review" className="flex items-center gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 hover:border-amber-400 transition-all group">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/20 flex items-center justify-center text-xl">
              <RotateCcw size={20} className="text-amber-600" />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-amber-800">{dueCount} cards due for review</div>
              <div className="text-sm text-amber-600">Keep your memory fresh</div>
            </div>
            <ChevronRight size={18} className="text-amber-500 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      )}

      {/* Courses */}
      <div>
        <p className="section-title mb-4">Courses — JLPT N5</p>
        <motion.div
          variants={stagger.container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {COURSES.map(course => {
            const ids = (() => {
              if (course.type === 'hiragana') return hiragana.map(c => c.id)
              if (course.type === 'katakana') return katakana.map(c => c.id)
              if (course.type === 'kanji') return kanji.map(c => c.id)
              if (course.type === 'vocab') return vocabulary.map(c => c.id)
              return []
            })()
            const learned = ids.filter(id => {
              const c = cards[`${course.type}:${id}`]
              return c && c.level >= 1
            }).length
            const pct = ids.length > 0 ? (learned / ids.length) * 100 : 0

            return (
              <motion.div key={course.to} variants={stagger.item}>
                <Link to={course.to} className="card-hover flex items-center gap-4 p-4 group">
                  {/* Icon with gradient */}
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${course.color} flex items-center justify-center text-white text-2xl jp font-bold shadow-sm flex-shrink-0`}>
                    {course.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-zinc-800">{course.title}</span>
                      <span className="text-xs text-zinc-400">{learned}/{ids.length}</span>
                    </div>
                    <p className="text-xs text-zinc-400 mb-2">{course.subtitle}</p>
                    <div className="progress-bar">
                      <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-zinc-300 group-hover:text-ink-500 group-hover:translate-x-1 transition-all flex-shrink-0" />
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      </div>

      {/* Quick study CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="rounded-3xl bg-gradient-to-r from-ink-700 to-sakura-600 p-6 text-white text-center"
      >
        <Zap size={28} className="mx-auto mb-2 text-amber-300" />
        <h3 className="font-bold text-lg mb-1">Ready to study?</h3>
        <p className="text-white/70 text-sm mb-4">Start with hiragana — the foundation of Japanese reading</p>
        <Link to="/hiragana" className="inline-flex items-center gap-2 bg-white text-ink-700 font-bold px-6 py-3 rounded-xl hover:bg-ink-50 transition-colors active:scale-95">
          Start Hiragana <ChevronRight size={16} />
        </Link>
      </motion.div>
    </div>
  )
}
