import type { Lesson, LessonStep } from '../../data/course'
import {
  AnalystSkillBlock,
  ArchitectureBlockView,
  CodeAnatomyBlock,
  DefenderLabBlock,
  ExamplesBlock,
  InterviewBlock,
  IrWorkflowBlock,
  PrerequisitesBlock,
  RoleMapBlock,
  StagesBlock,
  TelemetryBlock,
} from './TeachingBlocks'

type Props = {
  lesson: Lesson
  step: LessonStep
  stepIndex: number
  objectivesDone: number
  lang: 'zh' | 'en'
}

const tagById: Record<string, { zh: string; en: string }> = {
  meet: { zh: '概念', en: 'Concept' },
  origin: { zh: '溯源', en: 'Origin' },
  internals: { zh: '机理', en: 'Internals' },
  stages: { zh: '阶段', en: 'Stages' },
  architecture: { zh: '架构', en: 'Architecture' },
  telemetry: { zh: '遥测', en: 'Telemetry' },
  examples: { zh: '案例', en: 'Cases' },
  anatomy: { zh: '结构', en: 'Anatomy' },
  detect: { zh: '检测', en: 'Detect' },
  mechanism: { zh: '机制', en: 'Mechanism' },
  impact: { zh: '影响', en: 'Impact' },
  defend: { zh: '防御', en: 'Defend' },
  recap: { zh: '回顾', en: 'Recap' },
  stack: { zh: '体系', en: 'Stack' },
  layers: { zh: '分层', en: 'Layers' },
  read: { zh: '读法', en: 'Reading' },
  map: { zh: '地图', en: 'Map' },
  ethos: { zh: '边界', en: 'Ethics' },
  close: { zh: '练习', en: 'Practice' },
  people: { zh: '人员', en: 'People' },
  identity: { zh: '身份', en: 'Identity' },
  patching: { zh: '补丁', en: 'Patching' },
  visibility: { zh: '可见性', en: 'Visibility' },
  resilience: { zh: '韧性', en: 'Resilience' },
  prereq: { zh: '先修', en: 'Prereq' },
  analyst: { zh: '分析', en: 'Analyst' },
  ir: { zh: '应急', en: 'IR' },
  lab: { zh: '实验', en: 'Lab' },
  roles: { zh: '岗位', en: 'Roles' },
  interview: { zh: '面试', en: 'Interview' },
}

export function StepPanel({ lesson, step, stepIndex, objectivesDone, lang }: Props) {
  const tag = tagById[step.id] ?? { zh: '概念', en: 'Concept' }
  return (
    <aside className="shell-right">
      <div className="shell-step-block">
        <div className="shell-step-top">
          <p className="shell-step-count">
            {lang === 'zh'
              ? `第 ${stepIndex + 1} 步，共 ${lesson.steps.length} 步`
              : `Step ${stepIndex + 1} of ${lesson.steps.length}`}
          </p>
          <span className="shell-step-tag">{lang === 'zh' ? tag.zh : tag.en}</span>
        </div>
        <h2 className="shell-step-title">{step.title}</h2>
        {step.body.split('\n\n').map((para) => (
          <p key={para.slice(0, 48)} className="shell-step-body">
            {para}
          </p>
        ))}

        {step.stages && step.stages.length > 0 ? <StagesBlock stages={step.stages} lang={lang} /> : null}
        {step.examples && step.examples.length > 0 ? (
          <ExamplesBlock examples={step.examples} lang={lang} />
        ) : null}
        {step.architecture ? (
          <ArchitectureBlockView architecture={step.architecture} lang={lang} />
        ) : null}
        {step.telemetry && step.telemetry.length > 0 ? (
          <TelemetryBlock items={step.telemetry} lang={lang} />
        ) : null}
        {step.codeAnatomy ? <CodeAnatomyBlock anatomy={step.codeAnatomy} lang={lang} /> : null}
        {step.prerequisites && step.prerequisites.length > 0 ? (
          <PrerequisitesBlock items={step.prerequisites} lang={lang} />
        ) : null}
        {step.analyst ? <AnalystSkillBlock data={step.analyst} lang={lang} /> : null}
        {step.irWorkflow && step.irWorkflow.length > 0 ? (
          <IrWorkflowBlock phases={step.irWorkflow} lang={lang} />
        ) : null}
        {step.lab ? <DefenderLabBlock lab={step.lab} lang={lang} /> : null}
        {step.roles ? <RoleMapBlock roles={step.roles} lang={lang} /> : null}
        {step.interview && step.interview.length > 0 ? (
          <InterviewBlock items={step.interview} lang={lang} />
        ) : null}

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
