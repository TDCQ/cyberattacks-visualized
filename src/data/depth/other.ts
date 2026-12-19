import type { AttackDepth } from '../lesson-depth-types.ts'

export const otherDepth: Record<string, AttackDepth> = {
  'brute-force': {
    origin:
      '暴力猜测从共享口令时代就存在：认证若只验证「出示的秘密是否匹配存储的校验值」，试错次数就由策略而不是密码学决定。本科先分清在线猜测（打登录接口）与离线猜测（对着已泄露的校验值本地试），两者的防御杠杆完全不同。速率限制、锁定与哈希算法强度分别对应不同战场。',
    internals:
      '登录服务把提交的秘密交给校验函数，与账户存储的派生值比较，再决定签发会话、记失败或锁定。在线路径上，攻击面是「匿名或半匿名可反复调用校验」；离线路径上，校验值已离开服务器，强度取决于派生算法是否故意变慢、是否加盐。失败点是把「秘密正确」等同于「主体可信」，且允许无限次在线试错。锁定过严会把合法用户锁死，变成对可用性的间接打击。检测必须读身份日志：失败密度、来源分散度、成功是否紧跟失败簇。',
    internalsAnatomy: {
      caption: '在线校验状态机（教学）',
      language: 'pseudo',
      snippet: `attempt = submit(account, secret)\nif lock_or_rate_limited(account, source): deny\nelse if verify(secret, stored_verifier): issue_session; risk_score()\nelse: record_fail; maybe_lock\n# Offline path: verifier left the server; online limits no longer apply`,
      notes: '对比在线限速与离线算法强度，不提供猜测脚本或字典。',
    },
    stages: [
      { name: '认证面暴露', detail: '登录、VPN、邮件或管理面允许反复试秘密。', defenderSees: '资产清单中管理面直接对公网。' },
      { name: '在线反复校验', detail: '失败被记录，但若无限速则试错廉价。', defenderSees: '单账户失败计数突增、来源聚集。' },
      { name: '秘密命中并签发会话', detail: '信任从未认证跳到账户身份。', defenderSees: '失败簇之后出现新设备成功登录。' },
      { name: '会话被用于业务', detail: '后续走正常授权通道。', defenderSees: '异常邮箱规则、非常用位置访问。' },
    ],
    examples: [
      { name: '暴露远程桌面/SSH 的扫描潮', year: '持续', summary: '管理面挂公网后出现海量失败登录；教训是管理面勿直出公网并强制第二因素。' },
      { name: '厂商身份文档中的暴力与喷洒对照', year: '公开文献', summary: '同一日志字段可区分「单账户狂轰」与「多账户慢喷」，便于分类告警。' },
      { name: '默认口令设备事件', year: '多年', summary: '出厂秘密未改时，在线试错几乎没有成本。' },
    ],
    architecture: {
      caption: '认证校验边界：秘密是否被允许无限试',
      nodes: [
        { id: 'att', label: '反复试探方', role: 'attacker' },
        { id: 'idp', label: 'IdP / 登录端点', role: 'infra' },
        { id: 'tb', label: '认证信任边界', role: 'boundary' },
        { id: 'acct', label: '用户账户', role: 'asset' },
        { id: 'app', label: '业务应用', role: 'infra' },
        { id: 'soc', label: '身份检测', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'idp', label: '高频失败尝试' },
        { from: 'idp', to: 'tb', label: '校验 / 限速 / 锁定' },
        { from: 'tb', to: 'app', label: '签发会话' },
        { from: 'app', to: 'acct', label: '代表用户操作' },
        { from: 'idp', to: 'soc', label: '失败与成功审计' },
      ],
    },
    telemetry: [
      { source: 'IdP 审计', indicator: '单账户失败速率超过基线', why: '在线暴力的直接形态。' },
      { source: 'IdP 审计', indicator: '失败簇后的新设备成功', why: '命中后的会话建立。' },
      { source: '资产清单', indicator: '管理协议对公网开放', why: '暴露面决定试错是否可达。' },
      { source: '锁定系统', indicator: '合法用户被集中锁死', why: '过严锁定变成可用性事件。' },
    ],
    detectArch: {
      caption: '缓解：缩小暴露面、限速、抗钓鱼 MFA、身份检测',
      nodes: [
        { id: 'exp', label: '管理面不直出公网', role: 'defender' },
        { id: 'rl', label: '账户/来源限速', role: 'defender' },
        { id: 'mfa', label: '第二因素', role: 'defender' },
        { id: 'det', label: '失败簇检测', role: 'defender' },
        { id: 'tb', label: '认证边界', role: 'boundary' },
      ],
      edges: [
        { from: 'exp', to: 'tb', label: '减少可达接口' },
        { from: 'rl', to: 'tb', label: '提高试错成本' },
        { from: 'mfa', to: 'tb', label: '秘密命中仍不够' },
        { from: 'det', to: 'tb', label: '失败簇进入值守' },
      ],
    },
    controlFailures:
      '只改复杂度规则却把管理面留在公网；限速只按 IP，来源分散后失效；锁定阈值过严可被用来打断合法业务；只看应用日志不看 IdP 失败审计。',
    codeAnatomy: {
      caption: '身份失败日志（示意）',
      language: 'log',
      snippet: `user=a01 result=fail reason=bad_secret src=one_origin count_window=high\nuser=a01 result=ok device=new mfa=not_presented\n# Correlate fail burst then success; do not log the secret`,
      notes: '关联失败簇与随后成功，日志不得记录秘密本身。',
    },
    impactDeep:
      '弱口令账户被接管后，攻击者获得与该用户同等的业务权限。噪声型失败日志还可能掩盖其他身份异常。暴露的管理面是最高优先级攻击面之一，且锁定策略失误会同时伤害可用性。',
    defendDeep:
      '缩小暴露面并让管理接入走受控通道；强制第二因素；拒绝常见秘密；按账户与来源组合限速。检测建立「单账户失败突增」与「成功后异常地理」规则，并演练账户恢复，避免锁定误伤。',
    objectives: ['区分在线暴力与离线校验值猜测', '在架构图标出认证边界', '说明锁定过严的可用性代价'],
  },

  'password-spraying': {
    origin:
      '喷洒是对「单账户锁定」策略的适应：不在一个账户上穷尽候选，而用少量常见秘密横扫大量账户，使每个账户的失败次数落在阈值之下。本科应把它读成策略博弈，而不是更强的密码学。检测必须在租户窗口内跨账户聚合，否则每个账户都「看起来正常」。',
    internals:
      'IdP 的失败计数通常按账户维护。锁定策略若只问「这个账户是否失败过多」，就会放过「每个账户只失败一两次、但同一时间窗有成百账户失败」的形态。用户名空间往往部分可知：邮箱格式、目录、公开人员页。遗留认证协议若绕过现代挑战，会让喷洒更安静。失败点是把账户级阈值当成组织级防御。智能锁定、常见秘密拒绝、全员第二因素与租户级失败图谱，才对准喷洒的形状。',
    internalsAnatomy: {
      caption: '账户级计数 vs 租户级图谱',
      language: 'log',
      snippet: `per_account_fail(user) low for many users\ntenant_window: same_error + many_distinct_users + few_secret_classes\n# Spray shape is visible only after aggregation\n# Do not store the secret; store failure class and source`,
      notes: '只讨论聚合特征，不写出具体候选秘密。',
    },
    stages: [
      { name: '主体空间部分可知', detail: '邮箱格式或目录使账户名可被枚举或猜测。', defenderSees: '登录接口的账户存在性差异响应。' },
      { name: '低慢横扫', detail: '许多账户各出现极少失败。', defenderSees: '单账户未达锁定，租户失败用户数上升。' },
      { name: '弱秘密账户命中', detail: '默认或季节性常见秘密被打开。', defenderSees: '无 MFA 的成功登录、服务账户异常。' },
      { name: '向邮箱与云扩散', detail: '接管后重置其他系统。', defenderSees: '收件规则、OAuth 授权、异常转发。' },
    ],
    examples: [
      { name: '针对云邮箱租户的喷洒报告', year: '多年', summary: '公开情报多次描述对云身份的低慢喷洒；防御重点是租户聚合与全员 MFA。' },
      { name: '学期初大批新账户', year: '教学用例', summary: '初始秘密未强制修改时，喷洒更容易命中。' },
      { name: '遗留认证协议', year: '多年', summary: '绕过现代挑战的旧协议让喷洒更难被条件访问看见。' },
    ],
    architecture: {
      caption: '租户身份边界：检测必须跨账户聚合',
      nodes: [
        { id: 'att', label: '低慢横扫方', role: 'attacker' },
        { id: 'pop', label: '大量用户', role: 'victim' },
        { id: 'idp', label: '企业 IdP', role: 'infra' },
        { id: 'tb', label: '身份信任边界', role: 'boundary' },
        { id: 'mail', label: '邮箱 / SaaS', role: 'asset' },
        { id: 'eng', label: '身份防护引擎', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'idp', label: '少秘密 × 多账户' },
        { from: 'pop', to: 'idp', label: '合法登录基线' },
        { from: 'idp', to: 'tb', label: '认证裁决' },
        { from: 'tb', to: 'mail', label: '令牌 / 断言' },
        { from: 'idp', to: 'eng', label: '租户级失败图谱' },
      ],
    },
    telemetry: [
      { source: 'IdP', indicator: '时间窗内失败用户数上升而单账户未锁定', why: '喷洒的定义性形状。' },
      { source: 'IdP', indicator: '遗留协议认证量', why: '现代挑战被绕过。' },
      { source: '邮箱审计', indicator: '命中后收件规则被改', why: '接管的下游信号。' },
      { source: '条件访问', indicator: '无 MFA 的成功登录', why: '弱账户缺少第二因素。' },
    ],
    detectArch: {
      caption: '缓解：常见秘密拒绝、全员 MFA、租户聚合、关闭遗留协议',
      nodes: [
        { id: 'ban', label: '拒绝常见秘密', role: 'defender' },
        { id: 'mfa', label: '全员 MFA', role: 'defender' },
        { id: 'agg', label: '租户级喷洒分数', role: 'defender' },
        { id: 'leg', label: '关闭遗留认证', role: 'defender' },
        { id: 'tb', label: '身份边界', role: 'boundary' },
      ],
      edges: [
        { from: 'ban', to: 'tb', label: '降低命中率' },
        { from: 'mfa', to: 'tb', label: '秘密命中仍不够' },
        { from: 'agg', to: 'tb', label: '看见跨账户形状' },
        { from: 'leg', to: 'tb', label: '堵住绕过通道' },
      ],
    },
    controlFailures:
      '只有账户锁定、没有租户聚合；服务账户与 break-glass 账户豁免 MFA；遗留协议仍开放；检测规则把营销高峰的失败登录全部当成喷洒而不做基线。',
    codeAnatomy: {
      caption: '租户窗口聚合（示意）',
      language: 'log',
      snippet: `window=15m distinct_users_fail=high per_user_fail=low error=bad_secret\nlegacy_protocol_auth=present mfa_required=false\n# Alert on tenant shape, not a single locked account`,
      notes: '告警看用户基数与错误类，不记录秘密。',
    },
    impactDeep:
      '喷洒擅长安静拿下少数弱账户，尤其是服务账户或从未启用 MFA 的邮箱。一次邮箱沦陷常足以重置其他系统秘密，放大影响面，并给后续社会工程提供真实语境。',
    defendDeep:
      '全员 MFA、阻止已知常见秘密、智能锁定与风险登录、禁用遗留认证、服务账户改用证书或托管身份。SOC 以租户级喷洒分数为主，辅以成功登录后的异常转发规则。',
    objectives: ['解释喷洒为何能落在单账户锁定之下', '写出一条跨账户聚合检测思路', '指出遗留协议的绕过风险'],
  },

  'credential-stuffing': {
    origin:
      '撞库建立在口令复用上：别处泄露的「主体+秘密」对被拿到本站重放。它不猜新秘密，只验证旧秘密是否仍有效。本科要点是：一次泄露的二次伤害往往大于事件本身，因为本站无法控制外部凭据池，但能决定本站是否接受复用。',
    internals:
      '登录 API 无法区分「用户本人记得秘密」与「自动化客户端出示一对仍有效的旧秘密」。风险引擎因此要叠加设备、地理、速度、泄漏情报与第二因素。泄漏情报比对必须保护隐私：对本站口令做泄漏库匹配时，不应把明文秘密写入日志或交给第三方。Bot 管理用来区分人类交互与高速重放，但分布式来源会稀释单一 IP 信誉。失败点是本站把「秘密正确」当成充分条件，且用户在多站复用同一秘密。',
    internalsAnatomy: {
      caption: '登录风险状态（教学）',
      language: 'pseudo',
      snippet: `on login(user, secret, device):\n  if secret_in_breach_corpus(secret): force_reset  # privacy-preserving match\n  risk = score(device, velocity, geo, bot_signals)\n  if risk high: step_up or deny\n  else issue_session\n# Secret correctness alone is not enough`,
      notes: '讨论风险叠加与泄漏比对，不对接具体情报源或工具。',
    },
    stages: [
      { name: '外部凭据对流通', detail: '历史泄露进入可查询集合。', defenderSees: '品牌出现在泄漏通告中。' },
      { name: '对本站登录 API 重放', detail: '分布式来源验证旧对是否仍有效。', defenderSees: '登录成功率与来源分散度同时异常。' },
      { name: '会话被用于欺诈', detail: '改联系方式、盗用积分或横向试邮箱。', defenderSees: '资料变更、异常兑换、不可能旅行。' },
      { name: '复用持续数周', detail: '同一批对可反复撞。', defenderSees: '只改一次密码后仍有接管工单。' },
    ],
    examples: [
      { name: '大型站点泄露后的跨站接管潮', year: '2012 起', summary: '明文或可逆材料流出后，复用用户在其他站仍危险。' },
      { name: '零售与流媒体账户接管', year: '公开模式', summary: '行业报告反复描述登录 API 上的成功接管与欺诈交易。' },
      { name: '撞库与填充检测产品文献', year: '多年', summary: '风控文档把「高成功率的分布式登录」列为独立形态。' },
    ],
    architecture: {
      caption: '外部泄露域不能自动进入本站身份边界',
      nodes: [
        { id: 'leak', label: '历史泄露方', role: 'infra' },
        { id: 'att', label: '重放方', role: 'attacker' },
        { id: 'idp', label: '本站认证', role: 'infra' },
        { id: 'tb', label: '本站身份边界', role: 'boundary' },
        { id: 'app', label: '业务 / 钱包', role: 'asset' },
        { id: 'bot', label: 'Bot 与风险引擎', role: 'defender' },
      ],
      edges: [
        { from: 'leak', to: 'att', label: '凭据对在外部流转' },
        { from: 'att', to: 'idp', label: '跨站重放' },
        { from: 'idp', to: 'tb', label: '验密 + 风险分' },
        { from: 'tb', to: 'app', label: '会话' },
        { from: 'idp', to: 'bot', label: '挑战 / 拦截' },
      ],
    },
    telemetry: [
      { source: '登录风控', indicator: '分布式来源且成功率高于基线', why: '重放旧对时成功比例不同于随机猜测。' },
      { source: '泄漏情报', indicator: '本站用户命中泄漏语料', why: '二次伤害的前置信号。' },
      { source: '账户', indicator: '登录后立刻改邮箱或收款信息', why: '接管后的欺诈动作。' },
      { source: '客服', indicator: '「不是我」的登录工单上升', why: '用户侧证实。' },
    ],
    detectArch: {
      caption: '缓解：唯一秘密、泄漏拒绝、MFA、Bot 管理、快速吊销',
      nodes: [
        { id: 'uniq', label: '密码管理器 / 唯一秘密', role: 'defender' },
        { id: 'br', label: '泄漏秘密拒绝', role: 'defender' },
        { id: 'mfa', label: 'MFA', role: 'defender' },
        { id: 'bot', label: 'Bot 管理', role: 'defender' },
        { id: 'tb', label: '身份边界', role: 'boundary' },
      ],
      edges: [
        { from: 'uniq', to: 'tb', label: '旧对在本站无效' },
        { from: 'br', to: 'tb', label: '强制重置' },
        { from: 'mfa', to: 'tb', label: '重放仍不够' },
        { from: 'bot', to: 'tb', label: '提高自动化成本' },
      ],
    },
    controlFailures:
      '只宣传「改一次密码」却不启用 MFA；泄漏比对把明文交给不可信方；风控只封单一 IP，分布式来源仍畅通；营销活动登录高峰未做基线，误杀合法用户。',
    codeAnatomy: {
      caption: '风控决策日志（示意）',
      language: 'log',
      snippet: `login user=u17 device=unknown geo_delta=high bot_score=high breach_match=true\ndecision=force_reset+step_up\n# Never write the secret to the log`,
      notes: '决策字段可审计，秘密本身不落日志。',
    },
    impactDeep:
      '大规模账户接管、欺诈交易、客户信任崩塌与监管通报。对用户是身份盗用连锁；对平台是支持成本与品牌损害。同一批泄露秘密可在数周内反复被重放，使一次性改密不足以止血。',
    defendDeep:
      '推广密码管理器与唯一秘密；拦截泄漏秘密；全面 MFA；Bot 管理；异常登录通知与快速吊销。监控高成功率的分布式登录，并与营销基线对照，避免误杀合法高峰。',
    objectives: ['说明撞库与暴力/喷洒的差异', '解释别站泄露如何变成本站事件', '列出产品级反撞库控制'],
  },

  backdoor: {
    origin:
      '后门是绕过正常鉴权路径的隐蔽入口：可能是被植入的控制通道，也可能是被留下的调试接口或「临时」管理开关。本科把持久化访问与初始入侵拆开：后门是信任被长期错置的状态。发现后若只结束进程、不重建密钥与基线，入口仍在。',
    internals:
      '正常访问走身份提供者：认证、授权、审计三件套同时生效。后门在这条路径之外另开入口：未登记的账户、未纳入密钥管理的凭据、未出现在镜像允许列表的监听，或被关闭的审计。因为使用频率可以很低，基于「当前活跃进程」的检测会漏掉休眠入口。配置漂移、密钥清单与监听清点，把「预期状态」版本化之后，旁路表现为偏离基线。失败点是组织默认「能登录的路径都已被 IdP 看见」。清除必须轮换所有可能被复制的信任材料，并从已知良好介质重建。',
    internalsAnatomy: {
      caption: '正规路径 vs 旁路',
      language: 'text',
      snippet: `normal = idp_auth AND authz AND audit\nbypass_signals = unknown_admin OR unmanaged_key OR listen_not_in_baseline OR audit_gap\n# Persistence can be idle; inventory drift is the durable signal`,
      notes: '用基线偏离定义旁路，不讨论如何植入。',
    },
    stages: [
      { name: '获得变更能力', detail: '先具备改配置、写文件或管身份的权限。', defenderSees: '异常特权操作或供应链变更。' },
      { name: '建立旁路入口', detail: '新增不走 IdP 的访问方式。', defenderSees: '未知管理员、未登记密钥、新监听。' },
      { name: '低频驻留', detail: '入口可长期不用。', defenderSees: '配置漂移持续存在而业务无告警。' },
      { name: '清除失败或重建', detail: '只杀进程会复发。', defenderSees: '清理后再次出现同类漂移。' },
    ],
    examples: [
      { name: '预置维护通道与调试接口', year: '多起', summary: '硬编码维护秘密或未文档化管理面反复出现；威胁建模必须包含厂商/运维旁路。' },
      { name: '事件响应中的第二入口', year: 'IR 常见', summary: '公开响应报告提醒：清理主入口后仍可能遗留额外账户或计划任务。' },
      { name: '供应链更新中的隐蔽通道', year: '2020', summary: '受信任更新成为持久访问叙事之一，说明签名不等于行为正常。' },
    ],
    architecture: {
      caption: '正规 IdP 路径与隐蔽旁路',
      nodes: [
        { id: 'user', label: '合法用户', role: 'victim' },
        { id: 'idp', label: '正规 IdP', role: 'infra' },
        { id: 'tb', label: '预期鉴权边界', role: 'boundary' },
        { id: 'app', label: '目标系统', role: 'asset' },
        { id: 'att', label: '持有旁路者', role: 'attacker' },
        { id: 'hunt', label: '配置/密钥猎捕', role: 'defender' },
      ],
      edges: [
        { from: 'user', to: 'idp', label: '正常登录' },
        { from: 'idp', to: 'tb', label: '断言并审计' },
        { from: 'att', to: 'app', label: '绕过 IdP' },
        { from: 'hunt', to: 'app', label: '基线比对' },
      ],
    },
    telemetry: [
      { source: '身份目录', indicator: '未走变更单的特权账户', why: '旁路常表现为多出来的主体。' },
      { source: '密钥管理', indicator: '未登记的访问密钥', why: '凭据离开 KMS 仍可能有效。' },
      { source: '主机基线', indicator: '监听或启动项不在允许列表', why: '休眠入口不一定有活跃会话。' },
      { source: '审计管道', indicator: '管理操作缺少对应 IdP 登录', why: '访问未走预期边界。' },
    ],
    detectArch: {
      caption: '缓解：黄金镜像、密钥纳入管理、配置基线、可信重建',
      nodes: [
        { id: 'img', label: '黄金镜像 / 允许列表', role: 'defender' },
        { id: 'kms', label: '密钥轮换与清单', role: 'defender' },
        { id: 'cfg', label: '配置即代码', role: 'defender' },
        { id: 'reb', label: '可信介质重建', role: 'defender' },
        { id: 'tb', label: '鉴权边界', role: 'boundary' },
      ],
      edges: [
        { from: 'img', to: 'tb', label: '限制可运行对象' },
        { from: 'kms', to: 'tb', label: '让未登记凭据失效' },
        { from: 'cfg', to: 'tb', label: '发现漂移' },
        { from: 'reb', to: 'tb', label: '恢复可信根' },
      ],
    },
    controlFailures:
      '只结束可疑进程；不轮换密钥；日志只留本机；把「厂商默认维护账户」当成不可审计例外；重建时从可能已被改写的备份恢复。',
    codeAnatomy: {
      caption: '基线对照清单（示意）',
      language: 'config',
      snippet: `expected.admins = change_ticket_set\nexpected.keys = kms_issued_set\nexpected.listen = image_allowlist\nobserved - expected = drift  # investigate, do not auto-ignore vendor defaults`,
      notes: '漂移是调查起点，不是自动结论。',
    },
    impactDeep:
      '隐蔽入口使攻击者可在补丁与口令轮换之后仍回来。驻留拉长意味着数据被缓慢窃取、完整性被悄悄破坏，取证与恢复成本陡增。若清理不重建信任根，后门会被误判为已清除。',
    defendDeep:
      '最小特权、黄金镜像、配置即代码、密钥轮换、EDR 与分段。狩猎关注意外监听、未知管理员、异常出站与绕过单点登录的本地账户。事故后从可信介质重建，并轮换所有可能已暴露的信任材料。',
    objectives: ['区分正规鉴权路径与旁路', '列出可审计的持久化表象', '说明为何只结束进程不够'],
  },

  'cyber-espionage': {
    origin:
      '网络间谍以长期、隐蔽获取战略信息为目标，扰动往往低于破坏性攻击。公开战役报告是本科可读的模式文献：目标选择、驻留、收集与渗出的防御含义。重点是身份、分段与可见性如何让「安静」变贵，而不是工具名称清单。',
    internals:
      '企业网络把邮件、文件、目录与云控制台连成一张信任图。间谍活动的失败点通常不是单一漏洞名称，而是：初始立足之后，横向移动所依赖的共享管理协议、过宽的服务账户、以及没有外送的日志。数据渗出常借用已允许的云存储或加密通道，使「有没有恶意软件家族名」变得次要。检测要把身份异常、非常规数据访问量、以及罕见的对内管理流量放在同一时间线上。分段与最小权限缩小可收集范围；日志保留决定事后能否还原路径。',
    internalsAnatomy: {
      caption: '信任图上的收集与渗出',
      language: 'text',
      snippet: `reach = initial_foothold × privilege × east_west_paths\nexfil_ok_if = channel already allowed AND volume looks like business\n# Detection joins identity, data-access volume, and rare admin protocols`,
      notes: '讨论可达范围与已允许通道，不提供渗出手法。',
    },
    stages: [
      { name: '选择目标并立足', detail: '针对特定组织的入口与初始权限。', defenderSees: '定向钓鱼或暴露面异常。' },
      { name: '扩大可达范围', detail: '沿管理协议与服务账户移动。', defenderSees: '非常规时段的对内管理登录。' },
      { name: '收集目标数据', detail: '访问与岗位无关的资料库。', defenderSees: '数据访问量与对象偏离基线。' },
      { name: '经允许通道离开', detail: '外传混在正常云或加密流量中。', defenderSees: '罕见目的地或体积突变。' },
    ],
    examples: [
      { name: '长期潜伏的公开 APT 报告', year: '多年', summary: '行业报告反复描述驻留数月、以情报为目的；教训是日志保留与身份监控。' },
      { name: '供应链作为进入叙事', year: '2020', summary: '受信任更新让边界假设失效，检测需覆盖更新后的行为。' },
      { name: '云邮箱收集', year: '多年', summary: '邮箱规则与异常委托是常见可见信号。' },
    ],
    architecture: {
      caption: '情报目标走身份与数据信任图',
      nodes: [
        { id: 'att', label: '长期行动方', role: 'attacker' },
        { id: 'ep', label: '立足点', role: 'victim' },
        { id: 'id', label: '目录 / 服务账户', role: 'infra' },
        { id: 'data', label: '战略数据', role: 'asset' },
        { id: 'tb', label: '分段与最小权限', role: 'boundary' },
        { id: 'soc', label: '身份+数据检测', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'ep', label: '立足' },
        { from: 'ep', to: 'id', label: '扩大权限' },
        { from: 'id', to: 'tb', label: '试图越过' },
        { from: 'tb', to: 'data', label: '收集' },
        { from: 'soc', to: 'id', label: '监视异常权限使用' },
      ],
    },
    telemetry: [
      { source: '身份', indicator: '服务账户在非常规主机登录', why: '横向移动的常见形态。' },
      { source: '文件/邮箱审计', indicator: '访问对象与岗位基线偏离', why: '收集阶段的数据信号。' },
      { source: '网络', indicator: '罕见管理协议东西向流量', why: '平坦网络上的移动。' },
      { source: '代理/云', indicator: '外传体积或目的地突变', why: '渗出可能走已允许通道。' },
    ],
    detectArch: {
      caption: '缓解：最小权限、分段、日志外送与长期保留、数据分类',
      nodes: [
        { id: 'least', label: '最小权限', role: 'defender' },
        { id: 'seg', label: '东西向分段', role: 'defender' },
        { id: 'log', label: '外送与长期保留', role: 'defender' },
        { id: 'cls', label: '数据分类与访问审计', role: 'defender' },
        { id: 'tb', label: '数据边界', role: 'boundary' },
      ],
      edges: [
        { from: 'least', to: 'tb', label: '缩小可收集范围' },
        { from: 'seg', to: 'tb', label: '限制移动路径' },
        { from: 'log', to: 'tb', label: '事后可还原' },
        { from: 'cls', to: 'tb', label: '让异常访问可见' },
      ],
    },
    controlFailures:
      '日志只留数天，驻留超过保留期后无法还原；服务账户可登录所有工作站；敏感库与普通文件共享同一权限；只寻找已知恶意软件家族名。',
    codeAnatomy: {
      caption: '联合时间线（示意）',
      language: 'log',
      snippet: `idp svc_account host=unusual time=off_hours\nfile share=strategy objects=rare_for_role volume=high\nproxy dest=rare bytes=spike\n# Same window, three planes`,
      notes: '把身份、数据与外传放在同一窗口阅读。',
    },
    impactDeep:
      '战略信息、知识产权或谈判材料被长期窃取，组织往往在很晚才发现。影响是机密性与竞争优势，而不一定是立即停机。日志保留不足会让调查无法回答「谁在何时看过什么」。',
    defendDeep:
      '最小权限与分段限制可达范围；身份与数据访问审计发现异常收集；日志外送并保留足够久；对高价值库单独监视。事件响应预置「假设已驻留」的狩猎问题，而不是只等勒索信。',
    objectives: ['把间谍读成信任图上的可达范围', '说明日志保留为何是控制', '指出已允许通道上的外传检测'],
  },

  'insider-threats': {
    origin:
      '内部威胁来自已拥有合法权限的人：恶意滥用、被胁迫、或无意失误。难点是动作本身往往「被授权」，因此边界不是「有没有登录」，而是「这次使用是否符合职责与基线」。本科要把人事流程、权限模型与数据防泄漏放在同一张图上。',
    internals:
      '授权系统回答「这个主体此刻能否执行该操作」，通常不回答「这个操作是否仍符合其岗位」。内部风险因此落在使用模式：离职窗口的批量下载、非工作时间的特权查询、把数据放到个人存储。职责分离让单人无法独自完成高风险动作。用户行为分析需要谨慎：基线偏离是调查线索，不是自动定罪。失败点是把入职时授予的权限当成永久且无需再认证的信任，以及离职时权限回收慢于账户停用。',
    internalsAnatomy: {
      caption: '授权允许 ≠ 职责合理',
      language: 'pseudo',
      snippet: `allowed = authz(subject, action, object)\nreasonable = allowed AND role_baseline(subject, object) AND time_window_ok\n# Alert on allowed-but-unusual; investigate with HR process, not auto-punish`,
      notes: '区分授权与合理性，强调调查流程。',
    },
    stages: [
      { name: '合法权限在手', detail: '主体能正常访问岗位资源。', defenderSees: '权限评审中的过度授权。' },
      { name: '使用偏离职责', detail: '对象、时间或体积异常。', defenderSees: '批量下载、罕见库查询。' },
      { name: '数据离开受控位置', detail: '个人邮箱、移动介质或个人云。', defenderSees: 'DLP 告警、USB 写入、外发附件。' },
      { name: '人事与技术协同', detail: '需合规调查，避免误伤。', defenderSees: '离职未回收权限、共享账户无法归因。' },
    ],
    examples: [
      { name: '离职前批量下载案例', year: '多年', summary: '公开诉讼与报道反复出现离职窗口的资料带走；教训是回收时效与下载基线。' },
      { name: '共享管理员账户', year: '多年', summary: '无法归因使内部滥用与外部盗用难以区分。' },
      { name: '无意误发与错误共享', year: '多年', summary: '内部威胁包含失误：过度分享链接同样造成泄露。' },
    ],
    architecture: {
      caption: '已授权主体上的使用边界',
      nodes: [
        { id: 'ins', label: '内部主体', role: 'victim' },
        { id: 'authz', label: '授权系统', role: 'infra' },
        { id: 'tb', label: '职责/基线边界', role: 'boundary' },
        { id: 'data', label: '业务数据', role: 'asset' },
        { id: 'dlp', label: 'DLP / 行为分析', role: 'defender' },
        { id: 'hr', label: '人事与回收', role: 'defender' },
      ],
      edges: [
        { from: 'ins', to: 'authz', label: '合法登录' },
        { from: 'authz', to: 'tb', label: '是否仍合理' },
        { from: 'tb', to: 'data', label: '访问' },
        { from: 'dlp', to: 'tb', label: '发现离开受控位置' },
        { from: 'hr', to: 'authz', label: '及时回收' },
      ],
    },
    telemetry: [
      { source: '数据访问审计', indicator: '下载量相对岗位基线突增', why: '授权允许但职责异常。' },
      { source: 'DLP', indicator: '敏感对象进入个人通道', why: '数据离开受控位置。' },
      { source: 'IAM', indicator: '离职后权限仍有效', why: '回收滞后。' },
      { source: '特权会话', indicator: '共享账户无法对应到人', why: '归因失败。' },
    ],
    detectArch: {
      caption: '缓解：最小权限、职责分离、离职回收、DLP、可归因身份',
      nodes: [
        { id: 'least', label: '最小权限与定期评审', role: 'defender' },
        { id: 'sod', label: '职责分离', role: 'defender' },
        { id: 'off', label: '离职即时回收', role: 'defender' },
        { id: 'dlp', label: 'DLP 与下载基线', role: 'defender' },
        { id: 'tb', label: '使用边界', role: 'boundary' },
      ],
      edges: [
        { from: 'least', to: 'tb', label: '缩小可滥用范围' },
        { from: 'sod', to: 'tb', label: '单人无法完成高风险' },
        { from: 'off', to: 'tb', label: '关闭离职窗口' },
        { from: 'dlp', to: 'tb', label: '发现离开' },
      ],
    },
    controlFailures:
      '权限只增不审；共享管理员账户；离职当天仍能访问邮箱；DLP 只看邮件不看云同步；行为分析直接触发惩罚而没有调查流程。',
    codeAnatomy: {
      caption: '访问基线（示意）',
      language: 'log',
      snippet: `user=u9 role=analyst objects_accessed=rare_for_role bytes=baseline*N hour=off\ndlp channel=personal_cloud verdict=review\niam offboard_lag_hours=high`,
      notes: '线索进入调查队列，并核对离职回收时效。',
    },
    impactDeep:
      '内部滥用或失误可造成与外部入侵同等的数据泄露，且更难用「外部恶意软件」叙事解释。无法归因时，调查成本与法律风险上升。过度监控若缺少治理，也会伤害信任与合规。',
    defendDeep:
      '最小权限与定期评审；职责分离；个人可归因账户；离职即时回收；DLP 覆盖邮件、终端与云同步。行为信号进入有人事与法务参与的调查流程，并区分恶意、胁迫与失误。',
    objectives: ['区分授权允许与职责合理', '说明离职回收窗口', '指出共享账户的归因失败'],
  },

  'data-breach': {
    origin:
      '数据泄露是敏感数据越出预定边界的结果，而不是单一技术手法。它可以由注入、失窃会话、内部滥用或配置错误通向同一结局。本科把泄露读成「数据分类、访问路径、存储保护与披露义务」四件事，并区分暴露、访问与确认外传。',
    internals:
      '数据在存储时有加密与密钥边界，在传输时有通道边界，在使用时有授权与审计边界。配置错误的对象存储、过宽的查询接口、备份拷到不受控位置，都会让「未授权读取」变得像普通访问。检测要回答三个不同问题：数据是否对不该看的人可见；是否已被读取；是否已离开组织。披露与通知时限是法律与信任问题，技术团队需预置「我们能证明什么」。失败点是把「数据库在内网」当成充分保护，以及没有数据分类就无法判断事件等级。',
    internalsAnatomy: {
      caption: '暴露 / 访问 / 外传三分',
      language: 'text',
      snippet: `exposed = reachable_without_intended_authz\naccessed = audit shows read by unexpected subject\nexfiltrated = copy left controlled storage\n# Incident severity and notification depend on which state is proven`,
      notes: '用状态区分事件等级，不讨论如何读取数据。',
    },
    stages: [
      { name: '边界失效', detail: '配置、漏洞、身份或内部路径打开。', defenderSees: '公开暴露扫描、异常授权。' },
      { name: '数据被读取', detail: '未授权主体接触记录。', defenderSees: '查询审计中的异常主体或体积。' },
      { name: '拷贝离开', detail: '数据进入不受控存储或通道。', defenderSees: '外传体积、未知目的地。' },
      { name: '发现与披露', detail: '组织确认范围并履行通知。', defenderSees: '日志缺口导致无法证明范围。' },
    ],
    examples: [
      { name: 'Equifax', year: '2017', summary: '已知缺陷未及时修补导致大规模个人数据泄露，凸显补丁与暴露面。' },
      { name: '公开云存储配置错误', year: '多年', summary: '对象存储未限制公开读取，数据在「无人入侵」时已暴露。' },
      { name: '医疗机构泄露通报', year: '多年', summary: '说明分类、通知义务与业务连续性同时受考。' },
    ],
    architecture: {
      caption: '数据在存储、传输、使用三处都有边界',
      nodes: [
        { id: 'data', label: '敏感数据', role: 'asset' },
        { id: 'store', label: '存储/备份', role: 'infra' },
        { id: 'app', label: '应用查询面', role: 'infra' },
        { id: 'tb', label: '分类与授权边界', role: 'boundary' },
        { id: 'att', label: '未授权读取方', role: 'attacker' },
        { id: 'gov', label: '审计与披露', role: 'defender' },
      ],
      edges: [
        { from: 'store', to: 'tb', label: '加密与访问控制' },
        { from: 'app', to: 'tb', label: '查询授权' },
        { from: 'att', to: 'tb', label: '试图越过' },
        { from: 'tb', to: 'data', label: '保护对象' },
        { from: 'gov', to: 'tb', label: '证明谁读过' },
      ],
    },
    telemetry: [
      { source: '暴露面扫描', indicator: '敏感存储对公网可读', why: '暴露本身已是事件。' },
      { source: '数据库/对象审计', indicator: '异常主体或体积的读取', why: '区分暴露与已访问。' },
      { source: 'DLP/代理', indicator: '敏感类型外传', why: '确认是否离开组织。' },
      { source: '密钥与加密', indicator: '静态数据未加密或密钥与数据同处', why: '失窃介质上的保护失效。' },
    ],
    detectArch: {
      caption: '缓解：分类、最小暴露、加密、审计、披露预案',
      nodes: [
        { id: 'cls', label: '数据分类', role: 'defender' },
        { id: 'exp', label: '关闭公开暴露', role: 'defender' },
        { id: 'enc', label: '静态与传输加密', role: 'defender' },
        { id: 'aud', label: '读取审计', role: 'defender' },
        { id: 'tb', label: '数据边界', role: 'boundary' },
      ],
      edges: [
        { from: 'cls', to: 'tb', label: '知道保护什么' },
        { from: 'exp', to: 'tb', label: '减少可见面' },
        { from: 'enc', to: 'tb', label: '失窃后仍难读' },
        { from: 'aud', to: 'tb', label: '证明范围' },
      ],
    },
    controlFailures:
      '没有分类，所有库按同一等级处理；审计未开启，无法回答是否被读；备份放在与生产相同的权限域；发现暴露后先删证据再调查。',
    codeAnatomy: {
      caption: '事件状态记录（示意）',
      language: 'log',
      snippet: `store=customer-export public_read=true\naudit enabled=false  # cannot prove accessed vs only exposed\nclassification=pii\n# Preserve logs, close exposure, then assess notification`,
      notes: '先固定证据与关闭暴露，再判断披露范围。',
    },
    impactDeep:
      '个人数据、商业秘密或受监管记录越界，带来法律通知、客户信任与业务中断。若无法证明访问范围，组织往往只能按最坏情况披露。备份与日志若一并暴露，恢复与调查同时受损。',
    defendDeep:
      '先做数据分类；关闭不必要的公开暴露；静态与传输加密且密钥分离；开启读取审计并保留；预置披露与客户沟通预案。把「暴露、已读、已外传」分开写进事件单。',
    objectives: ['区分暴露、访问与外传', '说明分类如何决定事件等级', '指出审计缺失时无法证明范围'],
  },

  'watering-hole': {
    origin:
      '水坑攻击不直接给目标发诱饵，而是污染目标群体经常访问的站点，等待他们自己到来。它利用的是「常去的地方默认可信」。本科把它读成：浏览器与站点的信任，被第三方脚本、被攻破的 CMS 或供应链内容改写。',
    internals:
      '浏览器加载页面时，会一并拉取脚本、框架与广告等子资源。站点运营者对主站有控制，但对部分子资源只有「嵌入」关系。若目标群体的访问习惯可被观察，污染他们共同的信息源，就等于在必经之路上放置不可信内容。失败点是终端把「熟悉的站点」当成内容完整性的证明，以及组织未限制浏览器可执行的来源。检测要看代理日志中目标群体访问后的异常子资源、终端上的浏览器利用迹象，以及站点完整性监控。',
    internalsAnatomy: {
      caption: '页面信任 vs 子资源完整性',
      language: 'text',
      snippet: `page.trust_user_feels = familiar_site\nbrowser.loads = html ∪ scripts ∪ third_party\nintegrity_ok = each_script origin allowed AND hash/signature policy\n# Familiar hostname does not prove every subresource`,
      notes: '讨论子资源与完整性，不提供站点入侵方法。',
    },
    stages: [
      { name: '识别共同访问习惯', detail: '目标群体反复访问某些站点。', defenderSees: '威胁情报中的行业站点预警。' },
      { name: '站点或子资源被改写', detail: '常去之处不再只返回预期内容。', defenderSees: '站点完整性哈希变化、异常第三方脚本。' },
      { name: '目标访问并加载', detail: '用户按日常习惯打开页面。', defenderSees: '代理日志中群体集中访问后终端告警。' },
      { name: '终端后续动作', detail: '会话、下载或后续控制。', defenderSees: '浏览器异常子进程、新持久化。' },
    ],
    examples: [
      { name: '行业站点水坑公开报告', year: '多年', summary: '针对特定行业门户的污染反复出现；教训是熟悉站点仍需脚本策略。' },
      { name: '第三方脚本供应链', year: '多年', summary: '主站完好但被嵌入脚本被改，说明完整性边界在子资源。' },
      { name: '浏览器漏洞窗口', year: '多年', summary: '未打补丁的浏览器在访问被污染页时风险更高。' },
    ],
    architecture: {
      caption: '常去站点上的子资源信任',
      nodes: [
        { id: 'grp', label: '目标群体', role: 'victim' },
        { id: 'site', label: '常访站点', role: 'infra' },
        { id: 'sub', label: '子资源/第三方', role: 'infra' },
        { id: 'att', label: '污染方', role: 'attacker' },
        { id: 'tb', label: '浏览器执行边界', role: 'boundary' },
        { id: 'pol', label: '脚本策略/补丁', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'site', label: '改写内容或嵌入' },
        { from: 'att', to: 'sub', label: '污染子资源' },
        { from: 'grp', to: 'site', label: '日常访问' },
        { from: 'site', to: 'tb', label: '加载子资源' },
        { from: 'pol', to: 'tb', label: '限制执行来源' },
      ],
    },
    telemetry: [
      { source: '代理', indicator: '群体访问后出现新的第三方脚本主机', why: '子资源集合突变。' },
      { source: '站点监控', indicator: '页面或脚本哈希偏离', why: '常访站点完整性失败。' },
      { source: '终端', indicator: '浏览器异常子进程', why: '执行边界被越过。' },
      { source: '补丁', indicator: '浏览器版本落后', why: '窗口期风险更高。' },
    ],
    detectArch: {
      caption: '缓解：浏览器隔离与补丁、脚本策略、站点完整性、代理可见性',
      nodes: [
        { id: 'pat', label: '浏览器补丁', role: 'defender' },
        { id: 'csp', label: '脚本/扩展策略', role: 'defender' },
        { id: 'fim', label: '关键站点监控', role: 'defender' },
        { id: 'prx', label: '代理解析子资源', role: 'defender' },
        { id: 'tb', label: '执行边界', role: 'boundary' },
      ],
      edges: [
        { from: 'pat', to: 'tb', label: '缩小缺陷窗口' },
        { from: 'csp', to: 'tb', label: '限制可执行来源' },
        { from: 'fim', to: 'tb', label: '发现常访站点被改' },
        { from: 'prx', to: 'tb', label: '看见子资源突变' },
      ],
    },
    controlFailures:
      '认为「我们自己的站点没事」就忽略员工常去的行业站；浏览器长期不更新；允许任意扩展；代理不记录最终子资源主机。',
    codeAnatomy: {
      caption: '代理与完整性对照（示意）',
      language: 'log',
      snippet: `user_group=research site=industry-portal.example\nnew_third_party_host=unexpected.js.example\nbrowser_child_process=unexpected\n# Familiar site + new subresource + odd child process`,
      notes: '把群体习惯、子资源与终端信号放在一起。',
    },
    impactDeep:
      '特定行业或团队在不知情下成为目标，初始访问看起来像日常浏览。后续可导致会话失窃、终端失陷或情报收集。因为入口是「常去的站点」，用户警惕性低于陌生邮件。',
    defendDeep:
      '保持浏览器与插件更新；限制扩展与脚本来源；对高风险浏览使用隔离；代理记录最终子资源；关注行业站点完整性通告。不要把熟悉主机名当成内容可信的充分条件。',
    objectives: ['说明熟悉站点不等于子资源可信', '指出浏览器补丁与脚本策略', '用群体访问习惯解释检测难点'],
  },

  'supply-chain': {
    origin:
      '供应链攻击攻破你所信任的软件、更新、库或服务商，再借这条信任通道进入客户。客户按正规流程安装「已签名」的东西，边界在上游就已经失守。本科要讲清：签名证明来源与完整性未被篡改到发布点，并不证明发布点内部的构建过程可信。',
    internals:
      '软件交付链包括源码、构建系统、签名密钥、更新通道与依赖仓库。客户侧的信任锚通常是「厂商签名 + 官方通道」。若构建或签名环境被改写，客户看到的仍是合法签名。SBOM 让组织知道自己运行哪些组件，从而在上游通告时能回答「我们是否受影响」。失败点是把供应商审计问卷当成持续验证，以及更新后不观察新版本的行为。检测看：更新后的异常网络与进程、构建产物哈希与供应商公告不一致、以及依赖解析到非预期仓库。',
    internalsAnatomy: {
      caption: '签名信任 vs 构建信任',
      language: 'text',
      snippet: `customer_accepts = signature_valid AND channel_official\n# signature_valid proves bits match what the signing key released\n# it does not prove the build system was uncompromised\ninventory = sbom_components ∩ running_assets`,
      notes: '区分签名验证与构建完整性，不提供篡改更新的方法。',
    },
    stages: [
      { name: '上游被改写', detail: '构建、签名、依赖或服务商控制面失守。', defenderSees: '供应商通告、异常构建访问。' },
      { name: '客户按正规流程接受', detail: '签名与通道看起来合法。', defenderSees: '大规模同时更新到同一版本。' },
      { name: '更新后行为偏离', detail: '新版本做出基线外动作。', defenderSees: '更新后罕见外连或新服务。' },
      { name: '客户侧响应', detail: '需停用版本、轮换信任、通知下游。', defenderSees: '资产清单能否快速列出受影响主机。' },
    ],
    examples: [
      { name: 'SolarWinds', year: '2020', summary: '受信任网络管理软件的更新成为进入叙事，推动构建安全与行为检测。' },
      { name: '开源依赖投毒公开事件', year: '多年', summary: '仓库账户或包名混淆使构建拉到非预期组件。' },
      { name: 'NotPetya 更新通道讨论', year: '2017', summary: '地区性软件更新被用于破坏性扩散，说明更新通道是高价值路径。' },
    ],
    architecture: {
      caption: '客户信任锚在上游发布点',
      nodes: [
        { id: 'up', label: '供应商构建/签名', role: 'infra' },
        { id: 'att', label: '改写上游者', role: 'attacker' },
        { id: 'upd', label: '更新通道', role: 'infra' },
        { id: 'tb', label: '客户信任锚', role: 'boundary' },
        { id: 'cli', label: '客户系统', role: 'victim' },
        { id: 'inv', label: 'SBOM / 行为基线', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'up', label: '改写发布物' },
        { from: 'up', to: 'upd', label: '签名发布' },
        { from: 'upd', to: 'tb', label: '客户验证签名' },
        { from: 'tb', to: 'cli', label: '安装更新' },
        { from: 'inv', to: 'cli', label: '清点组件并观察行为' },
      ],
    },
    telemetry: [
      { source: '资产/SBOM', indicator: '运行组件与版本清单缺失', why: '通告来了无法回答是否受影响。' },
      { source: '更新系统', indicator: '同一窗口大量主机升到同一版本', why: '供应链事件的扩散形状。' },
      { source: 'EDR/网络', indicator: '更新后出现基线外进程或外连', why: '签名合法但行为异常。' },
      { source: '依赖解析', indicator: '包来自非预期仓库或哈希不符', why: '构建输入被替换。' },
    ],
    detectArch: {
      caption: '缓解：供应商评估、SBOM、签名+行为、更新窗口监控',
      nodes: [
        { id: 'vr', label: '供应商与构建评估', role: 'defender' },
        { id: 'sbom', label: 'SBOM 与资产绑定', role: 'defender' },
        { id: 'sig', label: '签名验证', role: 'defender' },
        { id: 'beh', label: '更新后行为基线', role: 'defender' },
        { id: 'tb', label: '信任锚', role: 'boundary' },
      ],
      edges: [
        { from: 'vr', to: 'tb', label: '降低上游失守概率' },
        { from: 'sbom', to: 'tb', label: '知道自己运行什么' },
        { from: 'sig', to: 'tb', label: '拒绝未签名物' },
        { from: 'beh', to: 'tb', label: '发现合法签名后的异常' },
      ],
    },
    controlFailures:
      '只验证签名、不观察更新后行为；没有 SBOM，通告来了靠人工翻服务器；依赖可从任意镜像拉取；紧急更新通道绕过全部检测。',
    codeAnatomy: {
      caption: '更新后对照（示意）',
      language: 'log',
      snippet: `product=vendor-agent version=new signature=valid\nsbom_hit=true hosts_updated=many\npost_update outbound=rare dest=unexpected\n# Valid signature does not close the incident`,
      notes: '签名通过后仍要看行为与清单。',
    },
    impactDeep:
      '一次上游失守可同时影响大量客户，且客户很难单独完成供应商内部取证。影响面由「谁安装了该版本」决定，因此资产与组件清单直接决定响应速度。签名信任被滥用时，边界防火墙几乎帮不上忙。',
    defendDeep:
      '维护与资产绑定的 SBOM；验证签名并限制官方通道；对关键更新做分批与行为观察；评估供应商构建与签名保护；上游通告时能在小时级列出受影响主机并准备回滚。',
    objectives: ['区分签名有效与构建可信', '说明 SBOM 如何加速响应', '指出更新后行为检测的必要性'],
  },
}
