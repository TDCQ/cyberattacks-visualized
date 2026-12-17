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
}

export type CodeAnatomy = {
  caption: string
  language: 'pseudo' | 'log' | 'config' | 'http' | 'text'
  snippet: string
  notes: string
}

/** Per-attack undergraduate teaching enrichment (defensive / educational). */
export type AttackDepth = {
  origin: string
  stages: MechStage[]
  examples: CaseExample[]
  architecture: ArchitectureBlock
  codeAnatomy?: CodeAnatomy
  impactDeep: string
  defendDeep: string
  objectives?: string[]
}
