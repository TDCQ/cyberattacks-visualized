import type { ArchitectureBlock, CaseExample, CodeAnatomy, MechStage } from '../../data/lesson-depth-types.ts'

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
          </div>
        </li>
      ))}
      <p className="shell-block-note">
        {lang === 'zh'
          ? '以上为机制阶段示意，用于理解因果链，不是可操作步骤。'
          : 'Mechanism stages for understanding causality — not operational instructions.'}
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
