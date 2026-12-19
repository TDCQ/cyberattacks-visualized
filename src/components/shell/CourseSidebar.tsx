import { Link } from 'react-router-dom'
import { courseChapters, type CourseChapter, type Lesson } from '../../data/course'

type Props = {
  activeLesson: Lesson
  chapterProgress: (chapter: CourseChapter) => {
    done: number
    total: number
    lessonsDone: number
    lessonTotal: number
  }
  lessonProgress: (slug: string, stepCount: number) => number
  overall: { done: number; total: number }
  filter: string
  lang: 'zh' | 'en'
}

export function CourseSidebar({
  activeLesson,
  chapterProgress,
  lessonProgress,
  overall,
  filter,
  lang,
}: Props) {
  const q = filter.trim().toLowerCase()
  const totalLessons = courseChapters.reduce((n, c) => n + c.lessons.length, 0)

  return (
    <aside className="shell-sidebar">
      <div className="shell-course-head">
        <div className="shell-overall-row" style={{ marginBottom: 0 }}>
          <h2 className="shell-course-title">{lang === 'zh' ? '课程' : 'Course'}</h2>
          <span className="shell-course-meta">{totalLessons} {lang === 'zh' ? '课' : 'lessons'}</span>
        </div>
      </div>

      <div className="shell-chapter-list">
        {courseChapters.map((chapter) => {
          const prog = chapterProgress(chapter)
          const lessons = q
            ? chapter.lessons.filter(
                (l) =>
                  l.title.toLowerCase().includes(q) ||
                  l.titleZh.includes(filter.trim()) ||
                  l.definition.toLowerCase().includes(q),
              )
            : chapter.lessons
          if (q && lessons.length === 0) return null

          return (
            <section key={chapter.id} className="shell-chapter">
              <div className="shell-chapter-row">
                <span className="shell-chapter-label">
                  <span className="shell-chapter-index">{chapter.indexLabel}. </span>
                  {lang === 'zh' ? chapter.titleZh : chapter.title}
                </span>
                <span className="shell-chapter-frac">
                  {prog.lessonsDone}/{prog.lessonTotal}
                </span>
              </div>
              <ul className="shell-lesson-list">
                {lessons.map((lesson) => {
                  const active = lesson.slug === activeLesson.slug
                  const done = lessonProgress(lesson.slug, lesson.steps.length)
                  return (
                    <li key={lesson.id}>
                      <Link
                        to={`/lesson/${lesson.slug}/1`}
                        className={`shell-lesson ${active ? 'is-active' : ''} ${done === lesson.steps.length ? 'is-done' : ''}`}
                      >
                        <span className="shell-lesson-dot" aria-hidden />
                        <span className="shell-lesson-name">
                          {lang === 'zh' ? lesson.titleZh : lesson.title}
                        </span>
                        {done > 0 && (
                          <span className="shell-lesson-mini">
                            {done}/{lesson.steps.length}
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>

      <div className="shell-overall">
        <div className="shell-overall-row">
          <span>{lang === 'zh' ? '进度' : 'Progress'}</span>
          <span className="tabular">
            {overall.done}/{overall.total}
          </span>
        </div>
        <div className="shell-overall-track" aria-hidden>
          <div
            className="shell-overall-fill"
            style={{ width: `${overall.total ? (overall.done / overall.total) * 100 : 0}%` }}
          />
        </div>
      </div>
    </aside>
  )
}
