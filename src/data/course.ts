import { chapters as attackChapters, type Attack, type VisualKind } from './attacks.ts'
import type {
  AnalystBlockData,
  ArchitectureBlock,
  CaseExample,
  CodeAnatomy,
  DefenderLab,
  InterviewPrompt,
  IrPhase,
  MechStage,
  PrerequisiteItem,
  RoleMap,
  TelemetryItem,
} from './lesson-depth-types.ts'
import { getAttackDepth } from './depth/index.ts'
import { getCareerDepth } from './career/index.ts'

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
  telemetry?: TelemetryItem[]
  prerequisites?: PrerequisiteItem[]
  analyst?: AnalystBlockData
  irWorkflow?: IrPhase[]
  lab?: DefenderLab
  roles?: RoleMap
  interview?: InterviewPrompt[]
}

export type Lesson = {
  id: string
  slug: string
  globalIndex: number
  title: string
  titleZh: string
  definition: string
  definitionZh: string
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
    `${zhTitles[attack.id] ?? attack.title}相关组件如何工作，失败落在哪条信任边界`,
    '机制阶段推进时防御者能看到哪些日志与遥测',
    '检测与缓解架构：控制点及其失效模式',
    '公开案例如何对照影响与防御教训',
    '先修：本课用到的 TCP/IP、DNS、TLS、进程或身份基础',
    '收集哪些产物、如何分诊，并写出常见误报',
    '按检测、遏制、根除、恢复列出证据',
    '安全运营 / 应急响应 / 应用安全各自做什么',
    '用面试深度讲清机制与控制失效',
  ]
  if (depth?.objectives?.length) {
    return [...base.slice(0, 4), ...depth.objectives.slice(0, 2), ...base.slice(4)]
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

const zhMechanisms: Record<string, string> = {
  viruses: '病毒附着在可信文件或程序上；宿主被打开或运行时被激活，并试图继续复制。',
  ransomware: '落地后批量降低文件可用性，并索取恢复条件，有时同时威胁泄露数据。',
  trojans: '外表提供期望功能，诱使用户安装，内里执行未声明逻辑。',
  spyware: '在用户未充分知情的情况下观察输入、屏幕、位置或通信。',
  adware: '强推广告并改写浏览路径，可能把用户导向更高风险页面。',
  infostealers: '收集浏览器、会话与钱包等可被下游重放的秘密。',
  bots: '大量失陷设备接受同一指令平面，协同产生流量或执行任务。',
  worms: '利用网络可达性自行扩散，较少依赖单次用户点击。',
  keyloggers: '记录按键，从而触及口令与一次性验证信息。',
  rootkits: '改写系统提供给工具的视图，使恶意对象看起来消失或正常。',
  phishing: '假冒可信身份，诱导交出秘密、批准会话或点击。',
  'spear-phishing': '针对特定个人或团队定制语境，降低怀疑并推动敏感动作。',
  whaling: '瞄准能调动资金或机密的高管角色，用权威与紧迫施压。',
  baiting: '用免费介质或下载吸引好奇，把未知输入带进执行边界。',
  pretexting: '编造身份与故事，让核验流程交出重置、权限或资料。',
  dos: '用请求或流量占满服务容量，使合法用户无法完成事务。',
  ddos: '从许多来源同时饱和同一目标，单点封禁往往不够。',
  aitm: '在通信路径或仿冒前端插入，观察或改写本应端到端的会话。',
  'ip-spoofing': '伪造源地址字段，使接收方或沿途设备误判来源。',
  'arp-spoofing': '在局域网发布虚假的地址映射，把路径引向错误主机。',
  'dns-spoofing': '污染名字解析结果，让熟悉的域名指向错误地址。',
  'sql-injection': '不可信输入进入查询文本后，解析器可能把数据当成指令。',
  xss: '未按上下文编码的内容在他人浏览器里以本站身份执行。',
  csrf: '浏览器自动附带会话，服务端若只认 Cookie 就会误认用户意图。',
  clickjacking: '可见控件与实际点到的控件被拆开，点击落到被嵌入的真实页面。',
  'session-hijacking': '复制已登录证明并重放，从而不必知道口令。',
  'zero-day': '缺陷已被利用，而补丁尚未可用或尚未部署到暴露系统。',
  'brute-force': '对认证接口反复试秘密，直到校验通过或策略阻断。',
  'password-spraying': '用少量常见秘密横扫大量账户，使单账户失败落在锁定阈值之下。',
  'credential-stuffing': '把别处泄露的主体与秘密对拿到本站重放。',
  backdoor: '在正规鉴权路径之外留下可再次进入的隐蔽入口。',
  'cyber-espionage': '长期、低扰动地扩大可达范围并收集战略信息。',
  'insider-threats': '已授权主体的滥用或失误，使数据或权限越出职责边界。',
  'data-breach': '敏感数据暴露、被读取或离开组织控制边界。',
  'watering-hole': '污染目标群体常访问的站点，等待他们按日常习惯到来。',
  'supply-chain': '改写客户所信任的软件、更新或服务商通道。',
}

function buildAttackSteps(attack: Attack): LessonStep[] {
  const zh = zhTitles[attack.id] ?? attack.title
  const zhLine = zhTaglines[attack.id] ?? attack.tagline
  const depth = getAttackDepth(attack.id)
  if (!depth) {
    throw new Error(`Missing undergraduate depth enrichment for attack: ${attack.id}`)
  }
  const career = getCareerDepth(attack.id)
  if (!career) {
    throw new Error(`Missing job-skill enrichment for attack: ${attack.id}`)
  }

  const steps: LessonStep[] = [
    {
      id: 'meet',
      title: `认识${zh}`,
      body: `${zh}\n\n${zhLine}\n\n本课按「先修知识 → 机理 → 阶段与可见信号 → 架构 → 遥测 → 分析技能 → 检测架构 → 应急流程 → 防御实验 → 岗位分工 → 面试表述 → 影响 → 防御」展开。要求能讲清组件如何工作、失败落在何处，以及分析师拿到告警后先看什么。本课补的是岗位语言与值守判断，不能单独替代网络、操作系统与授权实验课。`,
      insight: `课程编号 #${attack.number}。只讲机理、架构、遥测与影响，不提供可操作的攻击步骤。`,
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
      id: 'prereq',
      title: '先修知识',
      body: '这一课默认你能把下列基础接到本模式上。缺哪一块，先补网络、操作系统或身份课，再回来读机理。',
      prerequisites: career.prerequisites,
      insight: '面试里「讲机制」之前，先证明你知道相关组件平时检查什么。',
      visualFocus: 'overview',
    },
    {
      id: 'internals',
      title: '组件机理与失败点',
      body: depth.internals,
      insight: '先讲清协议 / 操作系统 / 应用组件的正常状态机，再指出失败落在哪条信任边界。',
      visualFocus: 'mechanism',
      codeAnatomy: depth.internalsAnatomy,
    },
    {
      id: 'stages',
      title: '机制阶段与可见信号',
      body: `下列阶段描述因果链上的概念节点，并给出防御者在该阶段可能看到的日志或遥测——不是操作手册。\n\n机制摘要：${zhMechanisms[attack.id] ?? attack.mechanism}`,
      stages: depth.stages,
      insight: '能按阶段指出「哪条信任边界被越过」以及「值守台会出现什么异常」，比背诵黑话更重要。',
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
      id: 'telemetry',
      title: '防御者遥测',
      body: '把现象翻译成可采集的信号：来源、指标、为何能区分故障与滥用。阈值因环境而异，课堂关注「看什么、为何看」。',
      telemetry: depth.telemetry,
      insight: '没有外送日志与基线，机理讲得再清楚也无法值守。',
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
      id: 'detect',
      title: '检测与缓解架构',
      body: `${depth.controlFailures}\n\n沿检测架构图阅读：预防、检测、响应、恢复各自落在哪一层，以及哪一层单独失效时整条链仍可能被穿过。`,
      architecture: depth.detectArch,
      insight: '控制点要画在信任边界上；只堆产品名不算架构。',
      visualFocus: 'defend',
    },
    {
      id: 'impact',
      title: '影响面',
      body: `${depth.impactDeep}\n\n要点回顾：${zhMechanisms[attack.id] ?? attack.impact}`,
      insight: '同时用机密性、完整性、可用性追问：各坏到什么程度？是否连锁？',
      visualFocus: 'impact',
    },
    {
      id: 'defend',
      title: '防御洞见',
      body: `${depth.defendDeep}\n\n习惯级提示：先堵住这一课对应的廉价路径，再把信号接到值守与应急流程。`,
      insight: '优先堵住廉价成功路径：身份、补丁、分段、可见性与可验证备份。',
      visualFocus: 'defend',
    },
    {
      id: 'analyst',
      title: '分析师技能',
      body: '值守不是背告警标题。先固定要收集的产物，再按字段读消毒日志，用分诊问题决定升级还是关闭，并预先写下这类告警的常见误报。',
      analyst: career.analyst,
      insight: '能指出「这条日志缺了哪个字段就不能下结论」，比记住产品菜单更接近初级分析师工作。',
      visualFocus: 'mechanism',
    },
    {
      id: 'ir',
      title: '检测与应急流程',
      body: '把本课映射到检测 → 遏制 → 根除 → 恢复。每一阶段都要留下证据：看见了什么、隔离了什么、清掉了什么、如何证明可以回去生产。',
      irWorkflow: career.irWorkflow,
      insight: '遏制过早会毁掉证据，根除过窄会留下第二入口，恢复不轮换秘密等于把旧会话请回来。',
      visualFocus: 'defend',
    },
    {
      id: 'lab',
      title: '防御实验',
      body: '只做防守侧练习：阅读样例日志或告警，写出检测假设，映射到公开技术分类名称。不使用进攻工具，不复现利用。',
      lab: career.lab,
      insight: '实验产出是假设、字段与误报条件，不是「打穿靶机」。',
      visualFocus: 'mechanism',
    },
    {
      id: 'roles',
      title: '岗位分工',
      body: '同一主题在安全运营、应急响应与应用安全岗位上的日常动作不同。先分清谁先看见、谁做范围、谁改代码或配置。',
      roles: career.roles,
      insight: '初级岗位很少独自「解决攻击」，而是把本课信号接到正确的队列与升级路径。',
      visualFocus: 'defend',
    },
    {
      id: 'interview',
      title: '面试表述',
      body: '用下面的问题自测。期望深度是：正常组件如何工作、失败边界、可见信号、误报、以及你不会做的越界动作。',
      interview: career.interview,
      insight: '只会说攻击名字不够；要能讲到状态机、日志字段和控制失效。',
      visualFocus: 'overview',
    },
    {
      id: 'recap',
      title: '要点回顾',
      body: `请用自己的话回答：\n1. ${zh} 依赖的组件正常时如何工作，失败落在哪条边界？\n2. 按阶段列出防御者可见信号，并指出一个常见误报。\n3. 按检测、遏制、根除、恢复说出本课的证据。\n4. 用面试深度讲清机制，并说明安全运营、应急响应、应用安全各自做什么。\n\n能讲清机理、值守判断与岗位边界，即完成本课。这仍不能代替授权实验、值班实习与基础课成绩。`,
      insight: '转述成功 = 学会；只会复读术语还不够上岗。',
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
      'Unauthorized attempts to steal, disrupt, or abuse systems and data — a reading frame for components, trust boundaries, signals, and control failure.',
    definitionZh:
      '以未授权方式破坏、窃取或滥用系统与数据的企图——本课建立本科阅读框架：组件如何工作、失败落在哪条信任边界、防御者看见什么信号、控制为何会失效。',
    durationMin: 20,
    visual: 'intro',
    objectives: [
      '把攻击读成信任边界上的状态跃迁，而不是名词表',
      '用机密性 / 完整性 / 可用性描述影响',
      '指出认证、授权、完整性、解析四类常见失败点',
      '把阶段推进翻译成日志与遥测',
      '本课程地图：36 种常见模式 + 防御习惯',
      '为何只学机理、架构与检测，不学利用配方',
    ],
    steps: [
      {
        id: 'meet',
        title: '认识网络攻击',
        body: '每次攻击都在争夺同一类东西：计算时间、数据、身份凭证与信任关系。系统平时靠一组状态机运转：加载器决定执行谁，身份提供者决定会话签发给谁，解析器决定一段输入是数据还是指令，网络协议决定「声称的地址」是否被当真。攻击很少发明新物理定律，更多是让这些状态机在错误的输入或错误的信任假设下继续往前走。\n\n本科视角：先画出正常路径，再指出哪一条「本应可信」的假设被打破。名字只是索引。',
        insight: 'Windows、macOS、Linux、云与移动端都会成为目标——模式往往跨平台复用，因为信任边界的形状相似。',
        visualFocus: 'overview',
      },
      {
        id: 'origin',
        title: '威胁演进简史',
        body: '从早期自复制实验与邮件蠕虫，到犯罪产业化（勒索即服务、钓鱼套件）、再到供应链与云身份成为主战场——工具在变，被打破的边界类型相对稳定：执行完整性、身份会话、解析边界、路径信任与供应商信任。\n\n公开事件（Morris、ILOVEYOU、WannaCry、SolarWinds 等）用来对照影响尺度与当时缺失的控制，不是操作指南。',
        insight: '今天的「新」攻击常是旧模式在新信任边界上的重放：会话、更新通道、云身份。',
        visualFocus: 'overview',
        examples: [
          { name: 'Morris Worm', year: '1988', summary: '扩散过快造成大规模中断，催生正式事件响应与「可用性也是安全属性」。' },
          { name: 'WannaCry', year: '2017', summary: '补丁窗口叠加平坦网络，蠕虫式勒索把暴露面变成全域事件。' },
          { name: 'SolarWinds', year: '2020', summary: '客户侧签名验证通过，构建侧信任失败，说明签名不是行为证明。' },
        ],
      },
      {
        id: 'internals',
        title: '四类常见失败点',
        body: '后续 36 课会反复碰到同一组组件。执行边界：加载器与应用控制默认「用户打开或签名有效即可运行」，完整性被改写或未声明组件落地时，这条假设失效。身份边界：校验秘密或出示会话之后，系统把请求当成该主体；秘密可被猜、会话可被复制、流程可被豁免。解析边界：查询、标记语言与反序列化若把外部字节送进指令位置，数据与指令的区分消失。路径与名字边界：IP、ARP、DNS 与证书各自证明不同的事情，混用就会把可伪造字段当成身份。\n\n检测的共同前提是：这些状态机的裁决结果必须离开主机、进入可保留的日志。没有外送的「本机看起来正常」，在观察通道被污染时没有证明力。',
        insight: '先问「这个组件正常时检查什么」，再问「攻击让它少检查了哪一项」。',
        visualFocus: 'mechanism',
        codeAnatomy: {
          caption: '把事件翻译成边界问题（教学）',
          language: 'pseudo',
          snippet: `ask: which_state_machine_advanced?\n# loader / idp_session / parser / name_or_path / vendor_update\nask: which_check_was_skipped_or_spoofed?\nask: which_log_should_have_recorded_the_decision?\n# If no log left the host, detection architecture is incomplete`,
          notes: '用问题清单读新闻，不把新闻还原成操作步骤。',
        },
      },
      {
        id: 'stages',
        title: '机制阶段与可见信号',
        body: '一次事件可以按因果切开，但每一段都应对应防御者可能看见的东西。阶段表不是操作手册，而是值守地图：入口类别、边界被越过、权限或影响扩大、响应与恢复。',
        insight: '能说出「这一阶段日志里应出现什么」比背诵黑话更接近本科要求。',
        visualFocus: 'mechanism',
        stages: [
          { name: '资产与入口', detail: '目标是数据、身份、可用性还是情报？入口落在邮件、暴露面、供应链还是内部权限？', defenderSees: '暴露面清单、邮件网关、供应商通告。' },
          { name: '信任假设被打破', detail: '执行、身份、解析或路径中的哪一条检查没有按设计发生？', defenderSees: '完整性漂移、异常认证、解析错误、证书告警。' },
          { name: '影响扩大', detail: '从单点走到共享存储、特权身份或平坦网络。', defenderSees: '东西向流量、特权登录、批量数据访问。' },
          { name: '发现与恢复', detail: '控制是否缩短了发现时间，备份与身份轮换是否事先成立。', defenderSees: '告警延迟、恢复演练记录、会话吊销是否完成。' },
        ],
      },
      {
        id: 'telemetry',
        title: '防御者最少要有的遥测',
        body: '没有基线就没有异常。本科值守至少要能回答：谁登录了、什么被执行了、数据被谁读了、主机在跟谁说话、补丁与配置是否偏离。阈值因环境而异，课堂关注「看什么、为何看」。',
        insight: '控制可以失败；若连裁决日志都没有，失败会保持安静。',
        visualFocus: 'mechanism',
        telemetry: [
          { source: '身份提供者', indicator: '失败簇、新设备成功、MFA 被重置', why: '身份边界的裁决必须可审计。' },
          { source: '终端 / EDR', indicator: '异常父子进程、首次执行罕见发布者、代理失联', why: '执行边界与观察通道是否还在。' },
          { source: '应用与数据库审计', indicator: '动态查询热点、异常读取体积、未授权对象', why: '解析与数据边界。' },
          { source: '网络 / 代理 / DNS', indicator: '罕见目的地、解析结果突变、东西向管理协议', why: '路径与扩散。' },
        ],
      },
      {
        id: 'read',
        title: '每课怎么读',
        body: '每一攻击课按：溯源 → 组件机理与失败点 → 阶段与可见信号 → 架构 → 遥测 → 案例 → 结构示意 → 检测与缓解架构 → 影响 → 防御。\n\n机理回答「组件正常时如何工作、失败落在何处」；阶段回答「值守看见什么」；检测架构回答「哪一层控制单独失效时整条链仍可能被穿过」。',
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
        id: 'detect',
        title: '检测与缓解是架构问题',
        body: '预防降低入口成功率，检测缩短发现时间，响应切断会话与路径，恢复依赖事先成立的备份与身份轮换。任何一层都可以单独失效：只有意识培训没有 MFA；只有签名校验没有更新后行为观察；只有本机杀毒没有外送日志。\n\n后面防御课会把习惯画回这些层。现在先记住：控制点要落在信任边界上，并写明失效模式。',
        insight: '只堆产品名不算架构；要能指出「这一层没了，下一层靠什么看见」。',
        visualFocus: 'defend',
        architecture: {
          caption: '预防、检测、响应、恢复',
          nodes: [
            { id: 'prev', label: '预防（身份/补丁/编码）', role: 'defender' },
            { id: 'det', label: '检测（日志外送）', role: 'defender' },
            { id: 'rsp', label: '响应（隔离/吊销）', role: 'defender' },
            { id: 'rec', label: '恢复（不可变备份）', role: 'defender' },
            { id: 'tb', label: '综合信任边界', role: 'boundary' },
          ],
          edges: [
            { from: 'prev', to: 'tb', label: '减少越过' },
            { from: 'det', to: 'tb', label: '越过仍可见' },
            { from: 'rsp', to: 'tb', label: '切断持续' },
            { from: 'rec', to: 'tb', label: '限制停机' },
          ],
        },
      },
      {
        id: 'map',
        title: '课程地图',
        body: '后续章节覆盖 Huntress 归纳的 36 种常见网络攻击类型，按恶意软件、社会工程、网络、漏洞利用与其他模式组织，最后以防御习惯收束。其他模式章（暴力、喷洒、撞库、后门、间谍、内部、泄露、水坑、供应链）按与恶意软件、网络章相同的机理深度展开。左侧目录跟踪章节；右侧清单跟踪目标。',
        insight: '建议顺序：先恶意软件与社工，再网络与漏洞，最后身份/供应链；也可按作业主题跳读。',
        visualFocus: 'overview',
      },
      {
        id: 'prereq',
        title: '上岗前的先修地图',
        body: '安全运营、应急响应与应用安全的初级面试，通常默认你能把基础课接到告警上。网络：地址、端口、TCP 会话与 DNS 名字解析各自证明什么。传输：TLS 证书校验失败时为什么必须中止。系统：进程父子关系、用户权限、文件完整性与内存只是观察对象，不是本课要你去改写的目标。身份：认证、授权、会话与多因素各自挡住哪一类失败。缺这些，后面 36 课的日志字段会读成名词表。',
        prerequisites: [
          { topic: 'TCP/IP 与常见服务端口', why: '分诊时要能区分「谁在跟谁说话」和「服务是否本应暴露」。' },
          { topic: 'DNS 名字与解析路径', why: '钓鱼、水坑与解析污染都先表现为名字或最终主机异常。' },
          { topic: 'TLS 与证书校验', why: '路径插入与仿冒前端的第一信号经常是校验证书失败。' },
          { topic: '进程、权限与文件完整性', why: '恶意软件课的可见信号几乎都落在父子进程、哈希与自启动。' },
          { topic: '认证、会话与授权', why: '凭证滥用、会话重放与越权读取都走身份状态机。' },
        ],
        insight: '本课能建立阅读框架，不能代替计算机网络、操作系统与身份管理课程。',
        visualFocus: 'overview',
      },
      {
        id: 'ir',
        title: '应急四段怎么记',
        body: '检测：确认信号不是单纯故障，并固定时间线。遏制：限制继续扩散或继续读取，同时尽量保留证据。根除：去掉入口、持久化与被改写的信任材料。恢复：从已知良好状态回来，轮换秘密，并验证业务事务而不只是主机能开机。初级分析师通常做检测与升级；范围与恢复决策要升级给应急响应。',
        irWorkflow: [
          { phase: 'detect', action: '固定告警、相关日志与资产身份，写下当前假设。', evidence: '时间线、源系统、受影响主体。' },
          { phase: 'contain', action: '隔离主机、吊销会话或限制暴露面，避免边查边扩散。', evidence: '隔离工单、会话吊销记录。' },
          { phase: 'eradicate', action: '清除入口与残留，并核对第二持久化点。', evidence: '基线对照、密钥与账户清单。' },
          { phase: 'recover', action: '恢复服务、验证事务、轮换秘密并提高监视窗口。', evidence: '恢复演练记录、业务健康检查。' },
        ],
        insight: '能把一次新闻事件填进这四段，比背诵厂商流程名称更有用。',
        visualFocus: 'defend',
      },
      {
        id: 'roles',
        title: '三类初级岗位看什么',
        body: '安全运营分析师：分诊告警、补齐上下文、决定关闭或升级。应急响应：定范围、保全证据、协调遏制与恢复。应用安全：把失败点送回代码、配置与发布流程，并验证修复没有只挡一种写法。同一事件常三人接力，而不是一人包办。',
        roles: {
          soc: '先回答：这是故障、误报，还是需要升级的安全事件？证据是否足够？',
          ir: '先回答：影响范围多大、入口是否还在、恢复是否可信？',
          appsec: '先回答：哪条信任边界在设计或实现上失守，修复如何被测试证明？',
        },
        insight: '求职材料应写清你练习过哪一类动作，而不是写「学过 36 种攻击」。',
        visualFocus: 'defend',
      },
      {
        id: 'interview',
        title: '面试官要听的深度',
        body: '常见问题不是「列举攻击」，而是「解释这个机制，以及你作为分析师先看什么」。合格回答包含：正常组件检查什么、失败落在哪条边界、日志里哪个字段、一个误报、以及你不会在未授权环境做的事。本课程提供表述练习，不能代替实习值班、授权靶场报告和基础课成绩。',
        interview: [
          {
            prompt: '请解释一次你理解的安全事件，不要只报攻击名称。',
            expected: '资产、入口类别、被打破的信任边界、可见信号、影响的机密性/完整性/可用性，以及下一步该升级给谁。',
          },
          {
            prompt: '如果只有这一门模式课，你还缺什么才能做初级分析师？',
            expected: '网络与系统基础、日志检索、工单与升级纪律、授权实验记录，以及至少一个岗位方向的作品。',
          },
        ],
        insight: '诚实说明课程边界，比夸大「学完即可上岗」更像可雇佣的判断。',
        visualFocus: 'overview',
      },
      {
        id: 'ethos',
        title: '学习边界与职业伦理',
        body: '内容用于安全意识、防御工程与事件理解。我们描述原理、架构、遥测与后果，不提供漏洞利用代码、命令序列、绕过指南或武器化脚本。\n\n在实验课使用授权靶场时，仍应遵守学校与法律要求；把课堂技能默认用在防护、检测与响应岗位叙事中。',
        insight: '教育目标：能讲清组件失败点、可见信号与控制失效，并能向非技术同事说明影响。',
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
    definition:
      'Turn the 36 patterns into a repeatable stack: people, identity, patching, visibility, and resilience — with failure modes and telemetry.',
    definitionZh:
      '把 36 种模式收束为可重复的防护栈：人、身份、补丁、可见性与韧性——并写明每层控制的失效模式与应留下的遥测。',
    durationMin: 22,
    visual: 'defend',
    objectives: [
      '人员与流程',
      '身份',
      '补丁与配置',
      '可见性',
      '韧性',
      '指出每层控制单独失效时攻击如何继续',
      '用架构图把控制映射回信任边界',
      '写出本周可验证的一条改进',
    ],
    steps: [
      {
        id: 'stack',
        title: '防御是堆栈',
        body: '没有单一开关能挡住全部 36 种模式。有效防护是多层控制：降低入口成功率，缩短发现时间，并保证出事仍可恢复。前面每课的检测架构都是同一堆栈在不同边界上的投影。读堆栈时同时问失效模式：人员培训不能代替 MFA；MFA 若可被帮助台单独关闭仍会失败；补丁若无库存无法部署；EDR 若可被致盲则可见性消失；备份若可被同一管理员改写则恢复不成立。',
        insight: '控制点要画在信任边界上，并预先写好「这一层没了怎么办」。',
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
      {
        id: 'internals',
        title: '控制如何接到状态机上',
        body: '人员与流程接在「人是否把秘密或批准交给对方」这一决策点，失败模式是流程可被紧急叙事豁免。身份控制接在 IdP 签发会话之前，失败模式是遗留协议、可复制会话、帮助台旁路。补丁与配置接在解析器、驱动与暴露面，失败模式是没有组件库存或管理面直出公网。可见性接在所有裁决之后：认证、执行、数据读取必须外送。韧性接在恢复平面：备份的写权限必须与生产管理员分离。\n\n本科作业应能把任意一课的攻击，映射到「它试图让哪一层少做一次检查」。',
        insight: '习惯口号要翻译成状态机上的检查点，否则无法设计检测。',
        visualFocus: 'mechanism',
        codeAnatomy: {
          caption: '控制 → 检查点 → 失效（教学）',
          language: 'text',
          snippet: `people  -> decision_not_waived_by_urgency     fail: CEO-said override\nidentity-> session_requires_phishing_resistant_mfa fail: helpdesk_can_reset_alone\npatch   -> inventory_then_sla                 fail: unknown_component\nvisibility -> logs_leave_host                 fail: agent_silenced_and_local_only\nresilience -> restore_tested_and_immutable    fail: backup_writable_by_prod_admin`,
          notes: '每层都有可陈述的失效模式。',
        },
      },
      {
        id: 'people',
        title: '人员与流程',
        body: '定期开展钓鱼与社会工程意识训练，降低最常见入口的成功率。\n\n机理上，社会工程绕过的是显示层判断与口头核验，而不是密码学。有效的人员控制包含：带外核实、报告通道、帮助台标准脚本、财务双人复核，以及「紧急不能豁免」。失效模式：只做年度宣讲、用户转发原信、来电显示被当成身份。',
        insight: '从「人」开始：许多入侵仍靠紧迫感与信任骗过第一道关，但人不是唯一控制。',
        visualFocus: 'mechanism',
        telemetry: [
          { source: '报告通道', indicator: '用户报告量与网关漏报', why: '人是传感器，但需要通道。' },
          { source: '帮助台', indicator: '未回调的特权重置', why: '口头核验是否被执行。' },
          { source: '财务系统', indicator: '审批被紧急豁免', why: '流程边界是否还在。' },
        ],
      },
      {
        id: 'identity',
        title: '身份',
        body: '唯一口令、密码管理器与多因素认证，提高凭证类攻击的成本。\n\n身份状态机在秘密正确或会话有效时签发令牌。喷洒、填充与会话偷窃都利用「正确即可」。抗钓鱼多因素认证、唯一口令、泄漏口令拒绝、短寿命会话与权限变更后的吊销，分别堵住不同廉价路径。失效模式：服务账户豁免、遗留协议、改密不吊销旧会话。',
        insight: '身份层挡住填充、喷洒与会话偷窃的廉价成功。',
        visualFocus: 'defend',
        telemetry: [
          { source: 'IdP', indicator: '租户级失败用户数 vs 单账户锁定', why: '区分喷洒与暴力。' },
          { source: 'IdP', indicator: '新设备复用旧会话', why: '会话层重放。' },
          { source: '条件访问', indicator: '遗留协议登录', why: '现代挑战被绕过。' },
        ],
      },
      {
        id: 'patching',
        title: '补丁与配置',
        body: '让操作系统、应用与固件保持更新，关上许多由缺陷打开的门。\n\n补丁压缩的是缺陷窗口，配置压缩的是暴露面与默认信任。零日窗口内没有补丁，库存、最小权限与行为检测仍然有效。失效模式：通告来了不知道谁在跑该组件；浏览器长期不更新；管理面直出公网。',
        insight: '补丁与配置管理直接压缩蠕虫与漏洞利用窗口。',
        visualFocus: 'mechanism',
        telemetry: [
          { source: '资产 / SBOM', indicator: '组件版本与暴露标记', why: '没有库存就没有窗口管理。' },
          { source: '补丁系统', indicator: '发布后仍未部署的主机', why: '滞后窗口。' },
          { source: '暴露面扫描', indicator: '管理协议对公网开放', why: '配置边界。' },
        ],
      },
      {
        id: 'visibility',
        title: '可见性',
        body: '防火墙、终端检测与入侵检测帮助在预防失败后发现异常行为。\n\n可见性的机理是：裁决日志离开可能失陷的主机，并保留到足以覆盖驻留时间。Rootkit 攻击的就是观察通道；间谍活动赌的是日志只留几天。失效模式：代理可被本地管理员关闭、日志只存本机、没有身份与数据访问审计。',
        insight: '没有外送日志与端点信号，rootkit 与横向移动会变「安静」。',
        visualFocus: 'defend',
        telemetry: [
          { source: 'EDR 健康', indicator: '代理失联', why: '观察通道是否被争夺。' },
          { source: 'SIEM', indicator: '关键源超过保留期才开始调查', why: '驻留超过保留则无法还原。' },
          { source: '数据审计', indicator: '读取未记录', why: '泄露事件无法证明范围。' },
        ],
      },
      {
        id: 'resilience',
        title: '韧性',
        body: '经过演练的备份与恢复计划，削弱勒索与破坏性事件的停机。\n\n韧性不只是「有备份」，而是：离线或不可变、定期恢复演练、密钥与身份在恢复后轮换。勒索的失败点常常是恢复平面对失陷管理员可写。失效模式：从未做恢复演练、备份与生产同一权限域、恢复后旧会话与旧密钥仍有效。',
        insight: '勒索与破坏类事件最终考的是恢复是否真实可演练。',
        visualFocus: 'mechanism',
        telemetry: [
          { source: '备份控制台', indicator: '仓库被生产账户删除或改写', why: '恢复平面没有独立边界。' },
          { source: '演练记录', indicator: '恢复点年龄与实际可恢复性', why: '未演练的备份只是假设。' },
          { source: '身份', indicator: '恢复后未轮换的特权秘密', why: '入口可能仍在。' },
        ],
      },
      {
        id: 'detect',
        title: '失效模式对照',
        body: '把 36 课收成一张检查表：每一层控制都写出「单独失效时，哪类攻击会重新变得廉价」。人员层失效，钓鱼与借口重新便宜；身份层失效，填充与喷洒重新便宜；补丁层失效，蠕虫与已知缺陷重新便宜；可见性失效，后门、rootkit 与间谍重新安静；韧性失效，勒索与破坏重新变成停业。\n\n检测架构的任务不是宣称「已部署某产品」，而是证明这些失效模式会被另一层看见。',
        insight: '能指出失效模式，才算把习惯读成架构。',
        visualFocus: 'defend',
        architecture: {
          caption: '一层失效时，下一层必须看见',
          nodes: [
            { id: 'p', label: '人员失效', role: 'boundary' },
            { id: 'i', label: '身份层接住', role: 'defender' },
            { id: 'v', label: '可见性接住', role: 'defender' },
            { id: 'r', label: '韧性接住', role: 'defender' },
            { id: 'att', label: '廉价路径', role: 'attacker' },
          ],
          edges: [
            { from: 'att', to: 'p', label: '社工成功' },
            { from: 'p', to: 'i', label: 'MFA / 吊销仍应拦住会话滥用' },
            { from: 'i', to: 'v', label: '异常登录仍应告警' },
            { from: 'v', to: 'r', label: '发现后仍能恢复' },
          ],
        },
      },
      {
        id: 'examples',
        title: '对照案例（防御视角）',
        body: '用已学模式反着读事件：哪个习惯本可降损？把人员、身份、补丁、可见性与韧性逐条对照案例，写出「若早有控制 X，影响会从 Y 降到 Z」，并指出当时是哪一层失效。',
        examples: [
          { name: 'WannaCry / 补丁窗口', year: '2017', summary: '补丁滞后叠加平坦网络；韧性若未分段，恢复面一起受损。' },
          { name: '大规模钓鱼与凭证复用', year: '多年', summary: '人员意识必须与 MFA、唯一口令绑定，否则秘密交出后没有下一层。' },
          { name: '供应链与可见性', year: '2020+', summary: '签名验证通过后，仍需更新后行为与身份异常检测。' },
        ],
        insight: '复盘句式：若我们早有 X 控制，影响会从 Y 降到 Z；当时失效的是哪一层。',
        visualFocus: 'impact',
      },
      {
        id: 'lab',
        title: '防御实验：习惯对照表',
        body: '选一个公开事件摘要，只使用报道中的影响与教训，填写：相关先修知识、应收集的日志类型、一个检测假设、四段应急各自的证据、以及安全运营/应急/应用安全的分工。不要检索或编写利用步骤。',
        lab: {
          title: '公开事件的防守作业纸',
          brief: '把新闻读成值守与应急材料，而不是复现材料。',
          sample: {
            caption: '作业纸字段（示意）',
            language: 'text',
            snippet: `event=public_summary_only\nprereq=dns|tls|process|identity\nlogs_needed=idp,edr,proxy,backup\nhypothesis=...\nfp_condition=...\nir=detect/contain/eradicate/recover\nrole_soc=...\nrole_ir=...\nrole_appsec=...`,
            notes: '字段齐全即可，不要求还原攻击过程。',
          },
          tasks: [
            '写出该事件至少两条应收集的日志类型，并说明缺日志时不能下什么结论。',
            '写一条检测假设和一条误报条件。',
            '把事件映射到一条公开技术分类名称（只写名称与防御含义）。',
          ],
          techniqueMap: '按事件选择用户执行、有效账户、数据加密影响、利用面向公众的应用等公开分类名称，只用于沟通，不用于复现。',
        },
        insight: '作业评分看字段与判断，不看是否「打成功」。',
        visualFocus: 'mechanism',
      },
      {
        id: 'interview',
        title: '面试：把习惯讲成岗位动作',
        body: '面试官若问「你如何降低钓鱼或勒索风险」，不要只背五条习惯。要能说到检查点、遥测、失效模式，以及初级分析师在告警队列里做什么。',
        interview: [
          {
            prompt: '人员培训为什么不能单独挡住凭证钓鱼？',
            expected: '显示层判断会失败；还需要协议身份检查、报告通道，以及抗钓鱼多因素认证让秘密交出后仍不能轻易建立会话。',
          },
          {
            prompt: '备份存在为什么仍可能恢复失败？',
            expected: '恢复平面若对失陷管理员可写，或从未演练，或恢复后旧会话与旧密钥仍有效。',
          },
        ],
        insight: '把习惯翻译成岗位动作，才接近可雇佣的表述。',
        visualFocus: 'defend',
      },
      {
        id: 'close',
        title: '继续练习',
        body: '回到目录，挑一类你最陌生的攻击，重走「机理 → 阶段与可见信号 → 检测架构」。交作业时附：一张信任边界草图、该阶段的两条遥测、一个控制失效模式、一个公开案例影响摘要，以及一条本周可验证的防护动作。',
        insight: '能转述机理、信号与失效模式，才算真正学会。',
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
    definitionZh: zhTaglines[attack.id] ?? attack.tagline,
    durationMin: 26,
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
