import assert from 'node:assert/strict'
import { test } from 'node:test'
import { allAttackCount, chapters, pillars } from '../src/data/attacks.ts'
import {
  allLessons,
  courseChapters,
  getLesson,
  totalLessonCount,
  totalStepCount,
} from '../src/data/course.ts'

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

test('course shell has intro + 36 attacks + defend lessons', () => {
  assert.ok(totalLessonCount() >= 38)
  assert.ok(getLesson('what-is-cyberattack'))
  assert.ok(getLesson('defense-habits'))
  assert.ok(getLesson('viruses'))
  assert.equal(
    allLessons.filter((l) => l.attackNumber != null).length,
    36,
  )
})

test('each lesson has multiple schematic steps and learning objectives', () => {
  assert.ok(totalStepCount() > 100)
  for (const lesson of allLessons) {
    assert.ok(lesson.steps.length >= 4, lesson.slug)
    assert.ok(lesson.objectives.length >= 4, lesson.slug)
    assert.ok(lesson.titleZh.length > 0, lesson.slug)
    for (const step of lesson.steps) {
      assert.ok(step.title.length > 1, `${lesson.slug}/${step.id}`)
      assert.ok(step.body.length > 20, `${lesson.slug}/${step.id}`)
    }
  }
})

test('course chapters nest lessons with Chinese UI labels', () => {
  assert.ok(courseChapters.length >= 7)
  for (const ch of courseChapters) {
    assert.ok(ch.titleZh.length > 0, ch.id)
    assert.ok(ch.indexLabel.length >= 2, ch.id)
    assert.ok(ch.lessons.length >= 1, ch.id)
  }
})
