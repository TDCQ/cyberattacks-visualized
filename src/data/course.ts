import { chapters as attackChapters, defenseTips, type Attack, type VisualKind } from './attacks.ts'
import type { ArchitectureBlock, CaseExample, CodeAnatomy, MechStage } from './lesson-depth-types.ts'
import { getAttackDepth } from './depth/index.ts'

export type LessonStep = {
  id: string
  title: string
  body: string
  insight?: string
  visualFocus?: 'overview' | 'mechanism' | 'impact' | 'defend'
  stages?: MechStage[]
  examples?: CaseExample[]
  architecture?: ArchitectureBlock
  codeAnatomy?: CodeAnatomy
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
  const depth = getAttackDepth(attack.id)
  const base = [
    `${zhTitles[attack.id] ?? attack.title}的定义与历史语境`,
    '机制阶段与信任边界（架构级）',
    '公开案例的影响与教训',
    '对业务与个人的典型影响面',
    '防御者应优先关注的信号与习惯',
  ]
  if (depth?.objectives?.length) {
    return [...base.slice(0, 3), ...depth.objectives.slice(0, 2), base[4]]
  }
  return base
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
  const depth = getAttackDepth(attack.id)
  if (!depth) {
    throw new Error(`Missing undergraduate depth enrichment for attack: ${attack.id}`)
  }

  const steps: LessonStep[] = [
    {
      id: 'meet',
      title: `认识${zh}`,
      body: `${zh}（${attack.title}）\n\n${zhLine}\n\n英文要点：${attack.tagline}\n\n本课按「溯源 → 阶段 → 架构 → 案例 → 结构示意 → 影响 → 防御」展开，供信息安全本科教学使用。`,
      insight: `课程编号 #${attack.number}。只讲机制、架构与影响，不提供可操作的攻击步骤。`,
      visualFocus: 'overview',
    },
    {
      id: 'origin',
      title: '溯源与语境',
      body: depth.origin,
      insight: '把名称放回技术史：分类是学习脚手架，现实事件常跨越多类模式。',
      visualFocus: 'overview',
    },
    {
      id: 'stages',
      title: '机制阶段',
      body: `下列阶段描述因果链上的概念节点，用于课堂讨论与默写提纲——不是操作手册。\n\n对照英文摘要：${attack.mechanism}`,
      stages: depth.stages,
      insight: '能按阶段指出「哪条信任边界被越过」，比背诵黑话更重要。',
      visualFocus: 'mechanism',
    },
    {
      id: 'architecture',
      title: '架构与信任边界',
      body: '先辨认攻击方、受害方、防御方与资产，再沿边阅读「信任在何处被假设、又在何处被打破」。',
      architecture: depth.architecture,
      insight: '架构图回答「谁与谁交互」；阶段表回答「时间上怎样推进」。',
      visualFocus: 'mechanism',
    },
    {
      id: 'examples',
      title: '公开案例',
      body: '以下为公开报道与行业报告中的对照材料，聚焦影响与防御教训。',
      examples: depth.examples,
      insight: '案例用来校准「坏到什么程度」，不是用来复现。',
      visualFocus: 'impact',
    },
  ]

  if (depth.codeAnatomy) {
    steps.push({
      id: 'anatomy',
      title: '结构示意',
      body: '阅读消毒后的日志 / 配置 / 伪代码结构，理解防御者在产物里看什么字段与不变量。',
      codeAnatomy: depth.codeAnatomy,
      insight: '结构示意不可运行；若读起来像利用配方，说明越界了——本站不会提供那种内容。',
      visualFocus: 'mechanism',
    })
  }

  steps.push(
    {
      id: 'impact',
      title: '影响面',
      body: `${depth.impactDeep}\n\n要点回顾：${attack.impact}`,
      insight: '同时用机密性、完整性、可用性追问：各坏到什么程度？是否连锁？',
      visualFocus: 'impact',
    },
    {
      id: 'defend',
      title: '防御洞见',
      body: `${depth.defendDeep}\n\n习惯级提示：${attack.defenderTip}`,
      insight: '优先堵住廉价成功路径：身份、补丁、分段、可见性与可验证备份。',
      visualFocus: 'defend',
    },
    {
      id: 'recap',
      title: '要点回顾',
      body: `请用自己的话回答：\n1. ${zh} 的历史语境与定义是什么？\n2. 画出至少四个架构角色与一条被打破的信任边界。\n3. 举一个公开案例并说明其影响类型。\n4. 本周能先加固哪一条防御习惯？\n\n能向同学讲清机制阶段与架构，即完成本课。`,
      insight: '转述成功 = 学会；只会复读英文术语还不够。',
      visualFocus: 'overview',
    },
  )

  return steps
}

function buildIntroLesson(): Lesson {
  return {
    id: 'what-is-cyberattack',
    slug: 'what-is-cyberattack',
    globalIndex: 1,
    title: 'What is a cyberattack?',
    titleZh: '什么是网络攻击？',
    definition:
      '以未授权方式破坏、窃取或滥用系统与数据的企图——本课从防御视角建立本科级阅读框架：溯源、阶段、架构、案例与习惯。',
    durationMin: 14,
    visual: 'intro',
    objectives: [
      '网络攻击与「正常故障」的区别',
      '用机密性 / 完整性 / 可用性（CIA）描述影响',
      '常见攻击被如何归类（恶意软件、社工、网络、漏洞等）',
      '机制阶段 + 信任边界架构的阅读法',
      '本课程地图：36 种常见模式 + 防御习惯',
      '为何只学概念、不学利用配方',
    ],
    steps: [
      {
        id: 'meet',
        title: '认识网络攻击',
        body: '每次攻击都在争夺同一类东西：计算时间、数据、身份凭证与信任关系。攻击者用不同手段逼近这些目标；防守者则用分层控制抬高代价并缩短发现—恢复时间。\n\n本科视角：把「事件」同时读成技术失败与流程/信任失败，而不是只记恶意软件名字。',
        insight: 'Windows、macOS、Linux、云与移动端都会成为目标——模式往往跨平台复用。',
        visualFocus: 'overview',
      },
      {
        id: 'origin',
        title: '威胁演进简史',
        body: '从早期自复制实验与邮件蠕虫，到犯罪产业化（勒索即服务、钓鱼套件）、再到供应链与云身份成为主战场——工具在变，争抢的资产类型相对稳定：会话、密钥、数据与可用性。\n\n公开事件（Morris、ILOVEYOU、WannaCry、SolarWinds 等）是对照「影响尺度」的教材，不是操作指南。',
        insight: '历史帮助建立直觉：今天的「新」攻击常是旧模式在新信任边界上的重放。',
        visualFocus: 'overview',
        examples: [
          { name: 'Morris Worm', year: '1988', summary: '早期蠕虫因扩散过快造成大规模中断，催生正式事件响应机制。' },
          { name: 'WannaCry', year: '2017', summary: '蠕虫式勒索展示补丁窗口与平坦网络的代价。' },
          { name: 'SolarWinds', year: '2020', summary: '供应链信任被滥用，说明「已签名更新」仍需检测与分段。' },
        ],
      },
      {
        id: 'layers',
        title: '攻击落在哪一层',
        body: '有的攻击落在程序（恶意软件），有的落在人（钓鱼与借口），有的落在链路（中间人、拒绝服务），有的落在软件弱点（注入、跨站），有的落在身份与供应链。同一事件常跨越多层——分类是地图图例，不是互斥抽屉。',
        insight: '作业建议：给新闻事件同时打上 1–2 个类别标签并说明理由。',
        visualFocus: 'mechanism',
        stages: [
          { name: '资产与动因', detail: '攻击者要什么：钱、数据、停机、情报？' },
          { name: '入口类别', detail: '邮件、暴露面、供应链、内部人员……只记类别。' },
          { name: '信任边界', detail: '哪一个「本应可信」的假设被打破？' },
          { name: '影响类型', detail: 'CIA 哪些受损？是否有连锁？' },
          { name: '防御控制', detail: '预防、检测、响应、恢复各有什么杠杆？' },
        ],
      },
      {
        id: 'read',
        title: '五段阅读法',
        body: '本课程每一攻击课按：溯源 → 机制阶段 → 架构（信任边界）→ 公开案例 →（可选）结构示意 → 影响 → 防御习惯。\n\n机制回答「大致怎样发生」，架构回答「谁与谁」、案例回答「坏到什么量级」，洞见回答「先加固什么」。',
        insight: '若某段文字开始像操作步骤或可复制利用，请立刻停下——本站刻意不含配方。',
        visualFocus: 'impact',
        architecture: {
          caption: '课程阅读框架中的角色',
          nodes: [
            { id: 'att', label: '攻击模式', role: 'attacker' },
            { id: 'asset', label: '资产 / 数据', role: 'asset' },
            { id: 'vic', label: '组织 / 用户', role: 'victim' },
            { id: 'def', label: '控制与监测', role: 'defender' },
            { id: 'tb', label: '信任边界', role: 'boundary' },
          ],
          edges: [
            { from: 'att', to: 'tb', label: '试图越过' },
            { from: 'tb', to: 'asset', label: '保护' },
            { from: 'def', to: 'tb', label: '加固 / 监视' },
            { from: 'att', to: 'vic', label: '影响' },
          ],
        },
      },
      {
        id: 'map',
        title: '课程地图',
        body: '后续章节覆盖 Huntress 归纳的 36 种常见网络攻击类型，按恶意软件、社会工程、网络、漏洞利用与其他模式组织，最后以防御习惯收束。左侧目录跟踪章节；右侧清单跟踪目标；底部步骤条在课内前进。',
        insight: '建议学习顺序：先恶意软件与社工，再网络与漏洞，最后身份/供应链；也可按作业主题跳读。',
        visualFocus: 'overview',
      },
      {
        id: 'ethos',
        title: '学习边界与职业伦理',
        body: '内容用于安全意识、防御工程与事件理解。我们描述原理、架构与后果，不提供漏洞利用代码、命令序列、绕过指南或武器化脚本。\n\n在实验课使用授权靶场时，仍应遵守学校与法律要求；把课堂技能默认用在防护、检测与响应岗位叙事中。',
        insight: '教育目标：更快识别风险叙事，选择可落地的防护与检测习惯，并能向非技术同事讲清影响。',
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
    definition: '把 36 种模式收束为可重复的防护栈：人、身份、补丁、可见性与韧性——并会画对照架构。',
    durationMin: 16,
    visual: 'defend',
    objectives: [
      ...defenseTips.map((t) => t.title),
      '用架构图把控制映射回信任边界',
      '写出本周可验证的一条改进',
    ],
    steps: [
      {
        id: 'stack',
        title: '防御是堆栈',
        body: '没有单一开关能挡住全部 36 种模式。有效防护是多层控制的组合：降低入口成功率，缩短发现时间，并保证出事仍可恢复。把前面每课的「防御洞见」看成同一堆栈上的不同层，而不是互不相关的清单。',
        insight: 'Huntress 等从业者强调习惯与可见性，而不是口号。',
        visualFocus: 'overview',
        architecture: {
          caption: '防御堆栈与攻击面的对照',
          nodes: [
            { id: 'people', label: '人员与流程', role: 'defender' },
            { id: 'id', label: '身份', role: 'defender' },
            { id: 'patch', label: '补丁 / 配置', role: 'defender' },
            { id: 'vis', label: '可见性', role: 'defender' },
            { id: 'res', label: '韧性备份', role: 'defender' },
            { id: 'tb', label: '综合信任边界', role: 'boundary' },
            { id: 'att', label: '各类攻击模式', role: 'attacker' },
          ],
          edges: [
            { from: 'att', to: 'tb', label: '廉价路径试探' },
            { from: 'people', to: 'tb', label: '降低社工成功率' },
            { from: 'id', to: 'tb', label: '提高凭证代价' },
            { from: 'patch', to: 'tb', label: '缩小暴露面' },
            { from: 'vis', to: 'tb', label: '缩短发现' },
            { from: 'res', to: 'tb', label: '保证恢复' },
          ],
        },
      },
      ...defenseTips.map(
        (tip, i): LessonStep => ({
          id: tip.title.toLowerCase(),
          title: tip.title,
          body:
            tip.body +
            (i === 4
              ? '\n\n韧性不只是「有备份」，而是：离线/不可变、定期恢复演练、密钥与身份在恢复后轮换。'
              : ''),
          insight:
            i === 0
              ? '从「人」开始：许多入侵仍靠紧迫感与信任骗过第一道关。'
              : i === 1
                ? '身份层挡住填充、喷洒与会话偷窃的廉价成功。'
                : i === 2
                  ? '补丁与配置管理直接压缩蠕虫与漏洞利用窗口。'
                  : i === 3
                    ? '没有外送日志与端点信号，rootkit 与横向移动会变「安静」。'
                    : '勒索与破坏类事件最终考的是恢复是否真实可演练。',
          visualFocus: i % 2 === 0 ? 'mechanism' : 'defend',
        }),
      ),
      {
        id: 'examples',
        title: '对照案例（防御视角）',
        body: '用已学模式反着读事件：哪个习惯本可降损？把人员、身份、补丁、可见性与韧性逐条对照案例，写出「若早有控制 X，影响会从 Y 降到 Z」。',
        examples: [
          { name: 'WannaCry / 补丁窗口', year: '2017', summary: '暴露「补丁 + 分段」同时缺失时的蠕虫税。' },
          { name: '大规模钓鱼与凭证复用', year: '多年', summary: '说明人员意识必须与 MFA / 密码管理器绑定才有牙齿。' },
          { name: '供应链与可见性', year: '2020+', summary: '仅靠边界防火墙不够，需要检测到异常更新行为与身份异常。' },
        ],
        insight: '复盘句式：若我们早有 X 控制，影响会从 Y 降到 Z。',
        visualFocus: 'impact',
      },
      {
        id: 'close',
        title: '继续练习',
        body: '回到目录，挑一类你最陌生的攻击重走「阶段 + 架构」两步。交作业时附：一张信任边界草图、一个公开案例影响摘要、一条本周可验证的防护动作（例如启用 MFA、检查备份恢复点、清理浏览器扩展）。',
        insight: '复习比刷完更重要：能转述机制与架构，才算真正学会。',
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
    durationMin: 12,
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
