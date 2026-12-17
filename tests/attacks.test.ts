import assert from 'node:assert/strict'
import { test } from 'node:test'
import { allAttackCount, chapters, pillars } from '../src/data/attacks.ts'

test('covers all 36 Huntress attack types', () => {
  assert.equal(allAttackCount(), 36)
  const numbers = chapters.flatMap((c) => c.attacks.map((a) => a.number)).sort((a, b) => a - b)
  assert.deepEqual(
    numbers,
    Array.from({ length: 36 }, (_, i) => i + 1),
  )
})

test('every attack has educational fields and no empty tips', () => {
  for (const chapter of chapters) {
    for (const attack of chapter.attacks) {
      assert.ok(attack.title.length > 2, attack.id)
      assert.ok(attack.mechanism.length > 40, attack.id)
      assert.ok(attack.impact.length > 20, attack.id)
      assert.ok(attack.defenderTip.length > 20, attack.id)
      assert.ok(attack.visual, attack.id)
    }
  }
})

test('pillar chapter ids resolve', () => {
  const ids = new Set(chapters.map((c) => c.id))
  for (const pillar of pillars) {
    assert.ok(ids.has(pillar.id), pillar.id)
  }
})

test('content stays educational (no recipe keywords in mechanisms)', () => {
  const banned = [/\bpayload\b/i, /\bmetasploit\b/i, /\bexploit code\b/i, /\bstep[- ]by[- ]step\b/i]
  for (const chapter of chapters) {
    for (const attack of chapter.attacks) {
      const blob = `${attack.mechanism} ${attack.impact} ${attack.defenderTip}`
      for (const re of banned) {
        assert.equal(re.test(blob), false, `${attack.id} matched ${re}`)
      }
    }
  }
})
