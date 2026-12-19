export type ArchRole = 'attacker' | 'victim' | 'defender' | 'boundary' | 'asset' | 'infra'

export type ArchitectureBlock = {
  caption: string
  nodes: { id: string; label: string; role: ArchRole }[]
  edges: { from: string; to: string; label?: string }[]
}

export type CaseExample = {
  name: string
  year?: string
  summary: string
}

export type MechStage = {
  name: string
  detail: string
  /** What a defender can observe at this stage (logs / telemetry) */
  defenderSees?: string
}

export type CodeAnatomy = {
  caption: string
  language: 'pseudo' | 'log' | 'config' | 'http' | 'text'
  snippet: string
  notes: string
}

export type TelemetryItem = {
  source: string
  indicator: string
  why: string
}

/** Per-attack undergraduate teaching enrichment (defensive / educational). */
export type AttackDepth = {
  origin: string
  /** How the relevant protocol / OS / app component actually works */
  internals: string
  internalsAnatomy?: CodeAnatomy
  stages: MechStage[]
  examples: CaseExample[]
  architecture: ArchitectureBlock
  codeAnatomy?: CodeAnatomy
  /** Logs, telemetry, and indicators a defender can collect */
  telemetry: TelemetryItem[]
  /** Detection + mitigation architecture */
  detectArch: ArchitectureBlock
  controlFailures: string
  impactDeep: string
  defendDeep: string
  objectives?: string[]
}
