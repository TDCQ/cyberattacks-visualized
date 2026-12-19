import type { CareerDepth } from '../lesson-depth-types.ts'
import { malwareCareer } from './malware.ts'
import { socialCareer } from './social.ts'
import { networkCareer } from './network.ts'
import { vulnCareer } from './vuln.ts'
import { otherCareer } from './other.ts'

export const careerDepthById: Record<string, CareerDepth> = {
  ...malwareCareer,
  ...socialCareer,
  ...networkCareer,
  ...vulnCareer,
  ...otherCareer,
}

export function getCareerDepth(id: string): CareerDepth | undefined {
  return careerDepthById[id]
}

export function allCareerIds(): string[] {
  return Object.keys(careerDepthById)
}
