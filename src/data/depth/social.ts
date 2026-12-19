import type { AttackDepth } from '../lesson-depth-types.ts'

export const socialDepth: Record<string, AttackDepth> = {
  phishing: {
    origin:
      '钓鱼把线下「假冒权威」搬到可规模复制的电子渠道。核心不是密码学突破，而是绕过系统校验，诱导人交出秘密或批准会话。本科应把它读成身份验证接口上的社会层失败。钓鱼把显示层身份与协议层身份拆开：用户看见品牌与紧迫措辞，网关与浏览器则应核对发件域对齐、最终主机与证书主体。规模化投递让「看起来像」成为默认攻击面。',
    internals:
      '邮件与消息系统把「显示名、品牌外观、链接文字」呈现给用户，而协议层另有一套身份：信封发件域、SPF/DKIM/DMARC 对齐、最终落地 URL 与证书主体。失败点是人脑用显示层做决策，而组织若未强制对齐检查，网关也会放过「看起来像」的信。OAuth 授权页本身可以是合法 IdP 界面，危险在于应用身份与权限范围被误判。会话一旦建立，后续滥用走的是正常登录通道。',
    internalsAnatomy: {
      caption: '显示层 vs 协议层身份',
      language: 'text',
      snippet: `display.from = "Payroll <payroll@trusted.example>"\nenvelope.from_domain = other.example\ndmarc = fail_or_unaligned\nfinal_url.host != brand_expected\n# Decision must use protocol identity, not display`,
      notes: '教学生读头字段与最终主机，不提供伪造邮件写法。',
    },
    stages: [
      { name: '模板与投递', detail: '批量发出紧迫叙事。', defenderSees: '相似主题突增、新发件域。' },
      { name: '显示层呈现', detail: '品牌与显示名制造熟悉感。', defenderSees: 'DMARC 失败、显示名与域不一致。' },
      { name: '诱导交互', detail: '登录、授权、下载或回拨。', defenderSees: '用户报告、代理记录最终 URL。' },
      { name: '会话失窃', detail: '口令或令牌被用于真实服务。', defenderSees: '新设备登录、邮箱规则被改。' },
    ],
    examples: [
      { name: 'Google Docs OAuth 钓鱼', year: '2017', summary: '合法授权页被滥用于诱导过度授权，教训在应用身份判断。' },
      { name: 'Twitter 账户劫持诈骗', year: '2020', summary: '高信任公开渠道被接管后传播极快。' },
      { name: 'BEC 电汇模式', year: '2010s+', summary: '财务流程缺少双人复核时的典型损失。' },
    ],
    architecture: {
      caption: '显示身份 / 协议身份 / 用户决策',
      nodes: [
        { id: 'att', label: '投递方', role: 'attacker' },
        { id: 'mail', label: '邮件/消息通道', role: 'infra' },
        { id: 'user', label: '收件人', role: 'victim' },
        { id: 'tb', label: '身份判断边界', role: 'boundary' },
        { id: 'idp', label: '真实登录/授权', role: 'asset' },
        { id: 'gw', label: '邮件网关', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'mail', label: '投递' },
        { from: 'mail', to: 'user', label: '显示层' },
        { from: 'user', to: 'tb', label: '是否交出秘密' },
        { from: 'tb', to: 'idp', label: '真实会话' },
        { from: 'gw', to: 'mail', label: '对齐与信誉检查' },
      ],
    },
    telemetry: [
      { source: '邮件网关', indicator: 'DMARC 失败或未对齐', why: '协议身份与显示身份分裂。' },
      { source: '代理', indicator: '点击后最终主机异常', why: '文字链接与落地页可不一致。' },
      { source: 'IdP', indicator: '新设备或新 OAuth 授权', why: '秘密被用于真实服务。' },
      { source: '邮箱审计', indicator: '收件规则被改写', why: '接管后的持久化信号。' },
    ],
    detectArch: {
      caption: '缓解：对齐检查、报告通道、抗钓鱼 MFA',
      nodes: [
        { id: 'dmarc', label: 'SPF/DKIM/DMARC', role: 'defender' },
        { id: 'report', label: '一键报告', role: 'defender' },
        { id: 'mfa', label: '抗钓鱼 MFA', role: 'defender' },
        { id: 'tb', label: '决策边界', role: 'boundary' },
      ],
      edges: [
        { from: 'dmarc', to: 'tb', label: '过滤未对齐邮件' },
        { from: 'report', to: 'tb', label: '把人变成传感器' },
        { from: 'mfa', to: 'tb', label: '绑定真实源' },
      ],
    },
    controlFailures:
      '只做年度意识培训、网关不执行 DMARC 拒绝；用户转发原信而不是报告；短信 MFA 可被实时中继。',
    codeAnatomy: {
      caption: '消毒邮件头（教学字段）',
      language: 'text',
      snippet: `From: "Payroll" <payroll@trusted.example>\nReturn-Path: bounce@other.example\nAuthentication-Results: dmarc=fail\n# Hover/final URL host differs from brand`,
      notes: '读对齐结果与最终主机，不讨论如何让检查通过。',
    },
    impactDeep:
      '账户接管、电汇欺诈、后续入侵起点。单点邮箱失陷常扩散到通讯录与财务流程。账户接管、电汇欺诈与后续入侵常从一封被信以为真的信开始。邮箱失陷还会扩散到通讯录，把一次点击变成组织级事件。',
    defendDeep:
      '带外核实；检查域名与最终 URL；报告而非转发；抗钓鱼 MFA；财务双人复核。带外核实敏感请求，检查最终 URL 与发件域，把可疑信报告给安全团队而不是转发。抗钓鱼 MFA 与财务双人复核把秘密被交出去之后的损失截住。',
    objectives: ['区分显示层与协议层身份', '读懂 DMARC 失败的含义', '说明 OAuth 授权页为何仍可能被误用'],
  },

  'spear-phishing': {
    origin:
      '鱼叉式钓鱼把广谱模板收窄到特定个人或团队，用职务、项目与供应商关系降低怀疑。过滤更易漏报，流程控制权重上升。鱼叉式钓鱼用职务、项目与供应商关系降低怀疑。网关擅长抓大规模重复内容，对低量、高语境的信件召回更差，因此敏感动作必须离开收件箱。',
    internals:
      '组织通讯录、公开履历与外包关系构成「可被检索的上下文图」。鱼叉消息的可信度来自这些真实碎片，而不是更复杂的恶意代码。邮件网关的信誉模型擅长抓大规模重复内容，对「只发给财务三人、引用真实项目名」的信件召回更差。失败点是：敏感动作（改收款账户、开邮箱规则、下载「合同」）只依赖一封看起来合理的信。带外核实与双人控制把决策从收件箱移到另一条通道。',
    internalsAnatomy: {
      caption: '上下文图与动作门槛',
      language: 'text',
      snippet: `context = role ∪ project ∪ vendor_relationship\nmail.looks_plausible = uses(context)\n# Sensitive action requires second channel + second person\n# Failure: plausible mail alone authorizes payment or access`,
      notes: '讨论动作门槛，不讨论如何收集上下文。',
    },
    stages: [
      { name: '选定对象与语境', detail: '针对岗位与正在进行的工作。', defenderSees: '通常无技术信号，依赖人员报告。' },
      { name: '高可信投递', detail: '个性化称呼与内部用语。', defenderSees: '网关可能判为正常；需看发件域对齐。' },
      { name: '诱导敏感动作', detail: '改账户、开附件、授权应用。', defenderSees: '财务变更请求、新邮箱规则。' },
      { name: '业务损失', detail: '资金或数据离开。', defenderSees: '异常付款、外发邮件。' },
    ],
    examples: [
      { name: 'RSA 相关鱼叉讨论', year: '2011', summary: '公开叙述中定向邮件作为进入叙事，推动高价值岗位加固。' },
      { name: '供应商改账欺诈', year: '多年', summary: '个性化「更新银行信息」造成电汇损失。' },
      { name: '研究机构定向邮件', year: '多年', summary: '针对项目组的诱饵说明个性化不等于真实。' },
    ],
    architecture: {
      caption: '上下文可信 vs 动作授权',
      nodes: [
        { id: 'att', label: '定向投递', role: 'attacker' },
        { id: 'ctx', label: '公开/内部语境', role: 'infra' },
        { id: 'user', label: '目标员工', role: 'victim' },
        { id: 'tb', label: '敏感动作边界', role: 'boundary' },
        { id: 'fin', label: '付款/权限系统', role: 'asset' },
        { id: 'ctl', label: '双人/带外控制', role: 'defender' },
      ],
      edges: [
        { from: 'ctx', to: 'att', label: '提供真实碎片' },
        { from: 'att', to: 'user', label: '个性化信件' },
        { from: 'user', to: 'tb', label: '是否执行敏感动作' },
        { from: 'ctl', to: 'tb', label: '第二通道核实' },
        { from: 'tb', to: 'fin', label: '资金或权限' },
      ],
    },
    telemetry: [
      { source: '邮件', indicator: '低量、高个性化、新域', why: '广谱规则召回差。' },
      { source: '财务系统', indicator: '收款账户变更', why: '鱼叉常瞄准付款主数据。' },
      { source: '邮箱审计', indicator: '新转发规则', why: '接管后的隐蔽通道。' },
      { source: '人员报告', indicator: '「这封信有点怪」', why: '定向攻击依赖人作为传感器。' },
    ],
    detectArch: {
      caption: '缓解：动作门槛、带外核实、财务变更监控',
      nodes: [
        { id: 'oob', label: '带外核实', role: 'defender' },
        { id: 'dual', label: '双人复核', role: 'defender' },
        { id: 'mon', label: '主数据变更监控', role: 'defender' },
        { id: 'tb', label: '动作边界', role: 'boundary' },
      ],
      edges: [
        { from: 'oob', to: 'tb', label: '换通道确认' },
        { from: 'dual', to: 'tb', label: '第二人批准' },
        { from: 'mon', to: 'tb', label: '发现账户被改' },
      ],
    },
    controlFailures:
      '网关「看起来正常」就放行；财务允许邮件单独改收款账户；高管助理被要求「不要声张」。',
    codeAnatomy: {
      caption: '付款主数据变更审计（示意）',
      language: 'log',
      snippet: `vendor=ACME bank_account changed requested_via=email ticket=none\nsecond_approver=missing\n# Hold payment until out-of-band confirm`,
      notes: '敏感主数据变更必须离开邮件通道。',
    },
    impactDeep:
      '成功率高于广谱钓鱼；可导致定向恶意软件或资金损失。一次成功常对准财务改账、邮箱规则或特权访问，损失高于广谱钓鱼。通讯录与项目信息暴露会让后续诱饵更可信。',
    defendDeep:
      '个性化不等于真实；敏感动作换通道；财务双人复核；保护通讯录与项目信息暴露面。敏感动作换通道核实并做双人复核，监控收款主数据变更，保护通讯录与项目暴露面。培训强调「合理」不等于「可执行」。',
    objectives: ['解释网关对低量定向信的局限', '把敏感动作移出邮件', '用财务审计发现改账'],
  },

  whaling: {
    origin:
      '捕鲸针对高管与财务负责人，用「来自最高层」或法律/并购叙事制造不可延误的压力。单次成功的金额与权限往往远高于普通钓鱼。捕鲸把职位权威当成压力源：助理与财务面对「最高层紧急请求」时，流程豁免比技术绕过更常见。本科要把特权操作门槛画成制度状态机。',
    internals:
      '高管邮箱与即时通讯是高权限身份的前端。许多组织对「老板来信」存在流程豁免：助理代批、财务怕延误、法务通道被绕过。身份系统里，高管账户往往能批准付款、导出报表或授权管理员。失败点是把职位权威当成认证因素。控制上，特权操作应要求硬件 MFA、职责分离与「任何紧急请求都可被延迟核实」的制度，而不是依赖秘书识别文风。制度上还要把即时通讯与个人邮箱纳入同一审批轨迹，因为豁免往往发生在正式邮件系统之外。监控应覆盖助理代执行与跳过的审批节点。',
    internalsAnatomy: {
      caption: '职位权威 ≠ 认证',
      language: 'text',
      snippet: `request.claims_executive = true\nrequest.urgent = true\n# Policy: urgency never waives MFA, dual control, or callback\n# Failure: assistant executes because "the CEO asked"`,
      notes: '制度控制是捕鲸课的核心，不是文案识别技巧。',
    },
    stages: [
      { name: '瞄准高权限角色', detail: '选择能调动资金或数据的人。', defenderSees: '针对高管的异常来信报告。' },
      { name: '权威+紧迫叙事', detail: '并购、诉讼、监管、保密。', defenderSees: '要求绕过常规流程的工单。' },
      { name: '绕过控制', detail: '催促助理或财务立即执行。', defenderSees: '非标准付款路径、跳过审批。' },
      { name: '高影响损失', detail: '大额资金或机密外流。', defenderSees: '异常电汇、大规模导出。' },
    ],
    examples: [
      { name: '高管邮件电汇欺诈', year: '多年', summary: '公开执法中常见「保密紧急付款」。' },
      { name: '并购/法律主题诱饵', year: '多年', summary: '利用真实商业节奏降低怀疑。' },
      { name: '助理代执行模式', year: '多年', summary: '失败常发生在代理权限而非高管本人点击。' },
    ],
    architecture: {
      caption: '权威压力 vs 特权操作门槛',
      nodes: [
        { id: 'att', label: '假冒权威', role: 'attacker' },
        { id: 'exec', label: '高管/助理', role: 'victim' },
        { id: 'tb', label: '特权动作边界', role: 'boundary' },
        { id: 'pay', label: '付款/导出', role: 'asset' },
        { id: 'pol', label: '职责分离', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'exec', label: '紧迫权威请求' },
        { from: 'exec', to: 'tb', label: '是否豁免流程' },
        { from: 'pol', to: 'tb', label: '禁止豁免' },
        { from: 'tb', to: 'pay', label: '高影响操作' },
      ],
    },
    telemetry: [
      { source: '财务', indicator: '非标准紧急付款', why: '捕鲸的业务落点。' },
      { source: '邮件', indicator: '高管显示名+外部域', why: '显示层权威。' },
      { source: 'IAM', indicator: '高管账户异常导出', why: '权限被滥用。' },
      { source: '流程系统', indicator: '审批被跳过', why: '制度边界被穿越。' },
    ],
    detectArch: {
      caption: '缓解：禁止豁免、双控、特权 MFA',
      nodes: [
        { id: 'pol', label: '无豁免政策', role: 'defender' },
        { id: 'dual', label: '双人控制', role: 'defender' },
        { id: 'mfa', label: '特权硬件 MFA', role: 'defender' },
        { id: 'tb', label: '特权边界', role: 'boundary' },
      ],
      edges: [
        { from: 'pol', to: 'tb', label: '紧急也不例外' },
        { from: 'dual', to: 'tb', label: '第二人' },
        { from: 'mfa', to: 'tb', label: '强认证' },
      ],
    },
    controlFailures:
      '政策写了双控但「老板紧急」可口头豁免；助理拥有与高管同等付款权；监控不覆盖即时通讯。',
    codeAnatomy: {
      caption: '付款审批轨迹（示意）',
      language: 'log',
      snippet: `payment amount=high requested_by=exec_assistant channel=chat urgent=true\napprovals=1 required=2 override=claimed_ceo\n# Block: urgency cannot reduce approval count`,
      notes: '审计审批次数与豁免理由。',
    },
    impactDeep:
      '大额资金、机密泄露、特权账户被滥用。组织伤害远高于单封邮件。大额资金、机密导出或特权账户被滥用时，单次成功的组织伤害远高于普通钓鱼。助理通道上的豁免会让高管本人的 MFA 形同虚设。',
    defendDeep:
      '任何紧急请求都可被延迟核实；付款与特权变更双控；高管账户硬件 MFA；监控助理通道。审批系统应拒绝「紧急」作为减少批准人数的理由，并把即时通讯里的付款请求同样记入轨迹。',
    objectives: ['说明职位权威不是认证', '指出助理通道的失败点', '用审批日志发现豁免'],
  },

  baiting: {
    origin:
      '诱饵用好奇或贪图便利：免费介质、礼品下载、「内部资料」。物理 USB 与数字下载是两条经典投放面。诱饵利用好奇与「免费便利」：路边介质、礼品下载或内部资料包。投放面可以是物理块设备，也可以是浏览器下载，共同失败点是把捡到或领到的东西当成可信输入。',
    internals:
      '可移动介质在操作系统里被当作块设备，历史上自动运行会在插入时执行介质上的程序。现代系统默认收紧，但用户仍可能手动打开「看起来像课件」的文件。数字诱饵则走下载与浏览器执行边界。失败点是：终端允许任意 USB 大容量存储；自动运行策略未锁定；以及「捡到的东西」不被当作不可信输入。设备控制与下载沙箱把诱饵挡在执行边界之外。设备控制策略按设备类生效，而不是按文件名。下载侧则要把宏与可执行内容送进沙箱或直接拦截。课堂强调「未知介质默认不可信」。',
    internalsAnatomy: {
      caption: '可移动介质执行边界',
      language: 'config',
      snippet: `usb_mass_storage = deny_unless_managed\nautorun = disabled\ndownload_open = sandbox_or_block_macros\n# Failure: found media treated as trusted gift`,
      notes: '策略对象是设备类与执行策略，不是某一种诱饵文件。',
    },
    stages: [
      { name: '投放诱饵', detail: '物理介质或免费下载出现在目标附近。', defenderSees: '通常难以及早发现。' },
      { name: '好奇驱动交互', detail: '插入或下载。', defenderSees: 'USB 插入事件、新下载。' },
      { name: '执行或提交秘密', detail: '打开文件或在页面输入。', defenderSees: '宏启用、新进程。' },
      { name: '主机失陷', detail: '恶意逻辑运行。', defenderSees: 'EDR 告警、异常外连。' },
    ],
    examples: [
      { name: 'USB 投放研究', year: '多年', summary: '公开实验显示相当比例的人会插入捡到的介质。' },
      { name: '免费破解/课件下载', year: '多年', summary: '数字诱饵常伪装成工作需要的文件。' },
      { name: '会议周边礼品盘', year: '多年', summary: '活动场景降低警惕。' },
    ],
    architecture: {
      caption: '诱饵 → 执行边界',
      nodes: [
        { id: 'att', label: '投放者', role: 'attacker' },
        { id: 'bait', label: '介质/下载', role: 'infra' },
        { id: 'user', label: '好奇用户', role: 'victim' },
        { id: 'tb', label: '执行边界', role: 'boundary' },
        { id: 'ep', label: '终端', role: 'asset' },
        { id: 'dc', label: '设备/下载控制', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'bait', label: '放置' },
        { from: 'user', to: 'bait', label: '拿取' },
        { from: 'user', to: 'tb', label: '插入/打开' },
        { from: 'dc', to: 'tb', label: '阻断未知介质' },
      ],
    },
    telemetry: [
      { source: '设备控制', indicator: '未管理 USB 插入', why: '物理诱饵的第一信号。' },
      { source: '下载网关', indicator: '罕见可执行/宏文件', why: '数字诱饵。' },
      { source: 'EDR', indicator: '从可移动介质启动进程', why: '执行边界被穿越。' },
      { source: '人员', indicator: '报告捡到的介质', why: '物理传感器。' },
    ],
    detectArch: {
      caption: '缓解：禁未知 USB、禁自动运行、下载沙箱',
      nodes: [
        { id: 'usb', label: 'USB 策略', role: 'defender' },
        { id: 'auto', label: '禁用自动运行', role: 'defender' },
        { id: 'sb', label: '下载沙箱', role: 'defender' },
        { id: 'tb', label: '执行边界', role: 'boundary' },
      ],
      edges: [
        { from: 'usb', to: 'tb', label: '拒绝未知存储' },
        { from: 'auto', to: 'tb', label: '插入不自动执行' },
        { from: 'sb', to: 'tb', label: '打开前隔离' },
      ],
    },
    controlFailures:
      '策略允许「只读打开」但用户可复制到桌面再运行；会议室电脑未锁定 USB；意识培训未覆盖物理介质。',
    codeAnatomy: {
      caption: 'USB 与进程日志（示意）',
      language: 'log',
      snippet: `usb attach class=mass_storage managed=false\nprocess start path=E:\\slides.exe parent=explorer\n# Policy should have denied unmanaged storage`,
      notes: '看设备是否受管，以及进程是否从可移动盘启动。',
    },
    impactDeep:
      '终端失陷与凭证失窃。物理投放尤其针对「捡到便宜」的心理。一次打开就可能带入窃取、远程控制或勒索的前置组件。因为入口是好奇心，用户很少在第一时间报告，发现窗口被拉长。',
    defendDeep:
      '不把捡到的介质接入工作设备；禁用自动运行；限制可移动存储；下载走沙箱。限制可移动存储，禁用自动运行，对下载做沙箱与宏策略，并提供「捡到介质请上交」的报告通道。发现未知设备插入后先隔离再审查执行痕迹。',
    objectives: ['说明 USB 设备类策略', '区分物理与数字诱饵', '用插入日志做检测'],
  },

  pretexting: {
    origin:
      '借口攻击编造可信身份与故事——IT 支持、银行、执法——以换取信息或动作。它常发生在电话与聊天，而不只是邮件。借口攻击编造可信身份与故事，让帮助台、前台或同事在「合理请求」下交出重置、访客权限或资料。它针对的是核验流程，而不是某个软件缺陷。',
    internals:
      '帮助台与客服流程是身份生命周期的一部分：重置口令、解锁账户、披露工单信息。正常状态机要求验证呼叫者：员工编号不够，还需已登记的第二因素或经理确认。失败点是客服为了「服务态度」跳过核验，或核验问题本身是公开信息。特权帮助台账户若能重置任何人的 MFA，就成为社会工程的放大器。录音、工单与回调制度把口头通道纳入审计。核验脚本必须使用组织已掌握的渠道，而不是请求者当场提供的回拨号码。权限分离让帮助台即使被骗，也不能单独完成高风险重置。录音与工单是事后还原故事的证据。',
    internalsAnatomy: {
      caption: '帮助台身份核验状态机',
      language: 'pseudo',
      snippet: `request = reset_mfa OR reveal_data\nverify = registered_factor AND ticket\nif not verify: refuse and callback known number\n# Failure: knowledge of public facts treated as authentication`,
      notes: '核验流程是控制，不是「问几个私人问题」的即兴发挥。',
    },
    stages: [
      { name: '建立假身份', detail: '声称来自支持、银行或上级。', defenderSees: '未登记号码、异常工单。' },
      { name: '施加故事压力', detail: '故障、冻结、调查。', defenderSees: '要求立即重置或披露。' },
      { name: '换取动作', detail: '重置凭证、透露信息、远程协助。', defenderSees: '帮助台重置日志、远程工具启动。' },
      { name: '账户被接管', detail: '攻击者用新凭证登录。', defenderSees: '重置后立即出现的新设备登录。' },
    ],
    examples: [
      { name: '假冒 IT 重置 MFA', year: '多年', summary: '公开事件中帮助台被骗重置第二因素。' },
      { name: '银行/执法借口电话', year: '多年', summary: '权威故事换取验证码或转账。' },
      { name: '供应商借口索取配置', year: '多年', summary: '以审计名义索要内部信息。' },
    ],
    architecture: {
      caption: '口头通道上的身份核验',
      nodes: [
        { id: 'att', label: '假冒呼叫者', role: 'attacker' },
        { id: 'hd', label: '帮助台', role: 'victim' },
        { id: 'tb', label: '核验边界', role: 'boundary' },
        { id: 'iam', label: '账户/MFA', role: 'asset' },
        { id: 'aud', label: '工单与录音', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'hd', label: '故事与压力' },
        { from: 'hd', to: 'tb', label: '是否核验' },
        { from: 'tb', to: 'iam', label: '重置或披露' },
        { from: 'aud', to: 'hd', label: '事后审计' },
      ],
    },
    telemetry: [
      { source: '帮助台', indicator: '短时间大量重置', why: '借口攻击的业务落点。' },
      { source: '电话系统', indicator: '未登记来电要求特权操作', why: '通道异常。' },
      { source: 'IdP', indicator: '重置后立即新设备登录', why: '接管信号。' },
      { source: '录音抽检', indicator: '核验步骤缺失', why: '控制是否被执行。' },
    ],
    detectArch: {
      caption: '缓解：标准核验、回调、帮助台最小权限',
      nodes: [
        { id: 'script', label: '核验脚本', role: 'defender' },
        { id: 'cb', label: '已知号码回调', role: 'defender' },
        { id: 'least', label: '帮助台权限分离', role: 'defender' },
        { id: 'tb', label: '核验边界', role: 'boundary' },
      ],
      edges: [
        { from: 'script', to: 'tb', label: '强制步骤' },
        { from: 'cb', to: 'tb', label: '不信任来电显示' },
        { from: 'least', to: 'tb', label: '重置需第二人' },
      ],
    },
    controlFailures:
      '核验问题是公开信息；来电显示被当作身份；帮助台可单独关闭 MFA；无录音无法复盘。',
    codeAnatomy: {
      caption: '重置审计（示意）',
      language: 'log',
      snippet: `helpdesk reset user=exec mfa=cleared caller_id=unregistered\ncallback=not_performed ticket=verbal_only\nidp login device=new minutes_later=3`,
      notes: '重置、回调与随后登录必须能关联。',
    },
    impactDeep:
      '账户接管、机密披露、远程协助被滥用。帮助台成为身份系统的旁路。一次成功的重置或访客放行，足以变成账户接管或物理进入。帮助台压力与「客户着急」叙事会放大失误率。',
    defendDeep:
      '标准核验与回调；帮助台不能单独关闭 MFA；录音与工单；员工不把口令告诉来电者。帮助台使用预置核验脚本与已知号码回调，高风险重置需要第二人批准，并保留可审计的工单与录音。',
    objectives: ['画出帮助台核验状态机', '说明公开信息不能当认证', '用重置日志发现接管'],
  },
}
