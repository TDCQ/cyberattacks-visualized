import type { AttackDepth } from '../lesson-depth-types.ts'

/**
 * 「其他常见模式」章节深度材料（本科信息安全 / 防御向）。
 * 机制阶段只解释因果链与信任边界，不提供可操作的攻击步骤。
 */
export const otherDepth: Record<string, AttackDepth> = {
  'brute-force': {
    origin:
      '暴力猜测可追溯到共享口令时代：当认证只依赖「知道某个秘密」时，试错成本由系统策略决定。本科视角应先分清在线猜测（打登录接口）与离线猜测（对着已泄露的哈希），两者防御杠杆完全不同。速率限制、锁定策略与哈希强度分别对应不同战场，混为一谈会开错药方。',
    stages: [
      {
        name: '目标面与协议暴露',
        detail:
          '公开或半公开的登录端点、SSH、VPN、邮件网关等成为可被反复试探的接口。先画清「谁允许匿名试口令」。',
      },
      {
        name: '失败反馈与限速策略',
        detail:
          '错误信息、锁定阈值、验证码与速率限制决定攻击者信噪比。过松则易撞库成功；过严则易被拒绝服务式锁定合法用户。',
      },
      {
        name: '成功登录与会话建立',
        detail:
          '一旦口令命中，信任从「未认证」跃迁到「账户身份」。若无第二因素，单点秘密即整条身份链。',
      },
      {
        name: '防御侧可观测性',
        detail:
          '高频失败、来源地理突变、非人机行为节奏是检测信号。重点是把认证日志纳入身份威胁检测，而非仅看应用业务日志。',
      },
    ],
    examples: [
      {
        name: '面向远程桌面 / SSH 的大规模口令试探',
        year: '持续',
        summary:
          '互联网扫描器对暴露管理面做高频失败登录。教训：管理面勿直接挂公网；须 MFA、密钥认证与跳跃主机。',
      },
      {
        name: '微软身份威胁文档中的暴力与喷洒对照',
        year: '公开文献',
        summary:
          '厂商公开材料区分「单账户狂轰」与「多账户慢喷」。课程用途：用同一日志字段教学生分类告警，而非复现工具链。',
      },
    ],
    architecture: {
      caption: '信任边界：身份提供者（IdP）↔ 应用会话；猜测压力落在认证面',
      nodes: [
        { id: 'attacker', label: '猜测主体（自动化客户端）', role: 'attacker' },
        { id: 'idp', label: 'IdP / 登录端点', role: 'infra' },
        { id: 'boundary-auth', label: '认证信任边界', role: 'boundary' },
        { id: 'app', label: '业务应用', role: 'infra' },
        { id: 'account', label: '用户账户资产', role: 'asset' },
        { id: 'soc', label: '身份检测 / SOC', role: 'defender' },
      ],
      edges: [
        { from: 'attacker', to: 'idp', label: '高频失败尝试' },
        { from: 'idp', to: 'boundary-auth', label: '验密 / 锁策略' },
        { from: 'boundary-auth', to: 'app', label: '签发会话' },
        { from: 'app', to: 'account', label: '代表用户操作' },
        { from: 'idp', to: 'soc', label: '失败与成功审计' },
      ],
    },
    codeAnatomy: {
      caption: '防御向伪配置：认证面速率与 MFA 门槛（示意，非厂商专用语法）',
      language: 'config',
      snippet: [
        'auth.endpoint = /login',
        'rate_limit.per_ip = 10/min',
        'rate_limit.per_account = 5/15min',
        'lockout.notify_user = true',
        'mfa.required_for = [admin, remote_access]',
        'alert.if = failed_logins_same_account > threshold',
      ].join('\n'),
      notes:
        '课堂讨论：阈值应与业务可用性一起调参；告警要关联账户与来源，避免只盯单一 IP。',
    },
    impactDeep:
      '弱口令账户被接管后，攻击者获得与用户同等的业务权限。噪声型失败日志还可能掩盖其他身份异常。对组织而言，暴露的管理面是最高优先级攻击面之一。',
    defendDeep:
      '优先缩小暴露面（VPN/零信任接入）、强制 MFA、拒绝常见口令、对管理协议禁用口令登录。检测上建立「单账户失败突增」与「成功后异常地理」规则，并演练账户恢复流程。',
    objectives: [
      '区分在线暴力与离线哈希破解的防御差异',
      '能在架构图上标出 IdP→应用 的信任边界',
      '设计可落地的限速 / MFA / 可观测性组合',
    ],
  },

  'password-spraying': {
    origin:
      '喷洒（password spraying）是对「账户锁定策略」的对抗性适应：不在单账户上穷尽字典，而用少量常见口令横扫大量账户，使每个账户的失败次数落在锁阈值之下。本科教学应强调：这是策略博弈，不是更强的密码学。',
    stages: [
      {
        name: '名录收集（合法或半合法）',
        detail:
          '邮箱格式、组织目录泄露、公开人员名单可拼出候选主体。防御方应假设用户名空间部分可知。',
      },
      {
        name: '低慢横扫',
        detail:
          '对许多账户各试极少数热门口令，时间窗拉长以躲避单账户锁定。机制关键是「失败预算」被分散消耗。',
      },
      {
        name: '命中弱口令账户',
        detail:
          '少数未改默认口令或使用季节性常见口令的账户被打开。随后可横向移动到邮箱、协作与云控制台。',
      },
      {
        name: '跨账户关联检测',
        detail:
          '单看一个账户往往「不达标」；必须把失败事件按时间窗在租户级聚合，才能看见喷洒形态。',
      },
    ],
    examples: [
      {
        name: '针对 Microsoft 365 / Entra ID 的喷洒活动（公开报告）',
        year: '多年',
        summary:
          '公开威胁情报多次描述对云邮箱的低慢喷洒。防御课重点：智能锁定、禁止常见口令、全员 MFA、按租户聚合失败模式。',
      },
      {
        name: '联邦大学与研究机构 IdP 案例讨论',
        year: '教学用例',
        summary:
          '学期初大量新账户与弱初始口令叠加时喷洒更易成功。制度课：强制首次登录改密 + MFA 注册截止日。',
      },
    ],
    architecture: {
      caption: '信任边界：IdP 租户策略 ↔ 各应用；检测必须跨账户聚合',
      nodes: [
        { id: 'attacker', label: '喷洒自动化', role: 'attacker' },
        { id: 'user-pop', label: '大量用户主体', role: 'victim' },
        { id: 'idp', label: '企业 IdP', role: 'infra' },
        { id: 'boundary', label: '身份信任边界', role: 'boundary' },
        { id: 'mailbox', label: '邮箱 / SaaS 应用', role: 'asset' },
        { id: 'identity-protect', label: '身份防护策略引擎', role: 'defender' },
      ],
      edges: [
        { from: 'attacker', to: 'idp', label: '少口令 × 多账户' },
        { from: 'user-pop', to: 'idp', label: '合法登录基线' },
        { from: 'idp', to: 'boundary', label: '认证裁决' },
        { from: 'boundary', to: 'mailbox', label: '令牌 / 断言' },
        { from: 'idp', to: 'identity-protect', label: '租户级失败图谱' },
      ],
    },
    codeAnatomy: {
      caption: '检测向日志视图（示意）：跨账户同一口令指纹的失败簇',
      language: 'log',
      snippet: [
        'ts=… user=a01 result=fail reason=bad_password src=AS',
        'ts=… user=b17 result=fail reason=bad_password src=AS',
        'ts=… user=c44 result=fail reason=bad_password src=AS',
        '# 单用户失败次数低，但租户窗口内「同来源+同错误码」密度高',
        'detect: spray_score(tenant, window) > policy',
      ].join('\n'),
      notes:
        '不要把具体口令写入日志。课堂只讨论聚合特征：来源、错误码、用户基数、时间密度。',
    },
    impactDeep:
      '喷洒擅长「安静地」拿下少数弱账户，尤其是服务账号或从未启用 MFA 的邮箱。一次邮箱沦陷常足以重置其他系统口令，放大 blast radius。',
    defendDeep:
      '全员 MFA、阻止已知烂口令、智能锁定与风险登录、禁用遗留认证协议、对服务账号改用证书/托管身份。SOC 规则以租户级喷洒分数为主，辅以成功登录后的异常转发规则创建',
    objectives: [
      '解释喷洒为何能绕过「单账户锁定」直觉',
      '写出至少一条跨账户聚合检测思路',
      '把 IdP→应用 边界画进架构作业',
    ],
  },

  'credential-stuffing': {
    origin:
      '撞库（credential stuffing）建立在「口令复用」这一人类习惯上：某处泄露的「用户名+口令」对被拿到其他站点重放。它与暴力不同——不猜新秘密，只验证旧秘密是否仍有效。本科要点：数据泄露的二次伤害往往大于一次事件本身。',
    stages: [
      {
        name: '凭据集合进入灰市流通',
        detail:
          '历史泄露、钓鱼收集、信息贩卖形成可查询的凭据池。组织无法控制外部池，但能控制「本站是否接受复用」。',
      },
      {
        name: '对目标站大规模重放',
        detail:
          '自动化客户端带着成对凭据打登录 API。成功即账户接管；失败则换下一对。常伴随分布式来源以稀释 IP 信誉。',
      },
      {
        name: '会话滥用与进一步欺诈',
        detail:
          '接管后改联系方式、盗用积分、横向尝试关联邮箱。对银行/电商是直接资金与隐私风险。',
      },
      {
        name: '防御：复用检测与绑定第二因素',
        detail:
          '设备指纹、不可能旅行、凭据泄漏情报校验、强制 MFA 与「泄漏口令拒绝」把复用变成高摩擦路径。',
      },
    ],
    examples: [
      {
        name: 'LinkedIn 等大规模泄露后的跨站撞库潮',
        year: '2012 起持续余波',
        summary:
          '公开讨论强调：即使哈希被保护得更好，明文或可逆材料一旦流出，复用口令的用户在其他站仍危险。防御叙事是唯一密码 + MFA。',
      },
      {
        name: '零售与流媒体账户接管浪潮（模式课）',
        year: '公开模式',
        summary:
          '行业报告反复描述「泄露对 → 登录 API → 账户资产」。课程只讲流量形态与风控信号，不涉及工具操作。',
      },
    ],
    architecture: {
      caption: '信任边界：外部泄露域 ↛ 本站 IdP；本站再签发到应用',
      nodes: [
        { id: 'leak-corp', label: '历史泄露方（外部）', role: 'infra' },
        { id: 'attacker', label: '重放自动化', role: 'attacker' },
        { id: 'idp', label: '本站认证服务', role: 'infra' },
        { id: 'boundary', label: '本站身份边界', role: 'boundary' },
        { id: 'app', label: '业务应用 / 钱包', role: 'asset' },
        { id: 'botmgmt', label: 'Bot 管理与风险引擎', role: 'defender' },
      ],
      edges: [
        { from: 'leak-corp', to: 'attacker', label: '凭据对流转（外部）' },
        { from: 'attacker', to: 'idp', label: '跨站重放登录' },
        { from: 'idp', to: 'boundary', label: '验密 + 风险分' },
        { from: 'boundary', to: 'app', label: '会话' },
        { from: 'idp', to: 'botmgmt', label: '挑战 / 拦截' },
      ],
    },
    codeAnatomy: {
      caption: '风控伪代码：登录前检查泄漏情报与异常设备（防御示意）',
      language: 'pseudo',
      snippet: [
        'on LoginAttempt(user, secret, device):',
        '  if IsPasswordInBreachCorpus(secret): deny + force_reset',
        '  risk = Score(ip, device, velocity, geo)',
        '  if risk high: step_up_MFA() or deny',
        '  else: issue_session()',
      ].join('\n'),
      notes:
        'IsPasswordInBreachCorpus 应用加盐哈希比对或隐私集合运算，避免明文入库。课堂聚焦策略，不实现情报源对接细节。',
    },
    impactDeep:
      '大规模账户接管、欺诈交易、客户信任崩塌，以及监管通报成本。对用户是身份盗用连锁反应；对平台是支持成本与品牌损害。同一批泄露口令可在数周内反复撞库，使「改一次密码」不足以止血。',
    defendDeep:
      '密码管理器推广、泄漏口令拦截、全面 MFA、Bot 管理、异常登录通知与快速吊销。监控「高成功率分布式登录」曲线，并与营销活动基线对照以免误杀。',
    objectives: [
      '说明撞库与暴力 / 喷洒的机制差异',
      '解释为何「别站泄露」会变成「本站事件」',
      '列出至少三项产品级反撞库控制',
    ],
  },

  backdoor: {
    origin:
      '后门指绕过正常鉴权路径的隐蔽入口——可能是被植入的远程控制通道，也可能是被故意留下的调试接口或错误的「临时」管理开关。本科应把「持久化访问」与「初始入侵」拆开讲：后门是信任被长期错置的状态。',
    stages: [
      {
        name: '获得变更能力',
        detail:
          '通过供应链、凭据滥用、脆弱服务等先具备改配置或写文件的能力。本阶段不展开利用细节，只强调「变更权」是前提。',
      },
      {
        name: '植入旁路入口',
        detail:
          '新增监听、隐藏账户、未记录的 SSH 密钥、网页管理开关等，使之后访问不再走正常 IdP。关键是审计轨迹断裂。',
      },
      {
        name: '长期驻留与低频使用',
        detail:
          '入口可能数月不用，直到需要时再激活。低频使基于「活跃进程」的检测变难，配置漂移与证书/密钥清单更重要。',
      },
      {
        name: '清除与重建信任',
        detail:
          '发现后不能只杀进程：须轮换密钥、重建镜像、审计所有特权路径，并从干净源恢复。',
      },
    ],
    examples: [
      {
        name: '历史「预置管理通道」与调试接口事件（模式）',
        year: '多起',
        summary:
          '公开事件多次显示硬编码维护口令或未文档化端口。课程教训：威胁建模必须包含「厂商/运维旁路」。',
      },
      {
        name: '事件响应中的「第二入口」发现',
        year: 'IR 常见',
        summary:
          'Mandiant 等公开报告常提醒：清理主后门后仍可能遗留额外账户或计划任务。原则课：假定多持久化点。',
      },
    ],
    architecture: {
      caption: '信任边界：正常 IdP→应用 路径 vs 隐蔽旁路（绕过边界）',
      nodes: [
        { id: 'user', label: '合法用户', role: 'victim' },
        { id: 'idp', label: '正规 IdP', role: 'infra' },
        { id: 'boundary', label: '预期鉴权边界', role: 'boundary' },
        { id: 'app', label: '目标系统', role: 'asset' },
        { id: 'attacker', label: '持有旁路者', role: 'attacker' },
        { id: 'covert', label: '隐蔽入口', role: 'infra' },
        { id: 'hunt', label: '配置/密钥猎捕', role: 'defender' },
      ],
      edges: [
        { from: 'user', to: 'idp', label: '正常登录' },
        { from: 'idp', to: 'boundary', label: '断言' },
        { from: 'boundary', to: 'app', label: '授权会话' },
        { from: 'attacker', to: 'covert', label: '绕过 IdP' },
        { from: 'covert', to: 'app', label: '未审计控制' },
        { from: 'hunt', to: 'app', label: '基线比对 / 监听清点' },
      ],
    },
    codeAnatomy: {
      caption: '防御向基线检查清单（文本示意）',
      language: 'text',
      snippet: [
        '[ ] 本地特权账户清单 = 变更管理系统记录',
        '[ ] 授权 SSH / API 密钥 = 硬件或 KMS 签发集合',
        '[ ] 监听端口 = 镜像允许列表',
        '[ ] 启动项 / 计划任务 = 已知软件清单',
        '[ ] 对外管理面 = 零信任或已下线',
      ].join('\n'),
      notes:
        '把「预期状态」版本化后，后门往往表现为漂移。课堂可做一次无害的配置漂移桌面推演。',
    },
    impactDeep:
      '隐蔽入口使攻击者可在补丁与口令轮换之后仍回来。驻留时间拉长意味着数据被缓慢窃取、完整性被悄悄破坏，取证与恢复成本陡增。清理若不重建信任根（镜像、密钥、配置基线），后门可能被误判为「已清除」。',
    defendDeep:
      '最小特权、黄金镜像、配置即代码、密钥轮换、EDR 与网络分段。狩猎关注意外监听、未知管理员、异常出站与「绕过 SSO 的本地账户」。事故后从可信介质重建，而非「消毒」。',
    objectives: [
      '用信任边界图区分正规路径与旁路',
      '列出至少四类可审计的持久化表象',
      '说明为何「只杀恶意进程」不足够',
    ],
  },

  'cyber-espionage': {
    origin:
      '网络间谍活动以长期、隐蔽获取战略信息为目标，扰动性往往低于破坏性攻击。公开的 APT 战役报告（如 Mandiant 等）是本科可读的「模式文献」：关注目标选择、驻留与数据渗出的防御含义，而非工具配方。',
    stages: [
      {
        name: '目标与情报价值建模',
        detail:
          '外交、国防承包、尖端研发、新闻机构等「高价值数据」定义战役。防御方应先做数据分级与冠玉资产清单。',
      },
      {
        name: '初始进入与身份落脚',
        detail:
          '公开报告常见钓鱼、供应链与未修漏洞等入口类型。教学只记类别与监测点，不展开利用链。',
      },
      {
        name: '权限积累与内网静默移动',
        detail:
          '以合法管理工具与被盗凭据混入日常运维噪声。检测依赖行为基线与特权使用审计。',
      },
      {
        name: '定向收集与缓慢渗出',
        detail:
          '按关键词/仓库选择性打包，渗出节奏刻意压低。DLP、出站代理与异常字节体积曲线是关键控制。',
      },
    ],
    examples: [
      {
        name: 'Mandiant APT 公开报告（模式文献）',
        year: '多年',
        summary:
          '作为「战役生命周期」教材：入侵→驻留→横向→渗出。课堂讨论防御控制映射到各阶段，不复现入侵操作。',
      },
      {
        name: '针对智库 / 记者的定向活动（概念）',
        year: '公开报道',
        summary:
          '高价值通信与联络人图谱是典型目标。防御课：分区设备、高风险浏览隔离、强身份与加密沟通策略。',
      },
    ],
    architecture: {
      caption: '信任边界：外部身份 ↔ 内网冠玉数据区；渗出穿越数据边界',
      nodes: [
        { id: 'apt', label: '长期对手', role: 'attacker' },
        { id: 'edge', label: '边界 / 邮箱网关', role: 'boundary' },
        { id: 'corp', label: '企业内网身份域', role: 'infra' },
        { id: 'crown', label: '冠玉数据区', role: 'asset' },
        { id: 'data-boundary', label: '数据出境边界', role: 'boundary' },
        { id: 'blue', label: '威胁狩猎 / DLP', role: 'defender' },
      ],
      edges: [
        { from: 'apt', to: 'edge', label: '初始进入向量（类别）' },
        { from: 'edge', to: 'corp', label: '落脚账户' },
        { from: 'corp', to: 'crown', label: '特权访问' },
        { from: 'crown', to: 'data-boundary', label: '选择性收集' },
        { from: 'data-boundary', to: 'apt', label: '缓慢渗出' },
        { from: 'blue', to: 'crown', label: '访问与出站监控' },
      ],
    },
    codeAnatomy: {
      caption: '长期驻留检测叙事字段（示意）',
      language: 'log',
      snippet: `access user=svc_backup resource=crown_jewel_repo action=read volume=unusual_hours
identity path=vpn->jump->file_share mfa=ok but device=new_unmanaged
# Quiet-loss narrative: authorized-looking paths, abnormal volume/time`,
      notes: '间谍活动常伪装成合法访问；教学看「路径合理但量/时异常」，而不是寻找明显破坏。',
    },
    impactDeep:
      '竞争优势、谈判筹码、个人安全风险可能在数年后才显现。受害者往往「业务仍在运行」，因此商业连续性指标无法单独衡量损害。教学上要训练「安静失败」的发现能力：异常的数据访问与身份路径。',
    defendDeep:
      '冠玉数据最小权限、特权访问工作站、网络分段、邮件与身份强认证、出站控制与狩猎剧本。把公开 APT 报告做成「控制差距检查表」，定期对照自家遥测是否覆盖各阶段。',
    objectives: [
      '用公开 APT 文献映射防御控制而非攻击步骤',
      '定义本组织的冠玉数据与出境边界',
      '区分间谍活动与勒索破坏在检测优先级上的差异',
    ],
  },

  'insider-threats': {
    origin:
      '内部威胁来自已在信任边界内侧的人——员工、承包商、特权厂商。斯诺登事件常被用作「原则课」：讨论的是权力、监督、最小权限与审计，而不是教人如何带出数据。恶意、过失与被胁迫三类动机应分开治理。',
    stages: [
      {
        name: '合法授权存在',
        detail:
          '账号、徽章、VPN、代码仓库权限本就发放。问题从「如何进来」变成「如何约束已授权的行为」。',
      },
      {
        name: '权限过度或职责冲突',
        detail:
          '身兼开发与生产变更、可同时读客户库与关审计，形成单人可完成的完整滥用链。',
      },
      {
        name: '异常使用或外带路径',
        detail:
          '大批量查询、非工作时间访问、向个人云同步、打印/拍照等。过失场景则是误发邮箱与错误存储桶权限。',
      },
      {
        name: '治理与关怀干预',
        detail:
          '技术控制之外还有 HR、法务与心理健康通道；对泄密举报者与被胁迫员工的制度设计属于安全文化。',
      },
    ],
    examples: [
      {
        name: '斯诺登与「内部人」课堂讨论（原则级）',
        year: '2013',
        summary:
          '用于讨论特权访问、监督失灵与数据分级，不涉及具体外带手法。作业可写：若重设该环境，你会加哪些双重控制。',
      },
      {
        name: '过失型内部事件（误配存储桶 / 误发）',
        year: '多起',
        summary:
          '多数「内部」损害来自疏忽。课程强调预防差错：强制加密、对外分享默认拒绝、高危操作二次审批。',
      },
    ],
    architecture: {
      caption: '信任边界：内部人 → 数据；控制点在授权、审计与出境',
      nodes: [
        { id: 'insider', label: '内部主体（员 / 商）', role: 'attacker' },
        { id: 'idp', label: '企业 IdP', role: 'infra' },
        { id: 'boundary-authz', label: '授权边界（RBAC/ABAC）', role: 'boundary' },
        { id: 'data', label: '敏感数据存储', role: 'asset' },
        { id: 'egress', label: '出境 / 外设边界', role: 'boundary' },
        { id: 'ueba', label: 'UEBA / DLP / 审计', role: 'defender' },
      ],
      edges: [
        { from: 'insider', to: 'idp', label: '合法认证' },
        { from: 'idp', to: 'boundary-authz', label: '角色断言' },
        { from: 'boundary-authz', to: 'data', label: '查询 / 下载' },
        { from: 'data', to: 'egress', label: '外带尝试' },
        { from: 'ueba', to: 'data', label: '行为基线' },
        { from: 'ueba', to: 'egress', label: '阻断 / 告警' },
      ],
    },
    codeAnatomy: {
      caption: '策略示意：高危数据操作需双人与会话录制',
      language: 'config',
      snippet: [
        'policy.break_glass.require_two_person = true',
        'policy.prod_db.select_star.max_rows = 1000',
        'policy.export.to_personal_cloud = deny',
        'audit.immutable = true',
        'alert.on = mass_download OR off_hours_crown_jewel',
      ].join('\n'),
      notes:
        '技术策略必须配套工单与紧急访问流程，否则业务会绕过控制形成影子通道。',
    },
    impactDeep:
      '内部人已越过网络边界，传统防火墙几乎无效。损害包括大规模隐私泄露、破坏完整性、知识产权流失，以及长期的信任与合规后果。误操作与恶意滥用的响应剧本不同，但最小权限对两者都有效。',
    defendDeep:
      '最小权限、职责分离、即时（JIT）特权、不可篡改审计、DLP/出境控制、高危操作双人制。同时建设疏导与举报渠道，区分恶意与过失的响应剧本。',
    objectives: [
      '在图上标出「内部人→数据」边界与控制点',
      '区分恶意 / 过失 / 胁迫三类治理手段',
      '设计一条高危操作的双人审批流程',
    ],
  },

  'data-breach': {
    origin:
      '数据泄露是结果状态：敏感数据在未授权情况下被访问或披露。原因可能是注入、钓鱼、错误配置、内部人等。本科教学应训练「结果→因果回溯」能力，并熟悉通知、取证与监管义务的防御侧工作流。把它当「模式终点」有助于理解为何前面 35 课最终都会汇入同一类业务后果。',
    stages: [
      {
        name: '数据资产与分类不清',
        detail:
          '不知道敏感字段在哪、备份在哪、谁能导出，就无法圈定爆炸半径。清单是一切响应的前提。',
      },
      {
        name: '控制失效组合',
        detail:
          '常是多因素叠加：过度授权 + 未加密静态数据 + 检测盲区。单一「漏洞」叙事往往过度简化。',
      },
      {
        name: '未授权访问与外流',
        detail:
          '数据越过保密边界：被下载、同步到外部、或在公开索引中暴露。时间戳与访问日志决定能否重建时间线。',
      },
      {
        name: '遏制、评估、通知、改进',
        detail:
          '关通道、轮换密钥、评估个人影响、依法通知、修复根因。表项课：把 IR 与法务模板提前写好。',
      },
    ],
    examples: [
      {
        name: 'Equifax 泄露后果讨论',
        year: '2017',
        summary:
          '焦点放在影响规模、信用监控与补丁治理失败的组织教训，而非漏洞利用细节。',
      },
      {
        name: 'Capital One 泄露后果讨论',
        year: '2019',
        summary:
          '公开材料常强调云侧错误配置与元数据服务风险。课堂映射到「云责任共担」与配置基线，不演示利用。',
      },
    ],
    architecture: {
      caption: '信任边界：应用/存储 ↔ 外部世界；泄露=数据穿越保密边界',
      nodes: [
        { id: 'clients', label: '客户 / 用户', role: 'victim' },
        { id: 'app', label: '业务应用', role: 'infra' },
        { id: 'store', label: '敏感数据存储', role: 'asset' },
        { id: 'conf-boundary', label: '保密边界', role: 'boundary' },
        { id: 'attacker', label: '未授权获取方', role: 'attacker' },
        { id: 'ir', label: '事件响应 + 法务', role: 'defender' },
      ],
      edges: [
        { from: 'clients', to: 'app', label: '正常业务' },
        { from: 'app', to: 'store', label: '授权读写' },
        { from: 'store', to: 'conf-boundary', label: '应被拦住' },
        { from: 'attacker', to: 'conf-boundary', label: '穿越/绕过' },
        { from: 'conf-boundary', to: 'attacker', label: '数据外流' },
        { from: 'ir', to: 'store', label: '取证与轮换' },
      ],
    },
    codeAnatomy: {
      caption: '事件记录字段清单（教学用，非工具输出）',
      language: 'text',
      snippet: [
        'what_data_classes: [PII, financial, auth_secrets]',
        'systems_touched: […]',
        'earliest_evidence_ts / latest_evidence_ts',
        'encryption_at_rest: yes|no|partial',
        'keys_possibly_exposed: yes|no',
        'notification_clock_started: date',
      ].join('\n'),
      notes:
        '本科作业可模拟填写此表，训练「影响评估」而非攻击。',
    },
    impactDeep:
      '对个人：身份盗用与长期欺诈风险。对组织：监管罚款、诉讼、股价与品牌、二次撞库浪潮。Equifax/Capital One 级事件表明「修补速度与云配置治理」是董事会议题。',
    defendDeep:
      '数据清单与分类、静态/传输加密、密钥管理、最小权限、持续配置审计、可演练的通知与取证流程。泄露后优先假设凭据与会话已污染并轮换。把「谁能导出什么」做成可查询控制，而不是事后拼日志。',
    objectives: [
      '把「泄露」建模为结果而非单一攻击类型',
      '能填写影响评估最小字段集',
      '对照公开大案总结组织级根因（流程/配置）',
    ],
  },

  'watering-hole': {
    origin:
      '水坑攻击借用生态学隐喻：不追单个猎物，而污染猎物必经的「水源」——目标群体常访问的网站。对记者、人权工作者或特定行业门户的概念案例，用于理解「共享信任」如何被武器化；本站只讲影响与浏览隔离策略。',
    stages: [
      {
        name: '圈定共同访问习惯',
        detail:
          '行业论坛、地区新闻站、插件市场等成为交汇点。防御方可盘点「高风险员工的高频第三方站」。',
      },
      {
        name: '第三方站或脚本供应链被破坏',
        detail:
          '站点本身或其所加载的广告/分析脚本被篡改，使访客在正常浏览中加载恶意内容。重点是第三方脚本信任。',
      },
      {
        name: '访客浏览器落入攻击面',
        detail:
          '未打补丁的浏览器/插件放大风险。机制课强调补丁与隔离，不描述利用内容。',
      },
      {
        name: '组织侧缩小爆炸半径',
        detail:
          '高风险角色使用隔离浏览器、强制更新、DNS/HTTP 过滤与脚本允许列表，降低「一次访问=全盘沦陷」概率。',
      },
    ],
    examples: [
      {
        name: '针对记者 / 公民社会站点的水坑（概念课）',
        year: '公开报道模式',
        summary:
          '用于讨论高风险职业的浏览隔离与设备分身，不复现任何站点篡改步骤。',
      },
      {
        name: '行业门户与插件生态风险',
        year: '模式',
        summary:
          '当整行业依赖同一门户时，单点污染可批量命中。采购与监控第三方可用性成为集体防御问题。',
      },
    ],
    architecture: {
      caption: '信任边界：第三方站点/脚本 → 访客浏览器 → 企业端点',
      nodes: [
        { id: 'attacker', label: '对手', role: 'attacker' },
        { id: 'site', label: '目标群体常访站点', role: 'infra' },
        { id: 'script-boundary', label: '第三方脚本信任边界', role: 'boundary' },
        { id: 'browser', label: '访客浏览器', role: 'victim' },
        { id: 'endpoint', label: '企业端点', role: 'asset' },
        { id: 'isolation', label: '隔离浏览 / 补丁管理', role: 'defender' },
      ],
      edges: [
        { from: 'attacker', to: 'site', label: '污染站点或依赖' },
        { from: 'site', to: 'script-boundary', label: '页面+脚本' },
        { from: 'script-boundary', to: 'browser', label: '执行上下文' },
        { from: 'browser', to: 'endpoint', label: '会话/文件影响' },
        { from: 'isolation', to: 'browser', label: '隔离配置' },
      ],
    },
    codeAnatomy: {
      caption: '内容安全策略（CSP）防御示意：收紧脚本来源',
      language: 'http',
      snippet: [
        'Content-Security-Policy:',
        "  default-src 'self';",
        "  script-src 'self' https://cdn.example-trusted.tld;",
        "  object-src 'none';",
        '  report-uri /csp-report;',
      ].join('\n'),
      notes:
        'CSP 不能代替补丁，但能降低被注入脚本的执行面。课堂对比「开放 CDN」与「允许列表」的运维成本。',
    },
    impactDeep:
      '一次污染可命中多个互不认识的受害者，且用户未点击可疑邮件，安全感被「日常浏览」消解。对记者等群体可能危及人身与线人安全。组织侧还要假设行业门户与常用工具站可能成为共享风险。',
    defendDeep:
      '浏览器与插件快速补丁、高风险角色远程隔离浏览器、DNS 过滤、脚本允许列表与第三方风险监测。对关键站点做可用性与完整性监测（证书、资源哈希变化）。',
    objectives: [
      '解释水坑与钓鱼在「信任来源」上的差异',
      '画出站点→浏览器→端点的信任链',
      '为高风险岗位提出隔离浏览方案要点',
    ],
  },

  'supply-chain': {
    origin:
      '供应链攻击把信任从「我直接防护的系统」转移到「我依赖的厂商、库、更新通道」。SolarWinds（2020）、3CX、Codecov、以及 XZ Utils 未遂事件，是本科讨论「传递信任」的标准案例：关注爆炸半径与客户侧可做的验证，而非上游入侵配方。',
    stages: [
      {
        name: '依赖被纳入信任集',
        detail:
          '软件更新、CI 机密、开源库、托管服务一旦被默认信任，其安全状态成为你的安全状态。SBOM 与供应商分级是起点。',
      },
      {
        name: '上游构建/分发被破坏',
        detail:
          '公开案例显示：构建系统、更新签名链或维护者账户可成为杠杆。教学聚焦「哪一段信任断了」。',
      },
      {
        name: '恶意更新沿信任通道下行',
        detail:
          '客户按惯例安装「官方」更新，防御控制被合法通道绕过。检测须假设签名通过仍可能有问题——看行为。',
      },
      {
        name: '客户侧遏制与上游协同',
        detail:
          '断开自动更新、隔离管理网、轮换可能被盗的机密、按厂商通告核验版本哈希，并审查横向影响。',
      },
    ],
    examples: [
      {
        name: 'SolarWinds 2020',
        year: '2020',
        summary:
          '受污染的 IT 管理软件更新影响大量客户。教训：高特权管理工具是超高价值供应链节点；客户需网络分段与异常行为检测。',
      },
      {
        name: 'Codecov 与 CI 机密',
        year: '2021',
        summary:
          'CI 上传工具被篡改导致流水线机密风险。教训：CI 机密作用域最小化、定期轮换、校验安装完整性。',
      },
      {
        name: '3CX 桌面应用供应链事件',
        year: '2023',
        summary:
          '通信客户端分发链出问题，说明终端常用软件同样是供应链面。客户侧：只从核验渠道获取、启用 EDR 行为阻断。',
      },
      {
        name: 'XZ Utils 后门植入未遂',
        year: '2024',
        summary:
          '高层次讨论：开源维护者信任、测试钩子与发行打包链路。教训：关键库需要多人复核与发行版额外审计，不涉及复现补丁细节。',
      },
    ],
    architecture: {
      caption: '信任边界：厂商构建/更新 → 客户环境；客户再托付到业务资产',
      nodes: [
        { id: 'adversary', label: '上游对手', role: 'attacker' },
        { id: 'vendor-build', label: '厂商构建与更新服务', role: 'infra' },
        { id: 'vendor-boundary', label: '厂商→客户 信任边界', role: 'boundary' },
        { id: 'customer-it', label: '客户 IT / 管理平面', role: 'infra' },
        { id: 'biz', label: '客户业务资产', role: 'asset' },
        { id: 'customer-blue', label: '客户检测与供应商风险管理', role: 'defender' },
      ],
      edges: [
        { from: 'adversary', to: 'vendor-build', label: '破坏构建/分发' },
        { from: 'vendor-build', to: 'vendor-boundary', label: '签名更新包' },
        { from: 'vendor-boundary', to: 'customer-it', label: '自动/人工安装' },
        { from: 'customer-it', to: 'biz', label: '高特权管理' },
        { from: 'customer-blue', to: 'customer-it', label: '行为监控 / 分段' },
        { from: 'customer-blue', to: 'vendor-boundary', label: '哈希核验 / 通告响应' },
      ],
    },
    codeAnatomy: {
      caption: '客户侧核验清单（示意）',
      language: 'text',
      snippet: [
        'sbom.present = true',
        'update.source = vendor_official_channel_only',
        'artifact.signature_valid = true',
        'artifact.hash_matches_advisory = true',
        'runtime.behavior_baseline = enforced',
        'network.mgmt_plane_segmented = true',
      ].join('\n'),
      notes:
        '签名通过仍要看行为：SolarWinds 级事件表明「合法通道」不是终点。分段限制管理平面横向是客户可控的关键补偿控制。',
    },
    impactDeep:
      '单一上游事件可同时打击成百上千客户，响应节奏被厂商通告牵制。机密泄露、后门驻留与信任崩塌使「重装一个软件」远远不够。需要库存（SBOM/供应商清单）、检测与快速隔离并行。',
    defendDeep:
      '供应商分级与合同安全条款、SBOM、签名与哈希核验、管理平面分段、EDR 行为检测、CI 机密最小化与轮换、开源关键依赖的监控与快速降级预案。接到通告后按版本矩阵排查，而不是凭感觉。',
    objectives: [
      '在架构图上标出厂商→客户信任边界',
      '用 SolarWinds / 3CX / Codecov / XZ 对照不同断点',
      '列出客户在无法审计上游源码时仍可做的补偿控制',
    ],
  },
}
