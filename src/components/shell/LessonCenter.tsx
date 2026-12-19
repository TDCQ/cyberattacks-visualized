import { AnimatePresence, motion } from 'framer-motion'
import type { Lesson, LessonStep } from '../../data/course'
import { Schematic } from '../Schematic'
import type { VisualKind } from '../../data/attacks'

type Props = {
  lesson: Lesson
  step: LessonStep
  chapterLabel: string
  lang: 'zh' | 'en'
}

export function LessonCenter({ lesson, step, chapterLabel, lang }: Props) {
  const visual =
    lesson.visual === 'intro' || lesson.visual === 'defend'
      ? ('breach' as VisualKind)
      : lesson.visual

  return (
    <section className="shell-center">
      <div className="shell-lesson-head">
        <div>
          <h1 className="shell-lesson-title">
            {lang === 'zh' ? lesson.titleZh : lesson.title}
          </h1>
          <p className="shell-lesson-def">{lang === 'zh' ? lesson.definitionZh : lesson.definition}</p>
        </div>
        <div className="shell-crumbs" aria-label={lang === 'zh' ? '面包屑导航' : 'Breadcrumb'}>
          <span className="shell-crumb">{lang === 'zh' ? '教程' : 'Tutorial'}</span>
          <span className="shell-crumb is-current">{chapterLabel}</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${lesson.slug}-${step.id}`}
          className="shell-visual"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28 }}
        >
          <Schematic
            kind={visual}
            title={lang === 'zh' ? lesson.titleZh : lesson.title}
            focus={step.visualFocus}
            variant="course"
            lang={lang}
          />
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
