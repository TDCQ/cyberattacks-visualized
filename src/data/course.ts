import { chapters as attackChapters, defenseTips, type Attack, type VisualKind } from './attacks.ts'

export type LessonStep = {
  id: string
  title: string
  body: string
  insight?: string
  visualFocus?: 'overview' | 'mechanism' | 'impact' | 'defend'
}

export type Lesson = {
  id: string
  slug: string
  globalIndex: number
  title: string
  titleZh: string
  definition: string
  durationMin: number
  visual: VisualKind | 'intro' | 'defend'
  objectives: string[]
  steps: LessonStep[]
  attackNumber?: number
}

export type CourseChapter = {
  id: string
  indexLabel: string
  title: string
  titleZh: string
  lessons: Lesson[]
}

export const brand = {
  name: 'Attack Patterns',
  nameZh: '攻击模式可视化',
  tagline: '常见网络攻击概念',
}

export const modeTabs = [
  { id: 'tutorial', label: '教程', active: true },
  { id: 'playground', label: '练习场', active: false },
  { id: 'practice', label: '练习', active: false },
  { id: 'reference', label: '参考', active: false },
] as const

const zhTitles: Record<string, string> = {
  viruses: '病毒',
  ransomware: '勒索软件',
  trojans: '特洛伊木马',
  spyware: '间谍软件',
  adware: '广告软件',
  infostealers: '信息窃取器',
  bots: '僵尸网络',
  worms: '蠕虫',
  keyloggers: '键盘记录器',
  rootkits: 'Rootkit',
  phishing: '钓鱼',
  'spear-phishing': '鱼叉式钓鱼',
  whaling: '捕鲸攻击',
  baiting: '诱饵攻击',
  pretexting: '借口攻击',
  dos: '拒绝服务',
  ddos: '分布式拒绝服务',
  aitm: '中间人攻击',
  'ip-spoofing': 'IP 欺骗',
  'arp-spoofing': 'ARP 欺骗',
  'dns-spoofing': 'DNS 欺骗',
  'sql-injection': 'SQL 注入',
  xss: '跨站脚本',
  csrf: '跨站请求伪造',
  clickjacking: '点击劫持',
  'session-hijacking': '会话劫持',
  'zero-day': '零日漏洞利用',
  'brute-force': '暴力破解',
  'password-spraying': '密码喷洒',
  'credential-stuffing': '凭证填充',
  backdoor: '后门',
  'cyber-espionage': '网络间谍活动',
  'insider-threats': '内部威胁',
  'data-breach': '数据泄露',
  'watering-hole': '水坑攻击',
  'supply-chain': '供应链攻击',
}

const chapterZh: Record<string, { titleZh: string; indexLabel: string }> = {
  intro: { titleZh: '基础', indexLabel: '01' },
  malware: { titleZh: '恶意软件', indexLabel: '02' },
  social: { titleZh: '社会工程', indexLabel: '03' },
  network: { titleZh: '网络攻击', indexLabel: '04' },
  vuln: { titleZh: '漏洞利用', indexLabel: '05' },
  other: { titleZh: '其他模式', indexLabel: '06' },
  defend: { titleZh: '防御习惯', indexLabel: '07' },
}

function attackObjectives(attack: Attack): string[] {
  return [
    `${zhTitles[attack.id] ?? attack.title}是什么、为何危险`,
    '攻击链路中的关键环节（概念级）',
    '对业务与个人的典型影响',
    '防御者应优先关注的信号与习惯',
    '如何把本课要点映射到日常防护',
  ]
}

const zhTaglines: Record<string, string> = {
  viruses: '寄生在可信文件上的恶意代码，宿主被打开时被激活。',
  ransomware: '加密或锁定数据，并勒索支付以换取恢复。',
  trojans: '伪装成有用软件，诱使你主动安装。',
  spyware: '在后台静默监视设备上的活动。',
  adware: '强推广告，并可能把你导向更危险的页面。',
  infostealers: '专偷凭证、Cookie 与钱包等「值钱」数据。',
  bots: '大量被控设备听从远程指令协同作恶。',
  worms: '几乎不靠用户点击，也能自行在网络中扩散。',
  keyloggers: '记录每一次按键，包括密码。',
  rootkits: '用伪装层把其他恶意软件藏出视野。',
  phishing: '大规模假冒可信身份，骗取秘密或点击。',
  'spear-phishing': '针对特定个人/团队定制的社工诱饵。',
  whaling: '瞄准高管的高收益社会工程。',
  baiting: '用「免费好处」诱惑你付出隐藏代价。',
  pretexting: '编造可信身份与故事以换取信任。',
  dos: '用流量或畸形请求拖垮服务。',
  ddos: '从大量来源同时淹没同一目标。',
  aitm: '插在你与真实服务之间观察或篡改流量。',
  'ip-spoofing': '伪造数据包的「回信地址」。',
  'arp-spoofing': '在局域网谎称自己拥有某 IP。',
  'dns-spoofing': '污染域名解析，把名字指到错误地址。',
  'sql-injection': '通过未妥善处理的输入改写数据库意图。',
  xss: '把脚本注入到他人浏览器的站点上下文中执行。',
  csrf: '挟持已登录浏览器去发起非本意请求。',
  clickjacking: '用透明层偷走你点击的真实含义。',
  'session-hijacking': '偷走「已登录」令牌以冒充身份。',
  'zero-day': '在补丁出现前利用未知漏洞。',
  'brute-force': '对单一目标反复试错直到猜中。',
  'password-spraying': '用少量常见密码横扫大量账户。',
  'credential-stuffing': '把别处泄露的账密拿去撞库。',
  backdoor: '绕过正常认证的隐蔽入口。',
  'cyber-espionage': '以窃密为目的的长期潜伏行动。',
  'insider-threats': '来自已有权限的人的滥用或失误。',
  'data-breach': '敏感数据越界被访问或披露的结果。',
  'watering-hole': '污染目标群体常去的站点。',
  'supply-chain': '攻破你信任的供应商以触达客户。',
}

function buildAttackSteps(attack: Attack): LessonStep[] {
  const zh = zhTitles[attack.id] ?? attack.title
  const zhLine = zhTaglines[attack.id] ?? attack.tagline
  return [
    {
      id: 'meet',
      title: `认识${zh}`,
      body: `${zh}（${attack.title}）\n\n${zhLine}\n\n英文要点：${attack.tagline}`,
      insight: `课程编号 #${attack.number}。只讲机制与影响，不提供可操作的攻击步骤。`,
      visualFocus: 'overview',
    },
    {
      id: 'mechanism',
      title: '机制示意',
      body: `把右侧/中央示意图当成因果地图：入口 → 作用 → 扩散或驻留。\n\n${attack.mechanism}\n\n（以上为概念级描述，不是操作步骤。）`,
      insight: '能指出「哪里被骗/被滥用」，比记住黑话更重要。',
      visualFocus: 'mechanism',
    },
    {
      id: 'impact',
      title: '影响面',
      body: `一旦成功，常见后果包括：\n\n${attack.impact}\n\n影响常会叠加：停机、数据丢失、凭证失窃与后续横向移动可能同时发生。`,
      insight: '评估风险时同时问：机密性、完整性、可用性各自会坏到什么程度？',
      visualFocus: 'impact',
    },
    {
      id: 'defend',
      title: '防御洞见',
      body: `防御者优先动作（习惯级，非工具菜谱）：\n\n${attack.defenderTip}`,
      insight: '优先堵住「廉价成功」：身份加固、补丁、分段与可验证备份，通常比追逐单一技术更划算。',
      visualFocus: 'defend',
    },
    {
      id: 'recap',
      title: '要点回顾',
      body: `请用自己的话回答三问：\n1. ${zh} 大致怎样发生？\n2. 坏在哪里（对业务/个人）？\n3. 本周能先加固哪一条习惯？\n\n能向同事讲清机制与影响，即完成本课——无需任何攻击细节。`,
      insight: '转述成功 = 学会；只会复读英文术语还不够。',
      visualFocus: 'overview',
    },
  ]
}

function buildIntroLesson(): Lesson {
  return {
    id: 'what-is-cyberattack',
    slug: 'what-is-cyberattack',
    globalIndex: 1,
    title: 'What is a cyberattack?',
    titleZh: '什么是网络攻击？',
    definition: '以未授权方式破坏、窃取或滥用系统与数据的企图——本课从防御视角看清常见模式。',
    durationMin: 8,
    visual: 'intro',
    objectives: [
      '网络攻击与「正常故障」的区别',
      '常见攻击被如何归类（恶意软件、社工、网络、漏洞等）',
      '机制 / 影响 / 防御习惯三层阅读法',
      '本课程的地图：36 种常见模式',
      '为何只学概念、不学利用配方',
    ],
    steps: [
      {
        id: 'meet',
        title: '认识网络攻击',
        body: '每次攻击都在争夺同一类东西：计算时间、数据、身份凭证与信任关系。攻击者用不同手段逼近这些目标；防守者则用分层控制抬高代价。',
        insight: 'Windows、macOS、Linux、云与移动端都会成为目标——模式往往跨平台复用。',
        visualFocus: 'overview',
      },
      {
        id: 'layers',
        title: '攻击落在哪一层',
        body: '有的攻击落在程序（恶意软件），有的落在人（钓鱼与借口），有的落在链路（中间人、拒绝服务），有的落在软件弱点（注入、跨站）。同一事件常跨越多层。',
        insight: '分类是学习脚手架，不是互斥的抽屉。',
        visualFocus: 'mechanism',
      },
      {
        id: 'read',
        title: '三层阅读法',
        body: '每一课按「机制 → 影响 → 防御洞见」展开。机制回答「大致怎样发生」，影响回答「坏在哪里」，洞见回答「先加固什么」。',
        insight: '若某段文字开始像操作步骤，请立刻停下——本站刻意不含利用配方。',
        visualFocus: 'impact',
      },
      {
        id: 'map',
        title: '课程地图',
        body: '后续章节覆盖 Huntress 归纳的 36 种常见网络攻击类型，按恶意软件、社会工程、网络、漏洞利用与其他模式组织，最后以防御习惯收束。',
        insight: '左侧目录显示章节进度；右侧清单跟踪本课目标；底部步骤条在课内前进。',
        visualFocus: 'overview',
      },
      {
        id: 'ethos',
        title: '学习边界',
        body: '内容用于安全意识与防御教育。我们描述原理与后果，不提供漏洞利用代码、命令序列或绕过指南。',
        insight: '教育目标：更快识别风险叙事，并选择可落地的防护习惯。',
        visualFocus: 'defend',
      },
    ],
  }
}

function buildDefendLesson(startIndex: number): Lesson {
  return {
    id: 'defense-habits',
    slug: 'defense-habits',
    globalIndex: startIndex,
    title: 'Defense habits',
    titleZh: '防御是一套习惯',
    definition: '把前面学到的模式收束为可重复的防护栈：人、身份、补丁、可见性与韧性。',
    durationMin: 10,
    visual: 'defend',
    objectives: defenseTips.map((t) => t.title),
    steps: [
      {
        id: 'stack',
        title: '防御是堆栈',
        body: '没有单一开关能挡住全部 36 种模式。有效防护是多层控制的组合：降低入口成功率，缩短发现时间，并保证出事仍可恢复。',
        insight: 'Huntress 等从业者强调习惯与可见性，而不是口号。',
        visualFocus: 'overview',
      },
      ...defenseTips.map(
        (tip, i): LessonStep => ({
          id: tip.title.toLowerCase(),
          title: tip.title,
          body: tip.body,
          insight: i === 0 ? '从「人」开始：许多入侵仍靠紧迫感与信任骗过第一道关。' : undefined,
          visualFocus: i % 2 === 0 ? 'mechanism' : 'defend',
        }),
      ),
      {
        id: 'close',
        title: '继续练习',
        body: '回到目录，挑一类你最陌生的攻击重走一遍。试着用自己的话画出机制图，并写下一条本周能落地的防护动作。',
        insight: '复习比刷完更重要：能转述机制，才算真正学会。',
        visualFocus: 'overview',
      },
    ],
  }
}

function lessonFromAttack(attack: Attack, globalIndex: number): Lesson {
  const titleZh = zhTitles[attack.id] ?? attack.title
  return {
    id: attack.id,
    slug: attack.id,
    globalIndex,
    title: attack.title,
    titleZh,
    definition: attack.tagline,
    durationMin: 6,
    visual: attack.visual,
    attackNumber: attack.number,
    objectives: attackObjectives(attack),
    steps: buildAttackSteps(attack),
  }
}

function buildCourse(): CourseChapter[] {
  let globalIndex = 1
  const intro = buildIntroLesson()
  globalIndex = 2

  const attackParts: CourseChapter[] = attackChapters.map((ch) => {
    const meta = chapterZh[ch.id]
    const lessons = ch.attacks.map((a) => {
      const lesson = lessonFromAttack(a, globalIndex)
      globalIndex += 1
      return lesson
    })
    return {
      id: ch.id,
      indexLabel: meta.indexLabel,
      title: ch.title,
      titleZh: meta.titleZh,
      lessons,
    }
  })

  const defend = buildDefendLesson(globalIndex)

  return [
    {
      id: 'intro',
      indexLabel: chapterZh.intro.indexLabel,
      title: 'Foundations',
      titleZh: chapterZh.intro.titleZh,
      lessons: [intro],
    },
    ...attackParts,
    {
      id: 'defend',
      indexLabel: chapterZh.defend.indexLabel,
      title: 'Defense',
      titleZh: chapterZh.defend.titleZh,
      lessons: [defend],
    },
  ]
}

export const courseChapters: CourseChapter[] = buildCourse()

export const allLessons: Lesson[] = courseChapters.flatMap((c) => c.lessons)

export function getLesson(slug: string): Lesson | undefined {
  return allLessons.find((l) => l.slug === slug || l.id === slug)
}

export function getChapterForLesson(slug: string): CourseChapter | undefined {
  return courseChapters.find((c) => c.lessons.some((l) => l.slug === slug || l.id === slug))
}

export function totalLessonCount(): number {
  return allLessons.length
}

export function totalStepCount(): number {
  return allLessons.reduce((n, l) => n + l.steps.length, 0)
}

export function adjacentLesson(slug: string, dir: -1 | 1): Lesson | undefined {
  const i = allLessons.findIndex((l) => l.slug === slug || l.id === slug)
  if (i < 0) return undefined
  return allLessons[i + dir]
}

export function firstLesson(): Lesson {
  return allLessons[0]
}

export const source = {
  label: 'Huntress — The 36 Most Common Cyberattacks',
  url: 'https://www.huntress.com/blog/most-common-cyberattacks',
}
