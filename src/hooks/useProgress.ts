import { useCallback, useMemo, useState } from 'react'
import { allLessons, courseChapters, type CourseChapter } from '../data/course'

const STORAGE_KEY = 'attack-patterns-progress-v1'

type ProgressState = {
  completedSteps: Record<string, boolean>
}

function stepKey(lessonSlug: string, stepIndex: number) {
  return `${lessonSlug}:${stepIndex}`
}

function load(): ProgressState {
  if (typeof localStorage === 'undefined') return { completedSteps: {} }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { completedSteps: {} }
    const parsed = JSON.parse(raw) as ProgressState
    return { completedSteps: parsed.completedSteps ?? {} }
  } catch {
    return { completedSteps: {} }
  }
}

export function useProgress() {
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(
    () => load().completedSteps,
  )

  const markStep = useCallback((lessonSlug: string, stepIndex: number) => {
    const key = stepKey(lessonSlug, stepIndex)
    setCompletedSteps((prev) => {
      if (prev[key]) return prev
      const next = { ...prev, [key]: true }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ completedSteps: next }))
      } catch {
        /* ignore quota */
      }
      return next
    })
  }, [])

  const isStepDone = useCallback(
    (lessonSlug: string, stepIndex: number) => Boolean(completedSteps[stepKey(lessonSlug, stepIndex)]),
    [completedSteps],
  )

  const lessonProgress = useCallback(
    (lessonSlug: string, stepCount: number) => {
      let done = 0
      for (let i = 0; i < stepCount; i += 1) {
        if (completedSteps[stepKey(lessonSlug, i)]) done += 1
      }
      return done
    },
    [completedSteps],
  )

  const chapterProgress = useCallback(
    (chapter: CourseChapter) => {
      let lessonsDone = 0
      let stepDone = 0
      let stepTotal = 0
      for (const lesson of chapter.lessons) {
        stepTotal += lesson.steps.length
        const done = lessonProgress(lesson.slug, lesson.steps.length)
        stepDone += done
        if (done >= lesson.steps.length) lessonsDone += 1
      }
      return {
        done: stepDone,
        total: stepTotal,
        lessonsDone,
        lessonTotal: chapter.lessons.length,
      }
    },
    [lessonProgress],
  )

  const overall = useMemo(() => {
    let lessonsDone = 0
    for (const lesson of allLessons) {
      let done = 0
      for (let i = 0; i < lesson.steps.length; i += 1) {
        if (completedSteps[stepKey(lesson.slug, i)]) done += 1
      }
      if (done >= lesson.steps.length) lessonsDone += 1
    }
    return { done: lessonsDone, total: allLessons.length }
  }, [completedSteps])

  const chaptersDone = useMemo(() => {
    return courseChapters.map((ch) => chapterProgress(ch))
  }, [chapterProgress])

  return {
    markStep,
    isStepDone,
    lessonProgress,
    chapterProgress,
    overall,
    chaptersDone,
  }
}
