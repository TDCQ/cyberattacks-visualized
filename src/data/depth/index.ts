import type { AttackDepth } from '../lesson-depth-types.ts'
import { malwareDepth } from './malware.ts'
import { socialDepth } from './social.ts'
import { networkDepth } from './network.ts'
import { vulnDepth } from './vuln.ts'
import { otherDepth } from './other.ts'

export const attackDepthById: Record<string, AttackDepth> = {
  ...malwareDepth,
  ...socialDepth,
  ...networkDepth,
  ...vulnDepth,
  ...otherDepth,
}

export function getAttackDepth(id: string): AttackDepth | undefined {
  return attackDepthById[id]
}

export function allDepthIds(): string[] {
  return Object.keys(attackDepthById)
}
