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
import { allDepthIds, getAttackDepth } from '../src/data/depth/index.ts'
import { allCareerIds, getCareerDepth } from '../src/data/career/index.ts'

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
  assert.ok(totalStepCount() > 200)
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

test('every attack lesson has unique undergraduate depth blocks', () => {
  const attackIds = chapters.flatMap((c) => c.attacks.map((a) => a.id))
  assert.equal(allDepthIds().length, 36)
  for (const id of attackIds) {
    const depth = getAttackDepth(id)
    assert.ok(depth, id)
    assert.ok(depth!.origin.length > 80, `${id} origin`)
    assert.ok(depth!.internals.length > 140, `${id} internals`)
    assert.ok(depth!.internalsAnatomy, `${id} internalsAnatomy`)
    assert.ok(depth!.stages.length >= 4, `${id} stages`)
    for (const stage of depth!.stages) {
      assert.ok(stage.defenderSees && stage.defenderSees.length > 6, `${id} defenderSees`)
    }
    assert.ok(depth!.examples.length >= 3, `${id} examples`)
    assert.ok(depth!.architecture.nodes.length >= 4, `${id} arch nodes`)
    assert.ok(depth!.architecture.edges.length >= 3, `${id} arch edges`)
    assert.ok(depth!.telemetry.length >= 4, `${id} telemetry`)
    assert.ok(depth!.detectArch.nodes.length >= 3, `${id} detectArch nodes`)
    assert.ok(depth!.detectArch.edges.length >= 3, `${id} detectArch edges`)
    assert.ok(depth!.controlFailures.length > 40, `${id} controlFailures`)
    assert.ok(depth!.codeAnatomy, `${id} codeAnatomy`)
    assert.ok(depth!.impactDeep.length > 60, `${id} impactDeep`)
    assert.ok(depth!.defendDeep.length > 60, `${id} defendDeep`)
  }

  for (const lesson of allLessons.filter((l) => l.attackNumber != null)) {
    const ids = new Set(lesson.steps.map((s) => s.id))
    for (const need of [
      'origin',
      'internals',
      'stages',
      'architecture',
      'telemetry',
      'examples',
      'detect',
      'impact',
      'defend',
      'prereq',
      'analyst',
      'ir',
      'lab',
      'roles',
      'interview',
    ]) {
      assert.ok(ids.has(need), `${lesson.slug} missing ${need}`)
    }
    assert.ok(lesson.definitionZh.length > 8, `${lesson.slug} definitionZh`)
    assert.equal(/^[A-Za-z][A-Za-z0-9 +/()-]*$/.test(lesson.steps.find((s) => s.id === 'defend')?.title ?? ''), false)
    const internalsStep = lesson.steps.find((s) => s.id === 'internals')
    assert.ok((internalsStep?.body.length ?? 0) > 140, `${lesson.slug} internals body`)
    const stageStep = lesson.steps.find((s) => s.id === 'stages')
    assert.ok((stageStep?.stages?.length ?? 0) >= 4, lesson.slug)
    assert.ok(
      stageStep?.stages?.every((s) => Boolean(s.defenderSees)),
      `${lesson.slug} stages missing defenderSees`,
    )
    const archStep = lesson.steps.find((s) => s.id === 'architecture')
    assert.ok(archStep?.architecture, lesson.slug)
    const telemStep = lesson.steps.find((s) => s.id === 'telemetry')
    assert.ok((telemStep?.telemetry?.length ?? 0) >= 4, `${lesson.slug} telemetry`)
    const detectStep = lesson.steps.find((s) => s.id === 'detect')
    assert.ok(detectStep?.architecture, `${lesson.slug} detect arch`)
    const exStep = lesson.steps.find((s) => s.id === 'examples')
    assert.ok((exStep?.examples?.length ?? 0) >= 3, lesson.slug)
    const prereq = lesson.steps.find((s) => s.id === 'prereq')
    assert.ok((prereq?.prerequisites?.length ?? 0) >= 4, `${lesson.slug} prereq`)
    const analyst = lesson.steps.find((s) => s.id === 'analyst')
    assert.ok((analyst?.analyst?.artifacts.length ?? 0) >= 3, `${lesson.slug} analyst artifacts`)
    assert.ok((analyst?.analyst?.triage.length ?? 0) >= 3, `${lesson.slug} triage`)
    const ir = lesson.steps.find((s) => s.id === 'ir')
    assert.deepEqual(
      ir?.irWorkflow?.map((p) => p.phase),
      ['detect', 'contain', 'eradicate', 'recover'],
      `${lesson.slug} ir phases`,
    )
    const lab = lesson.steps.find((s) => s.id === 'lab')
    assert.ok((lab?.lab?.tasks.length ?? 0) >= 3, `${lesson.slug} lab tasks`)
    const roles = lesson.steps.find((s) => s.id === 'roles')
    assert.ok(roles?.roles?.soc && roles.roles.ir && roles.roles.appsec, `${lesson.slug} roles`)
    const interview = lesson.steps.find((s) => s.id === 'interview')
    assert.ok((interview?.interview?.length ?? 0) >= 2, `${lesson.slug} interview`)
  }
})

test('every attack has job-skill career depth', () => {
  const attackIds = chapters.flatMap((c) => c.attacks.map((a) => a.id))
  assert.equal(allCareerIds().length, 36)
  for (const id of attackIds) {
    const career = getCareerDepth(id)
    assert.ok(career, id)
    assert.ok(career!.prerequisites.length >= 4, `${id} prerequisites`)
    const prereqBlob = career!.prerequisites.map((p) => `${p.topic} ${p.why}`).join(' ')
    assert.ok(
      /TCP\/IP|DNS|TLS|进程|内存|身份|认证|会话|操作系统/.test(prereqBlob),
      `${id} stack prerequisite`,
    )
    assert.ok(career!.analyst.howToRead.length > 40, `${id} howToRead`)
    assert.ok(career!.analyst.falsePositives.length > 20, `${id} falsePositives`)
    assert.equal(career!.irWorkflow.length, 4, `${id} ir`)
    assert.ok(career!.lab.techniqueMap.length > 10, `${id} techniqueMap`)
    assert.ok(career!.interview.length >= 2, `${id} interview`)
    for (const item of career!.interview) {
      assert.ok(item.expected.length > 36, `${id} expected depth`)
    }
  }
})

test('depth content stays educational (no recipe keywords)', () => {
  const banned = [/\bpayload\b/i, /\bmetasploit\b/i, /\bexploit code\b/i, /\bstep[- ]by[- ]step\b/i]
  for (const lesson of allLessons) {
    for (const step of lesson.steps) {
      const parts = [
        step.body,
        step.insight ?? '',
        ...(step.stages?.map((s) => `${s.name} ${s.detail} ${s.defenderSees ?? ''}`) ?? []),
        ...(step.examples?.map((e) => `${e.name} ${e.summary}`) ?? []),
        ...(step.telemetry?.map((t) => `${t.source} ${t.indicator} ${t.why}`) ?? []),
        ...(step.prerequisites?.map((p) => `${p.topic} ${p.why}`) ?? []),
        step.analyst?.howToRead ?? '',
        step.analyst?.falsePositives ?? '',
        ...(step.analyst?.artifacts ?? []),
        ...(step.analyst?.triage ?? []),
        step.analyst?.sample.snippet ?? '',
        ...(step.irWorkflow?.map((p) => `${p.action} ${p.evidence}`) ?? []),
        step.lab?.brief ?? '',
        step.lab?.techniqueMap ?? '',
        step.lab?.sample.snippet ?? '',
        ...(step.lab?.tasks ?? []),
        step.roles ? `${step.roles.soc} ${step.roles.ir} ${step.roles.appsec}` : '',
        ...(step.interview?.map((i) => `${i.prompt} ${i.expected}`) ?? []),
        step.architecture?.caption ?? '',
        step.codeAnatomy?.snippet ?? '',
        step.codeAnatomy?.notes ?? '',
      ]
      const blob = parts.join('\n')
      for (const re of banned) {
        assert.equal(re.test(blob), false, `${lesson.slug}/${step.id} matched ${re}`)
      }
    }
  }
})

test('intro and defend lessons include internals, telemetry, and detection depth', () => {
  const intro = getLesson('what-is-cyberattack')!
  assert.ok(intro.steps.length >= 8)
  assert.ok(intro.steps.some((s) => s.id === 'internals' && s.body.length > 140))
  assert.ok(intro.steps.some((s) => s.examples?.length))
  assert.ok(intro.steps.some((s) => s.architecture))
  assert.ok(intro.steps.some((s) => (s.stages?.length ?? 0) >= 4))
  assert.ok(intro.steps.some((s) => (s.telemetry?.length ?? 0) >= 4))
  assert.ok(intro.steps.some((s) => s.id === 'detect' && s.architecture))
  assert.ok(intro.steps.some((s) => s.id === 'prereq' && (s.prerequisites?.length ?? 0) >= 4))
  assert.ok(intro.steps.some((s) => s.id === 'ir' && (s.irWorkflow?.length ?? 0) === 4))
  assert.ok(intro.steps.some((s) => s.id === 'roles' && s.roles))
  assert.ok(intro.steps.some((s) => s.id === 'interview' && (s.interview?.length ?? 0) >= 2))
  assert.ok(intro.definitionZh.includes('信任边界'))

  const defend = getLesson('defense-habits')!
  assert.ok(defend.steps.some((s) => s.id === 'internals' && s.body.length > 140))
  assert.ok(defend.steps.some((s) => s.architecture))
  assert.ok(defend.steps.some((s) => s.examples?.length))
  assert.ok(defend.steps.filter((s) => (s.telemetry?.length ?? 0) >= 3).length >= 4)
  assert.ok(defend.steps.some((s) => s.id === 'detect' && s.architecture))
  assert.ok(defend.steps.some((s) => s.id === 'people' && s.title === '人员与流程'))
  assert.ok(defend.steps.some((s) => s.id === 'identity' && s.title === '身份'))
  assert.ok(defend.steps.some((s) => s.id === 'lab' && s.lab))
  assert.ok(defend.steps.some((s) => s.id === 'interview' && (s.interview?.length ?? 0) >= 2))
})

test('chinese mode titles are not leftover english habit names', () => {
  const defend = getLesson('defense-habits')!
  for (const step of defend.steps) {
    assert.equal(['People', 'Identity', 'Patching', 'Visibility', 'Resilience'].includes(step.title), false, step.title)
  }
})

test('other chapter matches malware depth floors', () => {
  const otherIds = [
    'brute-force',
    'password-spraying',
    'credential-stuffing',
    'backdoor',
    'cyber-espionage',
    'insider-threats',
    'data-breach',
    'watering-hole',
    'supply-chain',
  ]
  for (const id of otherIds) {
    const depth = getAttackDepth(id)!
    assert.ok(depth.internals.length > 160, `${id} other internals`)
    assert.ok(depth.examples.length >= 3, `${id} other examples`)
    assert.ok(depth.telemetry.length >= 4, `${id} other telemetry`)
  }
})
