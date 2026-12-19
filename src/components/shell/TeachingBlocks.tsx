import type {
  AnalystBlockData,
  ArchitectureBlock,
  CaseExample,
  CodeAnatomy,
  DefenderLab,
  InterviewPrompt,
  IrPhase,
  MechStage,
  PrerequisiteItem,
  RoleMap,
  TelemetryItem,
} from '../../data/lesson-depth-types.ts'

const roleLabel: Record<string, string> = {
  attacker: '攻击方',
  victim: '受害方',
  defender: '防御方',
  boundary: '信任边界',
  asset: '资产',
  infra: '基础设施',
}

export function StagesBlock({ stages, lang }: { stages: MechStage[]; lang: 'zh' | 'en' }) {
  return (
    <ol className="shell-stages">
      {stages.map((s, i) => (
        <li key={s.name}>
          <div className="shell-stage-num" aria-hidden>
            {i + 1}
          </div>
          <div>
            <p className="shell-stage-name">{s.name}</p>
            <p className="shell-stage-detail">{s.detail}</p>
            {s.defenderSees ? (
              <p className="shell-stage-sees">
                <span>{lang === 'zh' ? '防御者可见' : 'Defender view'}</span>
                {s.defenderSees}
              </p>
            ) : null}
          </div>
        </li>
      ))}
      <p className="shell-block-note">
        {lang === 'zh'
          ? '以上为机制阶段示意，用于理解因果链与可观测信号，不是可操作步骤。'
          : 'Mechanism stages plus observable signals — not operational instructions.'}
      </p>
    </ol>
  )
}

export function ExamplesBlock({ examples, lang }: { examples: CaseExample[]; lang: 'zh' | 'en' }) {
  return (
    <ul className="shell-examples">
      {examples.map((ex) => (
        <li key={ex.name}>
          <p className="shell-example-name">
            {ex.name}
            {ex.year ? <span className="shell-example-year">{ex.year}</span> : null}
          </p>
          <p className="shell-example-summary">{ex.summary}</p>
        </li>
      ))}
      <p className="shell-block-note">
        {lang === 'zh'
          ? '公开事件用于对照影响与教训；本站不复现攻击细节。'
          : 'Public incidents for impact/lessons only — no attack reproduction.'}
      </p>
    </ul>
  )
}

export function ArchitectureBlockView({
  architecture,
  lang,
}: {
  architecture: ArchitectureBlock
  lang: 'zh' | 'en'
}) {
  const labelOf = (id: string) => architecture.nodes.find((n) => n.id === id)?.label ?? id
  return (
    <div className="shell-arch">
      <p className="shell-arch-caption">{architecture.caption}</p>
      <div className="shell-arch-nodes">
        {architecture.nodes.map((n) => (
          <div key={n.id} className={`shell-arch-node role-${n.role}`} title={roleLabel[n.role] ?? n.role}>
            <span className="shell-arch-role">{lang === 'zh' ? roleLabel[n.role] : n.role}</span>
            <span className="shell-arch-label">{n.label}</span>
          </div>
        ))}
      </div>
      <ul className="shell-arch-edges">
        {architecture.edges.map((e) => (
          <li key={`${e.from}-${e.to}-${e.label ?? ''}`}>
            <span className="shell-arch-edge-from">{labelOf(e.from)}</span>
            <span className="shell-arch-arrow" aria-hidden>
              →
            </span>
            <span className="shell-arch-edge-to">{labelOf(e.to)}</span>
            {e.label ? <span className="shell-arch-edge-label">{e.label}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function TelemetryBlock({ items, lang }: { items: TelemetryItem[]; lang: 'zh' | 'en' }) {
  return (
    <ul className="shell-telem">
      {items.map((t) => (
        <li key={`${t.source}-${t.indicator}`}>
          <p className="shell-telem-source">{t.source}</p>
          <p className="shell-telem-ind">{t.indicator}</p>
          <p className="shell-telem-why">{t.why}</p>
        </li>
      ))}
      <p className="shell-block-note">
        {lang === 'zh'
          ? '指标用于理解检测面，不是攻击配方。阈值因环境而异。'
          : 'Indicators teach detection surface — not an attack recipe. Thresholds vary by environment.'}
      </p>
    </ul>
  )
}

const irPhaseLabel: Record<IrPhase['phase'], { zh: string; en: string }> = {
  detect: { zh: '检测', en: 'Detect' },
  contain: { zh: '遏制', en: 'Contain' },
  eradicate: { zh: '根除', en: 'Eradicate' },
  recover: { zh: '恢复', en: 'Recover' },
}

export function PrerequisitesBlock({
  items,
  lang,
}: {
  items: PrerequisiteItem[]
  lang: 'zh' | 'en'
}) {
  return (
    <ul className="shell-prereq">
      {items.map((item) => (
        <li key={item.topic}>
          <p className="shell-prereq-topic">{item.topic}</p>
          <p className="shell-prereq-why">{item.why}</p>
        </li>
      ))}
      <p className="shell-block-note">
        {lang === 'zh'
          ? '先修不足时先补基础课，再读本课日志字段。'
          : 'Fill prerequisite gaps before treating this lesson as job-ready.'}
      </p>
    </ul>
  )
}

export function AnalystSkillBlock({ data, lang }: { data: AnalystBlockData; lang: 'zh' | 'en' }) {
  return (
    <div className="shell-analyst">
      <p className="shell-career-label">{lang === 'zh' ? '先收集' : 'Collect first'}</p>
      <ul>
        {data.artifacts.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
      <p className="shell-career-label">{lang === 'zh' ? '怎么读' : 'How to read'}</p>
      <p>{data.howToRead}</p>
      <p className="shell-career-label">{lang === 'zh' ? '分诊问题' : 'Triage questions'}</p>
      <ol>
        {data.triage.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ol>
      <p className="shell-career-label">{lang === 'zh' ? '常见误报' : 'False positives'}</p>
      <p>{data.falsePositives}</p>
      <CodeAnatomyBlock anatomy={data.sample} lang={lang} />
    </div>
  )
}

export function IrWorkflowBlock({ phases, lang }: { phases: IrPhase[]; lang: 'zh' | 'en' }) {
  return (
    <ol className="shell-ir">
      {phases.map((p) => (
        <li key={p.phase}>
          <p className="shell-ir-phase">{lang === 'zh' ? irPhaseLabel[p.phase].zh : irPhaseLabel[p.phase].en}</p>
          <p>{p.action}</p>
          <p className="shell-ir-ev">
            <span>{lang === 'zh' ? '证据' : 'Evidence'}</span>
            {p.evidence}
          </p>
        </li>
      ))}
    </ol>
  )
}

export function DefenderLabBlock({ lab, lang }: { lab: DefenderLab; lang: 'zh' | 'en' }) {
  return (
    <div className="shell-lab">
      <p className="shell-career-label">{lab.title}</p>
      <p>{lab.brief}</p>
      <CodeAnatomyBlock anatomy={lab.sample} lang={lang} />
      <ol>
        {lab.tasks.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
      <p className="shell-lab-map">
        <span>{lang === 'zh' ? '技术分类' : 'Technique map'}</span>
        {lab.techniqueMap}
      </p>
      <p className="shell-block-note">
        {lang === 'zh'
          ? '防御实验只读样例、写假设与分类，不含进攻工具或利用步骤。'
          : 'Defender lab: read samples, write hypotheses — no offensive tooling.'}
      </p>
    </div>
  )
}

export function RoleMapBlock({ roles, lang }: { roles: RoleMap; lang: 'zh' | 'en' }) {
  const rows = [
    { key: 'soc', label: lang === 'zh' ? '安全运营' : 'SOC', text: roles.soc },
    { key: 'ir', label: lang === 'zh' ? '应急响应' : 'IR', text: roles.ir },
    { key: 'appsec', label: lang === 'zh' ? '应用安全' : 'AppSec', text: roles.appsec },
  ]
  return (
    <ul className="shell-roles">
      {rows.map((r) => (
        <li key={r.key}>
          <p className="shell-career-label">{r.label}</p>
          <p>{r.text}</p>
        </li>
      ))}
    </ul>
  )
}

export function InterviewBlock({ items, lang }: { items: InterviewPrompt[]; lang: 'zh' | 'en' }) {
  return (
    <ul className="shell-interview">
      {items.map((item) => (
        <li key={item.prompt}>
          <p className="shell-interview-q">{item.prompt}</p>
          <p className="shell-interview-a">
            <span>{lang === 'zh' ? '期望深度' : 'Expected depth'}</span>
            {item.expected}
          </p>
        </li>
      ))}
    </ul>
  )
}

export function CodeAnatomyBlock({ anatomy, lang }: { anatomy: CodeAnatomy; lang: 'zh' | 'en' }) {
  return (
    <figure className="shell-code">
      <figcaption className="shell-code-caption">{anatomy.caption}</figcaption>
      <pre className={`shell-code-pre lang-${anatomy.language}`}>
        <code>{anatomy.snippet}</code>
      </pre>
      <p className="shell-code-notes">{anatomy.notes}</p>
      <p className="shell-block-note">
        {lang === 'zh'
          ? '结构示意 / 消毒日志或配置片段，不可运行，不含利用配方。'
          : 'Sanitized structure illustration only — not runnable, not a recipe.'}
      </p>
    </figure>
  )
}
