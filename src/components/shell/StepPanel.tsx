import type { Lesson, LessonStep } from '../../data/course'

type Props = {
  lesson: Lesson
  step: LessonStep
  stepIndex: number
  objectivesDone: number
  lang: 'zh' | 'en'
}

export function StepPanel({ lesson, step, stepIndex, objectivesDone, lang }: Props) {
  return (
    <aside className="shell-right">
      <div className="shell-step-block">
        <p className="shell-step-count">
          {lang === 'zh' ? '步骤' : 'Step'} {stepIndex + 1} / {lesson.steps.length}
        </p>
        <h2 className="shell-step-title">{step.title}</h2>
        {step.body.split('\n\n').map((para) => (
          <p key={para.slice(0, 24)} className="shell-step-body">
            {para}
          </p>
        ))}

        {step.insight && (
          <div className="shell-insight">
            <div className="shell-insight-head">
              <span className="shell-insight-icon" aria-hidden>
                ✦
              </span>
              <span>{lang === 'zh' ? '洞见' : 'Insight'}</span>
            </div>
            <p>{step.insight}</p>
          </div>
        )}
      </div>

      <div className="shell-objectives">
        <div className="shell-objectives-head">
          <h3>{lang === 'zh' ? '你将学到' : "You'll learn"}</h3>
          <span className="tabular">
            {objectivesDone}/{lesson.objectives.length}
          </span>
        </div>
        <ul>
          {lesson.objectives.map((obj, i) => {
            const checked = i < objectivesDone
            return (
              <li key={obj} className={checked ? 'is-checked' : ''}>
                <span className="shell-check" aria-hidden>
                  {checked ? '✓' : ''}
                </span>
                <span>{obj}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </aside>
  )
}
