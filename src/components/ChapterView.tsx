import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { chapters, defenseTips, getChapter } from '../data/attacks'
import { Schematic } from './Schematic'

const accentBar: Record<string, string> = {
  teal: 'bg-[var(--teal)]',
  amber: 'bg-[var(--amber)]',
  rose: 'bg-[var(--rose)]',
}

export function ChapterView() {
  const { chapterId = '', step: stepParam = '1' } = useParams()
  const navigate = useNavigate()
  const chapter = getChapter(chapterId)
  const stepIndex = Math.max(0, Number.parseInt(stepParam, 10) - 1)

  const attack = chapter?.attacks[stepIndex]
  const chapterPos = chapters.findIndex((c) => c.id === chapterId)

  const go = useCallback(
    (nextChapter: string, nextStep: number) => {
      navigate(`/chapter/${nextChapter}/${nextStep}`)
    },
    [navigate],
  )

  const next = useCallback(() => {
    if (!chapter) return
    if (stepIndex + 1 < chapter.attacks.length) {
      go(chapter.id, stepIndex + 2)
      return
    }
    if (chapterPos >= 0 && chapterPos < chapters.length - 1) {
      go(chapters[chapterPos + 1].id, 1)
      return
    }
    navigate('/defend')
  }, [chapter, chapterPos, go, navigate, stepIndex])

  const prev = useCallback(() => {
    if (!chapter) return
    if (stepIndex > 0) {
      go(chapter.id, stepIndex)
      return
    }
    if (chapterPos > 0) {
      const prevChapter = chapters[chapterPos - 1]
      go(prevChapter.id, prevChapter.attacks.length)
      return
    }
    navigate('/')
  }, [chapter, chapterPos, go, navigate, stepIndex])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        next()
      } else if (e.key === ' ') {
        if (tag === 'BUTTON' || tag === 'A') return
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prev()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  const navLabels: Record<string, string> = {
    malware: 'Malware',
    social: 'Social',
    network: 'Network',
    vuln: 'Vulns',
    other: 'Other',
  }

  const progressLabel = useMemo(() => {
    if (!chapter || !attack) return ''
    return `Step ${stepIndex + 1} / ${chapter.attacks.length}`
  }, [attack, chapter, stepIndex])

  if (!chapter) return <Navigate to="/" replace />
  if (!attack) return <Navigate to={`/chapter/${chapter.id}/1`} replace />

  return (
    <div className="min-h-[100svh] flex flex-col">
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[rgba(7,11,20,0.82)] backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-3 justify-between">
          <Link to="/" className="font-display text-lg tracking-tight hover:text-[var(--teal)] transition">
            Attack Patterns
          </Link>
          <nav className="flex items-center gap-1 text-sm overflow-x-auto max-w-[55vw] md:max-w-none">
            {chapters.map((c) => (
              <Link
                key={c.id}
                to={`/chapter/${c.id}/1`}
                className={`px-2 py-1.5 rounded-lg transition whitespace-nowrap text-xs md:text-sm ${
                  c.id === chapter.id ? 'bg-[var(--teal-dim)] text-[var(--teal)]' : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {navLabels[c.id] ?? c.title}
              </Link>
            ))}
            <Link
              to="/defend"
              className="px-2 py-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--text)] whitespace-nowrap text-xs md:text-sm"
            >
              Defend
            </Link>
          </nav>
          <p className="text-xs text-[var(--muted)] tabular-nums shrink-0">{progressLabel}</p>
        </div>
        <div className="h-1 w-full bg-[rgba(255,255,255,0.04)]">
          <div
            className={`h-full ${accentBar[chapter.accent]} transition-all duration-300`}
            style={{ width: `${((stepIndex + 1) / chapter.attacks.length) * 100}%` }}
          />
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 md:py-10 grid lg:grid-cols-[1.05fr_0.95fr] gap-8 items-start">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] mb-2">
            #{attack.number} · {chapter.metaphor}
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={attack.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.28 }}
            >
              <h1 className="font-display text-3xl md:text-5xl tracking-tight mb-2">{attack.title}</h1>
              <p className="text-lg text-[var(--amber)] mb-6">{attack.tagline}</p>

              <div className="space-y-5">
                <section>
                  <h2 className="text-sm font-semibold text-[var(--teal)] uppercase tracking-wider mb-1">What happens</h2>
                  <p className="text-[var(--text)]/90 leading-relaxed">{attack.mechanism}</p>
                </section>
                <section>
                  <h2 className="text-sm font-semibold text-[var(--teal)] uppercase tracking-wider mb-1">Impact</h2>
                  <p className="text-[var(--text)]/90 leading-relaxed">{attack.impact}</p>
                </section>
                <section className="rounded-2xl border border-[var(--line)] bg-[rgba(62,207,191,0.06)] p-4">
                  <h2 className="text-sm font-semibold text-[var(--teal)] mb-1">How defenders think about it</h2>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">{attack.defenderTip}</p>
                </section>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={prev}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-sm text-[var(--muted)] hover:text-[var(--text)] transition"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={next}
              className="rounded-xl bg-[var(--teal)] text-[#06201c] font-semibold px-4 py-2.5 text-sm hover:brightness-110 transition"
            >
              {stepIndex + 1 < chapter.attacks.length
                ? 'Next pattern →'
                : chapterPos < chapters.length - 1
                  ? 'Next chapter →'
                  : 'Defense habits →'}
            </button>
            <span className="text-xs text-[var(--muted)]">← → keys · Space</span>
          </div>
        </div>

        <div className="lg:sticky lg:top-24">
          <Schematic kind={attack.visual} title={attack.title} />
          <div className="mt-4 flex flex-wrap gap-2">
            {chapter.attacks.map((a, i) => (
              <button
                key={a.id}
                type="button"
                onClick={() => go(chapter.id, i + 1)}
                className={`h-2.5 w-2.5 rounded-full transition ${
                  i === stepIndex ? 'bg-[var(--teal)] scale-125' : 'bg-[rgba(154,175,196,0.35)] hover:bg-[var(--amber)]'
                }`}
                aria-label={`Go to ${a.title}`}
              />
            ))}
          </div>
        </div>
      </main>

      <aside className="border-t border-[var(--line)]">
        <div className="mx-auto max-w-6xl px-4 py-4 overflow-x-auto">
          <ul className="flex gap-2 min-w-max">
            {chapter.attacks.map((a, i) => (
              <li key={a.id}>
                <Link
                  to={`/chapter/${chapter.id}/${i + 1}`}
                  className={`block rounded-lg px-3 py-2 text-xs border transition ${
                    i === stepIndex
                      ? 'border-[var(--teal)] bg-[var(--teal-dim)] text-[var(--teal)]'
                      : 'border-[var(--line)] text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {a.number}. {a.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}

export function DefendView() {
  return (
    <div className="min-h-[100svh]">
      <header className="border-b border-[var(--line)] bg-[rgba(7,11,20,0.82)] backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-display text-lg tracking-tight hover:text-[var(--teal)] transition">
            Attack Patterns
          </Link>
          <Link to="/chapter/malware/1" className="text-sm text-[var(--muted)] hover:text-[var(--text)]">
            Replay chapters
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-12 md:py-16">
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] mb-2">Closing chapter</p>
        <h1 className="font-display text-4xl md:text-6xl tracking-tight mb-4">Defense is a stack, not a slogan</h1>
        <p className="max-w-2xl text-[var(--muted)] text-lg mb-10">
          Huntress groups prevention into habits that blunt many of the patterns you just walked through — without needing
          attacker playbooks.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          {defenseTips.map((tip, i) => (
            <motion.article
              key={tip.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-[var(--line)] bg-[rgba(19,32,51,0.55)] p-5"
            >
              <h2 className="text-[var(--teal)] font-semibold mb-2">{tip.title}</h2>
              <p className="text-sm text-[var(--muted)] leading-relaxed">{tip.body}</p>
            </motion.article>
          ))}
        </div>
        <p className="mt-10 text-sm text-[var(--muted)]">
          Educational summary inspired by{' '}
          <a
            className="text-[var(--teal)] hover:underline"
            href="https://www.huntress.com/blog/most-common-cyberattacks"
            target="_blank"
            rel="noreferrer"
          >
            Huntress — The 36 Most Common Cyberattacks
          </a>
          . Mechanisms and impacts only; no exploit procedures.
        </p>
        <Link
          to="/"
          className="inline-flex mt-8 rounded-xl bg-[var(--amber)] text-[#1a1208] font-semibold px-5 py-3 hover:brightness-110 transition"
        >
          Back to start
        </Link>
      </main>
    </div>
  )
}
