import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  adjacentLesson,
  firstLesson,
  getChapterForLesson,
  getLesson,
  source,
  totalLessonCount,
} from '../../data/course'
import { useProgress } from '../../hooks/useProgress'
import { BottomBar } from './BottomBar'
import { CourseSidebar } from './CourseSidebar'
import { LessonCenter } from './LessonCenter'
import { StepPanel } from './StepPanel'
import { TopNav } from './TopNav'

export function CourseShell() {
  const { lessonId = '', step: stepParam = '1' } = useParams()
  const navigate = useNavigate()
  const lesson = getLesson(lessonId)
  const stepIndex = Math.max(0, Number.parseInt(stepParam, 10) - 1)
  const progress = useProgress()

  const [search, setSearch] = useState('')
  const [lang, setLang] = useState<'zh' | 'en'>('zh')
  const [dark, setDark] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  const markStep = progress.markStep

  useEffect(() => {
    if (lesson) markStep(lesson.slug, Math.min(stepIndex, lesson.steps.length - 1))
  }, [lesson, stepIndex, markStep])

  const chapter = lesson ? getChapterForLesson(lesson.slug) : undefined
  const step = lesson?.steps[stepIndex]

  const objectivesDone = useMemo(() => {
    if (!lesson) return 0
    const doneSteps = progress.lessonProgress(lesson.slug, lesson.steps.length)
    return Math.min(lesson.objectives.length, Math.max(1, Math.ceil((doneSteps / lesson.steps.length) * lesson.objectives.length)))
  }, [lesson, progress])

  const goStep = useCallback(
    (index: number) => {
      if (!lesson) return
      const clamped = Math.max(0, Math.min(lesson.steps.length - 1, index))
      navigate(`/lesson/${lesson.slug}/${clamped + 1}`)
    },
    [lesson, navigate],
  )

  const goNext = useCallback(() => {
    if (!lesson) return
    if (stepIndex + 1 < lesson.steps.length) {
      navigate(`/lesson/${lesson.slug}/${stepIndex + 2}`)
      return
    }
    const next = adjacentLesson(lesson.slug, 1)
    if (next) navigate(`/lesson/${next.slug}/1`)
  }, [lesson, navigate, stepIndex])

  const goPrev = useCallback(() => {
    if (!lesson) return
    if (stepIndex > 0) {
      navigate(`/lesson/${lesson.slug}/${stepIndex}`)
      return
    }
    const prev = adjacentLesson(lesson.slug, -1)
    if (prev) navigate(`/lesson/${prev.slug}/${prev.steps.length}`)
  }, [lesson, navigate, stepIndex])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        const el = document.querySelector<HTMLInputElement>('.shell-search input')
        el?.focus()
        return
      }
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return
      if (!lesson) return
      if (e.key === 'ArrowRight' || e.key === ' ') {
        if (e.key === ' ' && (tag === 'BUTTON' || tag === 'A')) return
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goPrev()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lesson, goNext, goPrev])

  if (!lessonId) {
    const first = firstLesson()
    return <Navigate to={`/lesson/${first.slug}/1`} replace />
  }
  if (!lesson) return <Navigate to={`/lesson/${firstLesson().slug}/1`} replace />
  if (!step) return <Navigate to={`/lesson/${lesson.slug}/1`} replace />

  const canPrev = !(lesson.slug === firstLesson().slug && stepIndex === 0)
  const nextLabel =
    stepIndex + 1 < lesson.steps.length
      ? lang === 'zh'
        ? '下一步'
        : 'Next'
      : adjacentLesson(lesson.slug, 1)
        ? lang === 'zh'
          ? '下一课'
          : 'Next lesson'
        : lang === 'zh'
          ? '完成'
          : 'Done'

  return (
    <div className="shell">
      <TopNav
        search={search}
        onSearch={setSearch}
        dark={dark}
        onToggleTheme={() => setDark((v) => !v)}
        lang={lang}
        onToggleLang={() => setLang((v) => (v === 'zh' ? 'en' : 'zh'))}
      />

      <div className="shell-body">
        <CourseSidebar
          activeLesson={lesson}
          chapterProgress={progress.chapterProgress}
          lessonProgress={progress.lessonProgress}
          overall={progress.overall}
          filter={search}
          lang={lang}
        />

        <div className="shell-main">
          <LessonCenter
            lesson={lesson}
            step={step}
            chapterLabel={lang === 'zh' ? (chapter?.titleZh ?? '') : (chapter?.title ?? '')}
            lang={lang}
          />
          <BottomBar
            lessonIndex={lesson.globalIndex}
            lessonTotal={totalLessonCount()}
            lessonTitle={lang === 'zh' ? lesson.titleZh : lesson.title}
            durationMin={lesson.durationMin}
            stepCount={lesson.steps.length}
            stepIndex={stepIndex}
            onStep={goStep}
            onPrev={goPrev}
            onNext={goNext}
            canPrev={canPrev}
            nextLabel={nextLabel}
            lang={lang}
          />
        </div>

        <StepPanel
          lesson={lesson}
          step={step}
          stepIndex={stepIndex}
          objectivesDone={objectivesDone}
          lang={lang}
        />
      </div>

      <p className="shell-source">
        教育内容参考{' '}
        <a href={source.url} target="_blank" rel="noreferrer">
          {source.label}
        </a>
        — 仅机制与影响，不含利用配方。
      </p>
    </div>
  )
}
