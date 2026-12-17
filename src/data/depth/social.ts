import type { AttackDepth } from '../lesson-depth-types.ts'

/**
 * 社会工程类攻击的本科教学深度内容（防御 / 教育向）。
 * 只讲机制、信任边界、公开案例影响与防护要点，不含可操作攻击步骤。
 */
export const socialDepth: Record<string, AttackDepth> = {
  phishing: {
    objectives: [
      '区分广撒网钓鱼与可信品牌仿冒的共性：紧迫感 + 假信任锚',
      '在邮件头与 URL 中识别「看起来像、其实不是」的边界穿越信号',
      '把报告流程与带外核实写成可执行的防御习惯，而非事后懊悔',
    ],
    origin:
      '「钓鱼」（phishing）一词约在 1990 年代中后期随互联网商业化出现，早期多见于伪造 ISP、银行或支付页面以骗取口令。其核心并非新密码学突破，而是把线下「假冒权威」搬到可规模复制的电子渠道：一封模板邮件可触达成千上万收件人。本科视角应把它理解为对「身份验证接口」的社会层绕过——攻击者跳过系统口令校验，直接诱导人把秘密交出去。',
    stages: [
      {
        name: '选角与诱饵主题',
        detail:
          '选定可规模化的可信身份（银行、云盘、物流、HR、安全告警），并配以统一紧迫叙事：账户异常、包裹滞留、限期更新。此阶段目标是提高打开率，而非针对某一个人。',
      },
      {
        name: '渠道投递',
        detail:
          '经电子邮件、短信、即时通讯或社交私信批量发出。防御教学关注投递基础设施留下的痕迹：发件域、回复路径、链接跳转链，而不是「如何写出更像真的信」。',
      },
      {
        name: '信任锚呈现',
        detail:
          '受害者看到的是品牌 logo、熟悉用语与看似正确的显示名。真正的信任边界在「显示层」与「协议层」之间：显示名可伪造，而 From 域、DKIM/SPF 对齐、证书主体往往暴露不一致。',
      },
      {
        name: '诱导交互',
        detail:
          '常见结果路径包括：在仿冒登录页输入凭据、批准异常 MFA 请求、下载看似无害的附件、或拨打假客服电话。机制层要记住：交互发生在用户已建立的错误信任之上。',
      },
      {
        name: '凭证或会话失窃',
        detail:
          '攻击者获得口令、会话 Cookie、一次性验证码或重置令牌后，可接管邮箱、云控制台或财务系统。对组织而言，单点入口常成为横向移动的起点。',
      },
      {
        name: '变现与扩线',
        detail:
          '后续可能是盗号滥发、数据窃取、商务邮件欺诈（BEC）或植入后续恶意软件。教学重点是「人机接口被骗」如何放大成业务与合规事故。',
      },
    ],
    examples: [
      {
        name: 'Google Docs 仿冒 OAuth 钓鱼浪潮',
        year: '2017',
        summary:
          '大规模仿冒「共享 Google 文档」邀请，诱导用户授权恶意第三方应用读取邮箱。公开复盘强调：OAuth 授权弹窗本身合法，危险在于用户对应用身份与权限范围的误判；影响是通讯录与邮件内容的批量暴露风险。',
      },
      {
        name: 'Twitter 高关注账户比特币诈骗串案',
        year: '2020',
        summary:
          '多名公众人物与品牌账户发布虚假「加密货币加倍返还」帖文。调查侧重点是社工与内部工具滥用导致的账户接管，而非链上技术本身；教训是高信任公开渠道一旦被劫持，社会传播速度远超传统邮件。',
      },
      {
        name: '企业邮箱仿冒与电汇欺诈模式（BEC 家族）',
        year: '2010s–',
        summary:
          '公开执法通报中常见「假冒供应商改账」或「高管紧急汇款」模板。Ubiquiti 等案件常被教材引用为财务流程缺乏双人复核时的典型损失形态；教学价值在流程控制失效，而非某封具体邮件的复现。',
      },
    ],
    architecture: {
      caption: '广谱钓鱼中的信任边界：显示身份 vs 协议身份 vs 用户决策',
      nodes: [
        { id: 'attacker', label: '攻击运营方', role: 'attacker' },
        { id: 'smtp', label: '邮件/消息通道', role: 'infra' },
        { id: 'mailbox', label: '收件人邮箱', role: 'boundary' },
        { id: 'user', label: '用户判断', role: 'victim' },
        { id: 'lookalike', label: '仿冒站点/授权页', role: 'attacker' },
        { id: 'idp', label: '真实 IdP / 品牌服务', role: 'asset' },
        { id: 'sec', label: '邮件安全与 SOC', role: 'defender' },
      ],
      edges: [
        { from: 'attacker', to: 'smtp', label: '批量投递' },
        { from: 'smtp', to: 'mailbox', label: '入站' },
        { from: 'mailbox', to: 'user', label: '展示显示名' },
        { from: 'user', to: 'lookalike', label: '点击/提交' },
        { from: 'lookalike', to: 'attacker', label: '窃得秘密' },
        { from: 'attacker', to: 'idp', label: '滥用合法会话' },
        { from: 'sec', to: 'mailbox', label: '过滤/隔离/上报' },
      ],
    },
    codeAnatomy: {
      caption: '教学用：可疑入站邮件头片段（已脱敏，仅示「不一致」）',
      language: 'http',
      snippet: `From: "IT Helpdesk" <helpdesk@corp-support.example>
Reply-To: reset-now@mailer-unrelated.example
Return-Path: <bounce@altogether-different.example>
Authentication-Results: mx.example;
  spf=fail (sender IP not authorized);
  dkim=fail; dmarc=fail (p=quarantine)
Subject: [Urgent] Password expires in 2 hours
`,
      notes:
        '本科练习：对照显示名「IT Helpdesk」与真实发件域、Reply-To、SPF/DKIM/DMARC 结果。fail/quarantine 不等于「一定是攻击」，但是否应触发人工复核与带外核实的强信号。切勿据此学习如何伪造头字段。',
    },
    impactDeep:
      '广谱钓鱼的组织级影响通常呈「漏斗」：大量投递 → 少量凭据失窃 → 个别高权限账户被接管 → 财务欺诈、数据泄露或勒索入口。对个人信息而言，一次成功登录可能连锁解锁关联邮箱、云盘与二次验证重置路径。声誉与合规成本往往高于单笔直接损失。',
    defendDeep:
      '防御以「验证信道分离」为轴：异常财务与权限请求必须电话/即时通讯已知号码确认；强制钓鱼抗性 MFA（优选硬件密钥或设备绑定）；部署 SPF/DKIM/DMARC 并监控对齐失败；安全意识训练配合一键举报；对 OAuth 第三方应用实施管理员审批与定期权限审计。发现可疑邮件应上报而非原样转发扩大暴露面。',
  },

  'spear-phishing': {
    objectives: [
      '理解「个性化」为何提高成功率，却不改变信任边界检验方法',
      '能从公开信息面（OSINT 可见层）解释攻击者如何拼出可信语境',
      '把高价值角色（财务、IT 管理员、研发）的额外控制点讲清楚',
    ],
    origin:
      '鱼叉式钓鱼（spear phishing）是对广谱钓鱼的「精度升级」：同一社会工程原理，但目标从「任意有邮箱的人」收窄到特定个人、小组或职能角色。术语强调「瞄准」——攻击者投入时间收集职务、项目名、供应商关系与近期公开活动，使诱饵在语境上难以被一眼识破。对防守方而言，这意味着基于「通用模板」的过滤更易漏报，人的判断与流程控制权重上升。',
    stages: [
      {
        name: '目标选择与价值评估',
        detail:
          '优先接触能解锁资金、源代码、客户数据或特权账户的角色。教学上强调「资产邻近性」：谁离皇冠宝石最近，谁越可能成为鱼叉目标。',
      },
      {
        name: '公开语境拼装',
        detail:
          '利用官网、招聘帖、社交媒体、新闻稿与会议日程等公开材料，拼出姓名、汇报线、正在进行的项目或供应商名称。此阶段讨论的是信息暴露面管理，而非侦查操作手册。',
      },
      {
        name: '高度贴合的叙事',
        detail:
          '邮件/消息会引用真实人名、工单号风格、会议主题或合同语境，降低「这是垃圾邮件」的直觉警报。机制上仍是错误信任，只是错误成本更高。',
      },
      {
        name: '投递与信任建立',
        detail:
          '可能经商务邮件、LinkedIn、或已被攻陷的合作伙伴邮箱发出。若发件域本身合法（供应链被接管），传统域信誉信号会失效，需依赖行为与流程异常检测。',
      },
      {
        name: '定向交互',
        detail:
          '目标被诱导批准权限、打开「合同」类附件、或在内部系统执行异常操作。与广谱钓鱼相比，转化率通常更高、检测窗口更短。',
      },
      {
        name: '特权后果',
        detail:
          '成功后常直接进入凭证窃取、内部横向或商务欺诈。教学重点：个性化 ≠ 真实性；第二信道核实对高价值动作仍是硬要求。',
      },
    ],
    examples: [
      {
        name: 'RSA SecurID 相关鱼叉事件',
        year: '2011',
        summary:
          '公开报道称员工收到伪装成招聘相关材料的定向邮件，后续与 SecurID 令牌体系相关的安全事件被广泛讨论。教材层面的教训是：对安全厂商自身员工的定向社工，可把信任从「人」传导到「认证基础设施」的风险认知上。',
      },
      {
        name: 'APT 活动中的定向邮件入口（教学归类）',
        year: '2010s–',
        summary:
          '多家安全厂商年度报告将鱼叉邮件列为国家级与犯罪团伙进入企业网络的常见初始向量之一。对本科生，重点是「定向 + 后续驻留」的链式风险，而不是具体家族或利用链复现。',
      },
      {
        name: '财务岗定向改账欺诈',
        year: '2010s–',
        summary:
          '公开案例中，攻击者常引用真实供应商名称与近期发票语境，要求修改收款账户。与广谱钓鱼相比，损失单笔金额往往更大，且更依赖「熟人语境」突破财务复核习惯。',
      },
    ],
    architecture: {
      caption: '鱼叉式钓鱼：公开信息面 → 定向叙事 → 特权资产',
      nodes: [
        { id: 'osint', label: '公开信息面', role: 'infra' },
        { id: 'attacker', label: '定向攻击者', role: 'attacker' },
        { id: 'partner', label: '合作方邮箱(可信域)', role: 'boundary' },
        { id: 'target', label: '特定员工', role: 'victim' },
        { id: 'finance', label: '财务/特权系统', role: 'asset' },
        { id: 'dlp', label: '行为检测与复核流', role: 'defender' },
      ],
      edges: [
        { from: 'osint', to: 'attacker', label: '语境拼装' },
        { from: 'attacker', to: 'partner', label: '或借道可信域' },
        { from: 'attacker', to: 'target', label: '定向消息' },
        { from: 'partner', to: 'target', label: '看似内部往来' },
        { from: 'target', to: 'finance', label: '异常授权/操作' },
        { from: 'dlp', to: 'finance', label: '双人复核/告警' },
      ],
    },
    codeAnatomy: {
      caption: '教学用：定向邮件主题行「语境贴合」示意（虚构脱敏）',
      language: 'text',
      snippet: `Subject: Re: Q3 vendor remittance — ACME PO-18422 (need updated W-9)
From: "Alex Chen (AP)" <a.chen@partner-corp.example>
To: finance-ops@your-org.example
Body excerpt:
  Hi Priya — following up on the ACME PO-18422 thread from Tuesday's
  standup. Treasury asked us to confirm the beneficiary account before
  Friday close. Can you reply with the latest remittance sheet?
`,
      notes:
        '观察点：真实项目/采购单风格编号、熟人名字、时间压力与「回复即可」的低摩擦请求。防御练习是建立「改账/汇款必须走工单 + 二次确认」策略，而不是凭语感判断真伪。',
    },
    impactDeep:
      '鱼叉成功后的影响往往「准而深」：直接命中财务出纳、域管、开发密钥保管者或高管助理。单次事件即可造成大额电汇损失、源代码泄露或长期隐蔽访问。相比广谱钓鱼，检测更依赖异常行为（非常规时间登录、异常收件人、首次见到的汇款路径）而非垃圾邮件分。',
    defendDeep:
      '对高价值角色启用更严的邮件认证与身份保护（硬件 MFA、条件访问）；财务与权限变更强制双人控制与回调已知号码；限制社交媒体与官网暴露的内部流程细节；对「来自供应商」的异常请求验证供应商门户中的变更，而非仅信邮件线程；定期做定向模拟演练并复盘漏报原因。',
  },

  whaling: {
    objectives: [
      '说明捕鲸为何把「职级与审批权」本身当作攻击面',
      '把 BEC / 假冒高管与普通钓鱼的控制差异讲清',
      '设计「无单人可完成高风险动作」的组织控制',
    ],
    origin:
      '捕鲸（whaling）指针对「大鱼」——CEO、CFO、总法律顾问、董事会成员等高阶决策者——的高度定制社会工程。名称来自「鲸鱼」意象：目标少、价值高。它常与商务邮件欺诈（BEC）重叠，但教学上应单独强调：高管拥有例外审批权、对外代表权与文化上的「不便质疑」，这些组织特性本身会削弱常规安全控制。',
    stages: [
      {
        name: '锁定决策权节点',
        detail:
          '识别能单独或快速推动资金划转、并购沟通、法律和解或系统特权变更的个人。目标选择逻辑是「权限图」而非「邮箱列表」。',
      },
      {
        name: '高管语境建模',
        detail:
          '收集演讲、采访、旅行日程、董事会公开信息等，构造「正在闭门会议 / 出差中无法通话」等可信忙碌设定，压缩受害者的核实时间。',
      },
      {
        name: '权威与保密压力',
        detail:
          '常见叙事包括保密收购、监管时限、董事会紧急决议。机制上利用职级服从与保密义务，抑制下属的质疑与上报。',
      },
      {
        name: '高价值请求',
        detail:
          '直接指向电汇、礼品卡采购、W-2/员工数据导出、或特权账户变更。与广谱钓鱼「骗登录」相比，捕鲸更常跳过恶意软件阶段，直接骗「人执行业务动作」。',
      },
      {
        name: '组织级兑现',
        detail:
          '一旦资金或数据按欺诈指令流出，追回窗口极短。影响评估应包含声誉、监管披露与保险理赔，而不只是单笔金额。',
      },
    ],
    examples: [
      {
        name: '假冒高管指令财务转账（BEC 典型模式）',
        year: '2010s–',
        summary:
          'FBI/IC3 等公开通报长期将「CEO 欺诈」列为 BEC 高损类型：攻击者冒充高管要求财务紧急保密汇款。教学重点是缺失双人复核与回调验证时的流程崩塌。',
      },
      {
        name: 'Ubiquiti 等公开讨论的电汇欺诈语境',
        year: '2015',
        summary:
          '媒体与诉讼材料曾广泛讨论与供应商账户变更相关的大额损失叙事。无论具体技术细节如何，教材取其「财务信任链被社工打断」的组织教训。',
      },
      {
        name: '高管社交账户被接管后的权威滥用',
        year: '2020',
        summary:
          '与 Twitter 比特币诈骗串案同类：当公众或内部将「高管发言渠道」视为权威来源时，账户接管会迅速转化为社会信任攻击。捕鲸不一定只走邮箱。',
      },
    ],
    architecture: {
      caption: '捕鲸：职级权威穿越财务与法务控制边界',
      nodes: [
        { id: 'attacker', label: '冒充高管者', role: 'attacker' },
        { id: 'exec', label: '真实高管身份表象', role: 'boundary' },
        { id: 'assistant', label: '助理/财务执行人', role: 'victim' },
        { id: 'treasury', label: '资金/敏感数据', role: 'asset' },
        { id: 'policy', label: '双控与回调策略', role: 'defender' },
        { id: 'bank', label: '外部银行通道', role: 'infra' },
      ],
      edges: [
        { from: 'attacker', to: 'exec', label: '伪造权威' },
        { from: 'exec', to: 'assistant', label: '紧急保密指令' },
        { from: 'assistant', to: 'treasury', label: '执行划转/导出' },
        { from: 'treasury', to: 'bank', label: '不可逆支付' },
        { from: 'policy', to: 'assistant', label: '强制二次确认' },
        { from: 'policy', to: 'treasury', label: '金额阈值拦截' },
      ],
    },
    codeAnatomy: {
      caption: '教学用：假冒「保密汇款」短讯结构（虚构）',
      language: 'text',
      snippet: `From: "Jordan Lee, CEO" <j.lee@your-org-mail.example>
To: ap-lead@your-org.example
Subject: CONFIDENTIAL — board matter, act before 16:00

I am in a closed session and cannot take calls.
Engage outside counsel's escrow account for the amount we discussed.
Do not loop others on email. Confirm once initiated.
`,
      notes:
        '红旗教学清单：禁止讨论、拒绝通话、时间盒压迫、绕过抄送。正确响应是启动书面政策中的「高管资金请求验证剧本」，而不是在邮件线程里辩论真伪。',
    },
    impactDeep:
      '捕鲸的损失曲线陡峭：单次成功即可造成数百万级资金转移、敏感人事/财务数据泄露，并触发监管与诉讼。间接影响包括员工对真实高管指令的过度谨慎（业务摩擦）或相反的过度服从（控制失效）。董事会层事件还会冲击股价与品牌信任。',
    defendDeep:
      '对资金与敏感数据导出设置金额/类型阈值与双人审批；高管请求一律回调预登记号码；为高管账户启用最强 MFA 与登录异常告警；培训助理与财务「质疑权威是职责」；模拟捕鲸演练并检查政策是否可在压力下执行；供应商银行账户变更必须经独立门户确认。',
  },

  baiting: {
    objectives: [
      '区分诱饵（利益/好奇）与钓鱼（假冒身份）的心理杠杆差异',
      '理解可移动介质与「免费资源」如何穿越物理/网络信任边界',
      '落实禁用自动运行与介质管控等可教、可测的防护',
    ],
    origin:
      '诱饵攻击（baiting）利用人类对「意外好处」或强烈好奇的反应：免费软件、独家资料、遗落的 U 盘、促销下载等。与钓鱼相比，它不一定伪造某品牌客服身份，而是摆出一件「值得捡起来」的东西，让受害者主动跨越安全边界。学术与行业研究中的「USB drop」实验反复表明：物理世界的好奇同样是可度量的攻击面。',
    stages: [
      {
        name: '设计诱惑物',
        detail:
          '诱惑可以是物理介质（标有「薪资」「简历」「机密」的存储设备）或数字诱饵（「破解版」「免费影音」「内部资料包」）。教学讨论诱惑类型与场景匹配，不涉及制作步骤。',
      },
      {
        name: '投放或传播',
        detail:
          '物理投放于停车场、大厅、会议区；数字侧则经网盘链接、论坛或即时通讯传播。关键是降低受害者获取成本，提高「顺手一点」的概率。',
      },
      {
        name: '受害者主动触达',
        detail:
          '与钓鱼「点开链接」类似，但心理叙事是「我捡到/我赚到」而非「我必须处理告警」。用户主动插入介质或运行下载物，等于自行打开信任边界。',
      },
      {
        name: '边界穿越执行',
        detail:
          '设备或文件在终端上被打开后，可能引发恶意程序执行、凭据收集页、或把主机拖入更大活动。防御课强调：自动运行、可执行权限与未知介质策略是此阶段的主战场。',
      },
      {
        name: '据点与扩散',
        detail:
          '一旦终端失陷，影响可从单机扩展到域凭据、文件共享与横向移动。USB 研究常被引用来说明「物理入口」与「网络入口」在后果上可以等价。',
      },
    ],
    examples: [
      {
        name: 'USB drop 实地研究（高校/企业园区实验传统）',
        year: '2000s–2010s',
        summary:
          '多项公开研究与安全会议报告显示，故意遗落的 U 盘被捡起并插入工作电脑的比例高得惊人。对本科生，结论是：策略与技术控制必须假设「好奇会发生」，而不能假设「大家知道不该插」。',
      },
      {
        name: '「免费」软件与盗版分发中的捆绑风险',
        year: 'ongoing',
        summary:
          '安全行业长期观察：破解工具与热门软件的非官方镜像常夹带远控或窃密程序。教学重点是软件供应链信任与终端执行控制，而非某个具体捆绑样本的分析复现。',
      },
      {
        name: '会议礼品/赞助 U 盘卫生事件（行业警示）',
        year: 'ongoing',
        summary:
          '安全社区反复提醒：来路不明的会议赠品存储设备可能未经验证。组织教训是建立「仅允许公司配发加密介质」的资产政策。',
      },
    ],
    architecture: {
      caption: '诱饵：物理/数字诱惑物穿越终端执行边界',
      nodes: [
        { id: 'attacker', label: '诱饵投放者', role: 'attacker' },
        { id: 'bait', label: 'U盘/免费下载', role: 'attacker' },
        { id: 'phys', label: '物理场所边界', role: 'boundary' },
        { id: 'user', label: '好奇的员工', role: 'victim' },
        { id: 'endpoint', label: '工作终端', role: 'asset' },
        { id: 'edr', label: 'EDR/介质策略', role: 'defender' },
      ],
      edges: [
        { from: 'attacker', to: 'bait', label: '制作诱惑物' },
        { from: 'bait', to: 'phys', label: '投放' },
        { from: 'phys', to: 'user', label: '捡起/下载' },
        { from: 'user', to: 'endpoint', label: '插入或运行' },
        { from: 'endpoint', to: 'attacker', label: '回连/失窃' },
        { from: 'edr', to: 'endpoint', label: '禁自动运行/告警' },
      ],
    },
    codeAnatomy: {
      caption: '教学用：终端安全日志中的可移动介质事件（示意）',
      language: 'log',
      snippet: `ts=2024-11-03T09:14:22Z host=laptop-0427 user=jdoe
event=removable_media_mounted device=USB\\VID_XXXX&PID_YYYY
volume_label="SALARY_2024" autorun=blocked_by_policy
event=process_create parent=explorer.exe
  image="D:\\Documents\\review.exe" result=quarantined
alert=policy_usb_unapproved severity=high
`,
      notes:
        '防御解读：策略成功阻断自动运行并隔离未知可执行文件，同时保留取证字段（用户、主机、卷标）。练习重点是「告警如何升级为事件」，不是如何绕过策略。',
    },
    impactDeep:
      '诱饵成功后的直接影响是终端失陷与凭据暴露；在缺乏网络分段时，可迅速变为勒索或数据窃取入口。物理诱饵还有「归因困难」特点：受害者可能不愿报告「我捡了 U 盘」，导致 SOC 失去早期信号。',
    defendDeep:
      '默认禁用自动运行；以白名单限制可移动介质；工作机禁止安装未知来源软件；应用环控/EDR 阻止未知路径执行；门禁与前台流程处理遗失物品；安全意识把「免费」与「遗落介质」列为高风险故事；对会议赠品存储设备统一由 IT 镜像验证后再分发。',
  },

  pretexting: {
    objectives: [
      '把「借口」理解为可演练的身份与故事脚本，而非单一邮件模板',
      '识别帮助台、财务、HR 等流程中可被社工利用的验证缺口',
      '建立通话/即时通讯场景下的核验剧本与最小披露原则',
    ],
    origin:
      '借口攻击（pretexting）指攻击者预先编造可信身份与完整故事背景（pretext），再通过电话、邮件、即时通讯或当面接触，诱导目标交出信息或执行操作。它比「广谱钓鱼模板」更强调角色扮演与实时互动：假冒 IT 支持、审计、招聘、执法或供应商经理，顺着组织现有流程的缝隙推进。经典社会工程文献将其视为对帮助台与人事流程的系统性压力测试。',
    stages: [
      {
        name: '选定借口与角色',
        detail:
          '角色必须能合理解释「为什么需要这些信息」：例如 IT 要远程排障、审计要核对名单、招聘要确认录用材料。借口的强度取决于组织是否习惯用弱验证确认身份。',
      },
      {
        name: '背景一致性准备',
        detail:
          '攻击者可能掌握工号格式、经理姓名、工单系统用语等碎片，使对话听起来「像内部的人」。防守教学对应的是减少公开暴露这些流程细节。',
      },
      {
        name: '接触与建立关系',
        detail:
          '通过电话或消息开场，使用礼貌、专业或紧迫语气。实时对话可动态修补破绽，这是与静态钓鱼邮件的关键差异。',
      },
      {
        name: '索取或指令',
        detail:
          '目标被要求读出验证码、重置口令、提供客户数据、关闭安全控件、或批准访问。机制上，受害者在「帮助同事/配合审计」的框架下自愿越权披露。',
      },
      {
        name: '收尾与灭迹社会痕迹',
        detail:
          '攻击者可能要求「不必工单」「先别告诉安全团队」，以延长窗口。组织若无强制记录通话与变更，事后重建时间线会更难。',
      },
    ],
    examples: [
      {
        name: '假冒 IT / 帮助台索要凭据或 MFA',
        year: 'ongoing',
        summary:
          '公开事故复盘与演练报告中，最常见借口之一是「我们看到你的账户异常，请把验证码读给我」。教训是：正宗 IT 不会冷呼叫用户索要口令或完整 MFA 码。',
      },
      {
        name: 'Colonial Pipeline 事件中的初始入口讨论（教学边界）',
        year: '2021',
        summary:
          '公开信息将事件与遭泄露/盗用的 VPN 账户关联，业界常在「凭据如何落入攻击者之手」的教学中讨论钓鱼与社工向量的可能性。严谨课堂应标注：已证实的是合法账户被用于初始访问；具体社工细节若未由权威来源确认，应作为「凭据卫生与 MFA」案例，而非断言某一封钓鱼邮件。',
      },
      {
        name: '假冒供应商或执法施压信息披露',
        year: 'ongoing',
        summary:
          '针对 HR、法务与客服的借口攻击常以「合规时限」施压索取员工或客户数据。影响是隐私事件与监管处罚，即使未发生恶意软件感染。',
      },
    ],
    architecture: {
      caption: '借口攻击：假身份穿越帮助台验证边界',
      nodes: [
        { id: 'attacker', label: '扮演者', role: 'attacker' },
        { id: 'channel', label: '电话/IM/邮件', role: 'infra' },
        { id: 'helpdesk', label: '帮助台/HR/财务', role: 'victim' },
        { id: 'verify', label: '身份核验剧本', role: 'boundary' },
        { id: 'iam', label: '账号与 MFA', role: 'asset' },
        { id: 'soc', label: '安全运营', role: 'defender' },
      ],
      edges: [
        { from: 'attacker', to: 'channel', label: '发起接触' },
        { from: 'channel', to: 'helpdesk', label: '借口叙事' },
        { from: 'helpdesk', to: 'verify', label: '是否走剧本' },
        { from: 'verify', to: 'iam', label: '合法变更' },
        { from: 'helpdesk', to: 'iam', label: '若跳过核验则危险' },
        { from: 'soc', to: 'verify', label: '审计与抽检' },
      ],
    },
    codeAnatomy: {
      caption: '教学用：帮助台工单字段——核验缺口示意',
      language: 'config',
      snippet: `# Support ticket (sanitized teaching sample)
ticket_id: HD-90812
caller_claimed_name: "Sam Rivera"
caller_claimed_role: "Contractor — IT vendor"
requested_action: "reset MFA + temp password for jdoe"
verification_performed: "none — caller said urgent outage"
policy_expected:
  - match employee ID via HR system callback
  - manager approval recorded
  - never accept MFA codes read over the phone
outcome_training_flag: POLICY_BYPASS_SOCIAL
`,
      notes:
        '课堂讨论：哪些字段缺失会导致「善意的帮助」变成账户接管。正确修复是强制核验清单与「拒绝读码」文化，而不是事后责备一线人员。',
    },
    impactDeep:
      '借口攻击可不依赖恶意软件即造成账户接管、客户数据泄露与欺诈性业务变更。对关键基础设施（VPN、云控制台、工单系统）的社工入口，历史上多次成为大规模业务中断事件的前奏。组织信任文化若鼓励「先帮忙再补流程」，风险会被系统性放大。',
    defendDeep:
      '为帮助台、HR、财务编写并演练核验剧本；禁止电话索取口令/MFA；所有高风险变更必须回拨官方号码并留痕；最小披露：一线无权一次性给出完整秘密；对承包商身份使用独立目录与时效访问；将社工尝试纳入安全事件分类并奖励上报。',
  },
}
