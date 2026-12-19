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

export type PrerequisiteItem = {
  topic: string
  why: string
}

export type AnalystBlockData = {
  artifacts: string[]
  howToRead: string
  triage: string[]
  falsePositives: string
  sample: CodeAnatomy
}

export type IrPhase = {
  phase: 'detect' | 'contain' | 'eradicate' | 'recover'
  action: string
  evidence: string
}

export type DefenderLab = {
  title: string
  brief: string
  sample: CodeAnatomy
  tasks: string[]
  techniqueMap: string
}

export type RoleMap = {
  soc: string
  ir: string
  appsec: string
}

export type InterviewPrompt = {
  prompt: string
  expected: string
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

/** Job-relevant defensive skills layered on each attack lesson. */
export type CareerDepth = {
  prerequisites: PrerequisiteItem[]
  analyst: AnalystBlockData
  irWorkflow: IrPhase[]
  lab: DefenderLab
  roles: RoleMap
  interview: InterviewPrompt[]
}
