import type { AttackDepth } from '../lesson-depth-types.ts'

export const networkDepth: Record<string, AttackDepth> = {
  dos: {
    origin:
      '拒绝服务（DoS）攻击把「可用性」当作直接目标：让合法用户无法使用服务。早期互联网已出现洪水与资源耗尽手法；教学上应把它理解为容量与资源调度问题——CPU、内存、带宽、连接表、磁盘 I/O 任一被打满，都可能表现为「站点挂了」。DoS 可以来自单一来源的高强度请求，也可以是畸形报文触发的高代价处理路径；与 DDoS 的关键差别是来源规模与封锁难度，而非「是否讨厌」。',
    stages: [
      { name: '选定资源瓶颈', detail: '攻击叙事瞄准有限资源：入口带宽、应用线程池、数据库连接、TLS 握手成本等。' },
      { name: '施加过量或高代价负载', detail: '通过大量合法形态请求或刻意昂贵的操作，使服务在饱和点附近运行（概念级，不涉及具体工具）。' },
      { name: '合法流量被挤出', detail: '队列堆积、超时上升、健康检查失败，用户侧表现为缓慢或不可达。' },
      { name: '运营响应', detail: '扩容、限流、清洗、临时下线非关键功能；同时区分故障与人为饱和。' },
      { name: '恢复与复盘', detail: '评估容量模型、依赖单点与告警是否过晚；DoS 常被用作掩护其他入侵的烟雾。' },
    ],
    examples: [
      { name: '早期邮件 / Web 洪水事件', year: '1990s–2000s', summary: '公开报道中多次出现站点被单一高流量打满的案例，推动反向代理、缓存与连接限制成为标配。' },
      { name: '应用层慢速耗尽类事件（概念）', year: '多年', summary: '少量连接长时间占住服务器工作线程即可造成拒绝服务，说明「带宽未满」不等于可用——促使超时与并发配额设计进入教材。' },
      { name: '游戏与票务高峰误判', year: '多年', summary: '真实高峰与恶意饱和外观相似，教学价值在于容量规划、排队与公平调度，而非事后互相指责。' },
    ],
    architecture: {
      caption: 'DoS 争夺的是共享容量；信任边界在「谁可消耗多少」',
      nodes: [
        { id: 'att', label: '饱和来源', role: 'attacker' },
        { id: 'edge', label: '边缘 / 负载均衡', role: 'infra' },
        { id: 'app', label: '应用与依赖', role: 'asset' },
        { id: 'user', label: '合法用户', role: 'victim' },
        { id: 'tb', label: '容量配额边界', role: 'boundary' },
        { id: 'ops', label: 'SRE / 防护', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'edge', label: '过量请求' },
        { from: 'user', to: 'edge', label: '合法请求' },
        { from: 'edge', to: 'tb', label: '进入配额' },
        { from: 'tb', to: 'app', label: '工作负载' },
        { from: 'ops', to: 'tb', label: '限流 / 扩容' },
        { from: 'ops', to: 'edge', label: '清洗规则' },
      ],
    },
    codeAnatomy: {
      caption: '容量信号日志字段（示意）',
      language: 'log',
      snippet: `ts=... svc=checkout p99_latency_ms=2400 err_rate=0.18 active_conns=9800/10000\nts=... svc=checkout upstream_queue_depth=high health=fail\n# Saturation narrative: latency↑ + errors↑ + conn table near max`,
      notes: '教学阅读：同时看延迟、错误率与连接表，而不是只看「是否 200」。具体阈值因系统而异。',
    },
    impactDeep:
      '直接损失是停业与声誉；间接损失是应急窗口被占用，掩护账户接管或其他入侵。对依赖实时交易的行业，短时不可用即可造成合规与合同违约压力。',
    defendDeep:
      '事先约定供应商清洗与扩容路径；入口限流与公平排队；隔离关键与非关键依赖；演练「饱和」与「入侵」并行的响应剧本。把容量当成安全控制，而不仅是性能话题。',
    objectives: [
      '区分资源饱和与应用逻辑故障',
      '说明限流 / 配额如何保护共享容量',
      '意识到 DoS 可作为掩护烟雾',
    ],
  },

  ddos: {
    origin:
      '分布式拒绝服务（DDoS）用许多来源同时消耗目标资源，使「按 IP 封锁」失效或成本上升。僵尸网络、被反射的开放服务、云上被盗资源都可成为发射面。2016 年 Dyn 事件与针对大型平台的反射放大等公开案例，把 DDoS 推进到基础设施讨论。教学重点是「分布性改变防御几何」，而不是某个工具名称。',
    stages: [
      { name: '组织发射面', detail: '运营者聚集大量可发流量的节点或反射器（概念：规模与多样性）。' },
      { name: '选择矢量', detail: '网络层洪泛、协议状态耗尽或应用层高代价请求——可单独或组合出现。' },
      { name: '同步施压', detail: '多源同时打向同一目标或上游链路，使本地设备先饱和。' },
      { name: '对抗与迁移', detail: '攻击者变换源或目标；防御方将流量牵引到清洗中心。' },
      { name: '业务影响管理', detail: '降级非关键功能、启用只读模式、对外沟通；同时检查是否夹杂其他入侵。' },
    ],
    examples: [
      { name: 'Dyn DNS', year: '2016', summary: 'Mirai 僵尸网络参与的大规模洪水影响多家依赖该 DNS 的站点，展示基础设施共享依赖的系统性风险。' },
      { name: 'Memcached 反射放大讨论', year: '2018', summary: '开放 Memcached 被滥用于放大流量的公开事件，推动关闭危险的默认暴露，说明「别人的错误配置」可变成你的洪水。' },
      { name: '勒索型 DDoS（RDDoS）', year: '2020s', summary: '以洪水威胁勒索的公开活动周期性出现，强调事前防护合约与沟通策略。' },
    ],
    architecture: {
      caption: 'DDoS：多源 → 边缘清洗 → 源站；信任边界在上游牵引',
      nodes: [
        { id: 'bots', label: '分布式来源', role: 'attacker' },
        { id: 'isp', label: '运营商 / CDN', role: 'infra' },
        { id: 'scrub', label: '清洗中心', role: 'defender' },
        { id: 'origin', label: '源站服务', role: 'asset' },
        { id: 'users', label: '合法用户', role: 'victim' },
        { id: 'tb', label: '牵引 / Anycast 边界', role: 'boundary' },
      ],
      edges: [
        { from: 'bots', to: 'isp', label: '多源洪水' },
        { from: 'users', to: 'isp', label: '合法访问' },
        { from: 'isp', to: 'tb', label: '路由到清洗' },
        { from: 'tb', to: 'scrub', label: '区分与丢弃' },
        { from: 'scrub', to: 'origin', label: '清洁流量' },
      ],
    },
    codeAnatomy: {
      caption: '流量突发示意（非真实地址）',
      language: 'log',
      snippet: `edge=anycast-pop-A cps=1200 geo=expected\nedge=anycast-pop-A cps=98000 geo=many_asn_burst class=amplification_like\n# Signal: sudden multi-ASN surge vs baseline — hand off to scrubbing`,
      notes: '看「多 ASN 同步突发」与基线对比；不要把示例数字当成阈值配方。',
    },
    impactDeep:
      '比单源 DoS 更难临时封锁；上游链路费用与连带站点受损。对 DNS、CDN、支付网关等共享依赖，一次事件可产生扇出影响。勒索叙事还会压缩决策时间，使组织在压力下做出难以撤销的选择。',
    defendDeep:
      '把 DDoS 防护当作订阅能力而非事后采购；启用 Anycast/CDN；与 ISP 预演牵引；源站隐藏真实 IP；应用层也做认证与速率控制。',
    objectives: [
      '解释分布性如何改变封锁策略',
      '对照 Dyn / 反射事件理解共享依赖',
      '把清洗牵引纳入事前演练',
    ],
  },

  aitm: {
    origin:
      '中间人 / 对手在中间（Adversary-in-the-Middle）指攻击者处于通信路径上，能观察或篡改双向流量。经典课堂例子包括未加密 Wi‑Fi 上的窃听、伪造热点，以及历史上对明文协议的降级讨论。现代 TLS 普及后，重点转向证书信任、终端安全与钓鱼式「反向代理登录页」等仍落在路径或信任链上的变体——教学讲信任锚，不讲绕过手法。',
    stages: [
      { name: '占据路径或信任位', detail: '例如控制本地网关、诱骗设备连上伪热点，或让用户把凭证交给仿冒前端（概念类别）。' },
      { name: '终结或旁路加密期望', detail: '若流量明文或用户忽略证书告警，观察者可读；若用户把密码打进假页面，则无需破坏 TLS。' },
      { name: '观察或改写', detail: '窃取会话、插入恶意内容或篡改交易字段。' },
      { name: '向两端保持「看起来正常」', detail: '双方仍以为在与对方通信，延迟或告警是少数可见线索。' },
      { name: '转化为账户或数据损失', detail: '凭证与会话进入下游滥用。' },
    ],
    examples: [
      { name: '公共 Wi‑Fi 窃听与伪热点', year: '多年', summary: '安全意识培训的经典场景：开放网络上的明文与仿冒 SSID 说明链路信任不能默认。' },
      { name: 'SSL 剥离概念史（高层）', year: '2010s', summary: '公开研究展示过把 HTTPS 期望降到 HTTP 的路径攻击讨论，推动 HSTS 等浏览器侧加固成为标准课程内容。' },
      { name: '反向代理型钓鱼（AiTM 钓鱼）', year: '2020s', summary: '公开事件响应描述攻击者把实时站点镜像给受害者以窃取会话，说明「有锁图标」不等于终点可信。' },
    ],
    architecture: {
      caption: 'AiTM：通信路径上的额外主体打破端到端期望',
      nodes: [
        { id: 'client', label: '客户端', role: 'victim' },
        { id: 'mid', label: '路径上的对手', role: 'attacker' },
        { id: 'srv', label: '真实服务', role: 'asset' },
        { id: 'pki', label: '证书 / 信任锚', role: 'defender' },
        { id: 'tb', label: '传输信任边界', role: 'boundary' },
        { id: 'net', label: '接入网络', role: 'infra' },
      ],
      edges: [
        { from: 'client', to: 'net', label: '接入' },
        { from: 'net', to: 'mid', label: '被插入' },
        { from: 'mid', to: 'srv', label: '转发或仿冒' },
        { from: 'client', to: 'tb', label: '期望端到端' },
        { from: 'pki', to: 'tb', label: '证书验证' },
      ],
    },
    codeAnatomy: {
      caption: 'TLS 告警应被视为安全事件信号',
      language: 'text',
      snippet: `browser_warning: certificate_name_mismatch | untrusted_issuer | downgrade_suspected\nuser_action_wrong: "click through because urgent"\ndefender_action: stop + verify domain out-of-band + prefer known network/VPN`,
      notes: '证书告警是信任边界报警灯；培训应禁止「习惯性点继续」。',
    },
    impactDeep:
      '可导致凭证、会话与机密通信泄露，以及交易被篡改。企业在出差与分支弱网上风险更高；若再叠加钓鱼式 AiTM，即使有基础 MFA 也可能被会话窃取影响。',
    defendDeep:
      '默认假设公共网络敌对；使用企业 VPN 或已知热点；强制 HSTS；硬件 MFA / 设备绑定降低会话重放；教用户核对域名而非只看锁图标。',
    objectives: [
      '画出客户端—对手—服务三方关系',
      '区分链路窃听与仿冒前端两类路径问题',
      '把证书告警升级为安全事件而非烦扰',
    ],
  },

  'ip-spoofing': {
    origin:
      'IP 欺骗指伪造数据包的源地址字段，使接收方或沿途设备误判来源。它常服务于反射放大、掩盖真实发射点，或在弱过滤网络中骗过「只信源 IP」的访问控制。BCP38 等入站过滤最佳实践正是对此类滥用的社区回应。本科要点：IP 地址不是强身份；把源地址当认证是设计错误。',
    stages: [
      { name: '选择伪造目标叙事', detail: '掩盖来源、嫁祸第三方，或让响应打向受害者（反射）。' },
      { name: '写出不真实的源字段', detail: '数据包头中的源地址与真实发送者不绑定（概念）。' },
      { name: '利用信任或放大', detail: '若设备仅按源 IP 放行，或开放服务把响应发给被伪造地址，伤害被放大。' },
      { name: '归因困难', detail: '受害者日志显示「别人的地址」，溯源需要上游协作。' },
      { name: '过滤与治理', detail: '运营商与数据中心实施源地址验证，缩小可欺骗空间。' },
    ],
    examples: [
      { name: '反射放大洪水', year: '多年', summary: '公开 DDoS 报告常描述源地址被伪造成受害者，开放服务回打放大流量——推动关闭开放解析与实施过滤。' },
      { name: 'BCP38 / 入站过滤推进', year: '2000s+', summary: '网络运营商社区倡导阻止明显伪造的出站源地址，是基础设施层防御教材案例。' },
      { name: '基于 IP 白名单的误信', year: '多年', summary: '「管理口只允许某 IP」却缺乏加密认证时的教训，强调多层身份。' },
    ],
    architecture: {
      caption: '源地址不可作唯一信任根',
      nodes: [
        { id: 'att', label: '发送者', role: 'attacker' },
        { id: 'pkt', label: '带伪源的包', role: 'infra' },
        { id: 'filter', label: '入站/出站过滤', role: 'defender' },
        { id: 'vic', label: '受害者 / 反射器', role: 'victim' },
        { id: 'tb', label: '地址真实性边界', role: 'boundary' },
        { id: 'svc', label: '仅信源 IP 的服务', role: 'asset' },
      ],
      edges: [
        { from: 'att', to: 'pkt', label: '伪造源字段' },
        { from: 'pkt', to: 'tb', label: '进入网络' },
        { from: 'filter', to: 'tb', label: '验证合法性' },
        { from: 'pkt', to: 'vic', label: '反射响应打向伪源' },
        { from: 'pkt', to: 'svc', label: '若无过滤则误信' },
      ],
    },
    codeAnatomy: {
      caption: '包头字段阅读（结构示意）',
      language: 'text',
      snippet: `IP_HEADER\n  SRC: 203.0.113.50   # claimed return address — not authenticated by IP alone\n  DST: 198.51.100.10\nTRANSPORT...\n# Defender question: did our edge allow this SRC as egress from this customer?`,
      notes: '学会质疑 SRC；用过滤与加密身份代替「信 IP」。',
    },
    impactDeep:
      '使溯源与自动封锁失效，放大 DDoS，并破坏基于 IP 的粗粒度信任。对依赖 ACL 的旧系统尤其危险。教学上应强调：把源地址当认证会把整个访问控制面建立在可伪造字段上，一旦上游过滤缺失，日志与自动响应都会被误导。',
    defendDeep:
      '实施入站/出站源地址过滤；管理面禁用「只靠 IP」；对外服务叠加强认证；与上游建立滥用处理渠道。课堂检查清单：边缘是否丢弃明显非法源、管理面是否强制加密身份、反射器类服务是否仍对公网开放。',
    objectives: [
      '解释为何 IP 不是强身份',
      '连接欺骗与反射放大叙事',
      '列举过滤的防御位置',
    ],
  },

  'arp-spoofing': {
    origin:
      'ARP 欺骗发生在局域网：伪造 ARP 通告，把「某 IP 对应的 MAC」指到攻击者网卡，从而把本该直达网关或主机的帧拐走。它是本地中间人的经典机制，也提醒学生：二层信任假设在共享以太网/Wi‑Fi 上十分脆弱。动态 ARP 检测、端口安全与网络分段是常见对策关键词。',
    stages: [
      { name: '进入同一二层域', detail: '攻击者主机已能在目标局域网发帧（物理接入、访客 Wi‑Fi 等）。' },
      { name: '发布虚假 IP–MAC 映射', detail: '宣称自己拥有网关或受害者 IP（概念）。' },
      { name: '流量被重定向', detail: '交换机按错误映射把帧送到攻击者。' },
      { name: '转发以保持连通', detail: '攻击者可选择转发以降低察觉，同时观察或篡改。' },
      { name: '检测与遏制', detail: '网管看到 MAC 漂移、ARP 异常或网关冲突告警。' },
    ],
    examples: [
      { name: '咖啡厅 / 会议室演示案例', year: '多年', summary: '安全课程反复展示未隔离访客网络上的本地劫持风险，推动企业访客 VLAN。' },
      { name: '内部横向中的链路操控', year: '多年', summary: '事件响应公开材料有时描述攻击者在已进入内网后扩大窃听面，强调分段与监控。' },
      { name: '虚拟化环境中的二层风险', year: '多年', summary: '云与虚拟交换机若配置不当会再现 ARP 类问题，推动安全组与微隔离教学。' },
    ],
    architecture: {
      caption: '局域网 ARP 信任：无认证的 IP↔MAC 绑定',
      nodes: [
        { id: 'vic', label: '受害主机', role: 'victim' },
        { id: 'gw', label: '默认网关', role: 'infra' },
        { id: 'att', label: '伪造通告者', role: 'attacker' },
        { id: 'sw', label: '交换机', role: 'infra' },
        { id: 'tb', label: '二层信任边界', role: 'boundary' },
        { id: 'dai', label: 'DAI / 分段', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'sw', label: '虚假 ARP' },
        { from: 'vic', to: 'tb', label: '查询谁是网关' },
        { from: 'tb', to: 'att', label: '错误映射' },
        { from: 'att', to: 'gw', label: '可选转发' },
        { from: 'dai', to: 'sw', label: '绑定校验' },
      ],
    },
    codeAnatomy: {
      caption: 'ARP 表异常示意',
      language: 'log',
      snippet: `ARP 192.0.2.1  at aa:aa:aa:aa:aa:aa  on eth0   # gateway yesterday\nARP 192.0.2.1  at de:ad:be:ef:00:01  on eth0   # sudden MAC change\n# Ops signal: gateway MAC flapping without change window`,
      notes: '网关 MAC 无变更窗口却漂移，应升为链路层事件。',
    },
    impactDeep:
      '本地会话可被窃听或篡改；也可造成断网式拒绝服务。对「内网即安全」的错误假设打击很大。一旦二层被插入观察者，后续凭证与会话问题会表现为「应用层入侵」，根因却在链路信任模型。',
    defendDeep:
      '访客与员工分段；启用动态 ARP 检测/端口安全；敏感操作走 VPN 或加密覆盖；监控网关 MAC 变化。把「网关 MAC 无变更窗口却漂移」写进值班手册，避免只在应用日志里空转。',
    objectives: [
      '说明 ARP 无认证绑定的脆弱性',
      '把访客 Wi‑Fi 与分段联成防御故事',
      '识别网关 MAC 漂移告警含义',
    ],
  },

  'dns-spoofing': {
    origin:
      'DNS 欺骗 / 缓存投毒让「名字→地址」的映射走向攻击者控制的地址。用户以为访问银行，实际落到仿冒站。2008 年 Kaminsky 缺陷推动了解析器随机化等加固；DNSSEC 试图提供完整性质证，但部署仍不均衡。钓鱼与 DNS 问题常叠加：即使用户细心看主机名，若解析被污染仍可能进错门——因此浏览器证书校验与解析路径安全要一起教。',
    stages: [
      { name: '污染解析路径', detail: '向解析器或客户端塞入错误应答，或控制其使用的解析服务（概念类别）。' },
      { name: '名字解析到恶意地址', detail: '可信域名字符串仍显示，但地址记录错误。' },
      { name: '用户落入仿冒服务', detail: '随后是凭证收获或恶意下载；若证书不匹配，浏览器应告警。' },
      { name: '缓存延续伤害', detail: '被污染的缓存使多名受害者在 TTL 内持续中招。' },
      { name: '恢复信任', detail: '清洗缓存、轮换解析器、检查 DNSSEC 验证与权威配置。' },
    ],
    examples: [
      { name: 'Kaminsky 缓存投毒缺陷', year: '2008', summary: '公开披露推动全球解析器紧急加固，成为协议设计与交易 ID 熵的经典课例。' },
      { name: '路由器 DNS 篡改恶意软件', year: '2010s', summary: '家用路由器被改 DNS 后全家设备解析被劫持，说明 CPE 安全属于家庭网络课内容。' },
      { name: '解析路径上的中间劫持争议', year: '多年', summary: '公共网络或恶意软件指定恶意 DNS 的案例，推动受管解析的讨论。' },
    ],
    architecture: {
      caption: 'DNS 信任链：客户端 → 解析器 → 权威；任一环被污染即偏航',
      nodes: [
        { id: 'user', label: '用户设备', role: 'victim' },
        { id: 'res', label: '递归解析器', role: 'infra' },
        { id: 'auth', label: '权威 DNS', role: 'infra' },
        { id: 'att', label: '投毒 / 劫持者', role: 'attacker' },
        { id: 'site', label: '仿冒站点', role: 'attacker' },
        { id: 'tb', label: '名字→地址完整性', role: 'boundary' },
        { id: 'tls', label: '证书校验', role: 'defender' },
      ],
      edges: [
        { from: 'user', to: 'res', label: '查询' },
        { from: 'att', to: 'res', label: '污染应答' },
        { from: 'res', to: 'tb', label: '返回地址' },
        { from: 'tb', to: 'site', label: '错误导向' },
        { from: 'tls', to: 'user', label: '名称与证书核对' },
        { from: 'auth', to: 'res', label: '本应提供真值' },
      ],
    },
    codeAnatomy: {
      caption: '解析结果审阅（示意）',
      language: 'text',
      snippet: `query: www.example-bank.example\nanswer_A: 203.0.113.66     # unexpected vs history\nTLS_cert_CN: www.example-bank.example\n# If cert fails → stop. Verify out-of-band when unsure.`,
      notes: '对照历史解析、证书与带外核实；DNSSEC 验证失败应当故障而非忽略。',
    },
    impactDeep:
      '大规模凭证钓鱼与恶意软件分发；企业若内网 DNS 被污染，可把软件更新与 SSO 导向陷阱。恢复成本包含多级缓存清洗、路由器配置审计，以及可能已被盗用的会话全面吊销。',
    defendDeep:
      '使用受管/安全解析；监控异常解析；部署 DNSSEC 验证；强制 HTTPS 并认真对待证书错误；保护路由器管理口。把解析完整性与证书校验当作同一条用户旅程上的两道闸，而不是两个孤立话题。',
    objectives: [
      '描述 DNS 欺骗如何让「正确主机名」仍进错站',
      '用 Kaminsky 事件说明协议熵与缓存风险',
      '把证书校验与 DNS 完整性绑在同一防御故事里',
    ],
  },
}
