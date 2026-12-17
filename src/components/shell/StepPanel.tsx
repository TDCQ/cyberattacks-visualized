import type { Lesson, LessonStep } from '../../data/course'

type Props = {
  lesson: Lesson
  step: LessonStep
  stepIndex: number
  objectivesDone: number
  lang: 'zh' | 'en'
}

const stepTags = ['概念', '机制', '影响', '防御', '回顾']

export function StepPanel({ lesson, step, stepIndex, objectivesDone, lang }: Props) {
  const tag = stepTags[Math.min(stepIndex, stepTags.length - 1)]
  return (
    <aside className="shell-right">
      <div className="shell-step-block">
        <div className="shell-step-top">
          <p className="shell-step-count">
            {lang === 'zh'
              ? `第 ${stepIndex + 1} 步，共 ${lesson.steps.length} 步`
              : `Step ${stepIndex + 1} of ${lesson.steps.length}`}
          </p>
          <span className="shell-step-tag">{lang === 'zh' ? tag : 'Concept'}</span>
        </div>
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
