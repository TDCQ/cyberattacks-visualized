import type { AttackDepth } from '../lesson-depth-types.ts'

export const networkDepth: Record<string, AttackDepth> = {
  dos: {
    origin:
      '拒绝服务把可用性当作直接目标。教学上它是容量与调度问题：带宽、连接表、线程池、TLS 握手与后端依赖任一饱和，都会表现为「站点不可用」。与 DDoS 的差别主要是来源规模与封锁几何，而不是「是否讨厌」。',
    internals:
      '服务端用有限队列接纳请求：套接字、工作线程、数据库连接池。正常状态机是 accept → 处理 → 释放。饱和发生在到达率长期高于服务率，或单请求成本被抬高（慢速占用、昂贵查询）。负载均衡的健康检查若只看端口存活，可能把已失去处理能力的节点继续留在池中。失败点是共享容量缺少公平配额：匿名客户端可以消耗不成比例的资源。区分「真实高峰」与「人为饱和」要同时看到达分布、错误形态与依赖健康，而不是只看 CPU。',
    internalsAnatomy: {
      caption: '容量状态机（示意）',
      language: 'pseudo',
      snippet: `state: idle -> queued -> serving -> released\nif arrival_rate > service_rate: queue_depth↑ latency↑ errors↑\nhealthcheck.tcp_ok != healthcheck.txn_ok\n# Failure: no per-client quota on shared pool`,
      notes: '用排队论语言理解拒绝服务，不涉及具体洪水工具。',
    },
    stages: [
      { name: '资源被选为瓶颈', detail: '带宽、连接表或昂贵处理路径成为限制因素。', defenderSees: '容量仪表接近上限、排队深度上升。' },
      { name: '合法流量被挤出', detail: '超时与错误率上升，健康检查可能失败。', defenderSees: 'p99 延迟、5xx、依赖超时。' },
      { name: '运营响应', detail: '限流、扩容、降级非关键功能。', defenderSees: '变更窗口、清洗启动、业务降级开关。' },
      { name: '复盘', detail: '评估是否被当作其他入侵的烟雾。', defenderSees: '同一时间线的身份或终端告警。' },
    ],
    examples: [
      { name: '早期站点洪水', year: '1990s–2000s', summary: '推动反向代理、缓存与连接限制成为标配。' },
      { name: '慢速占用类事件', year: '多年', summary: '带宽未满仍可因线程被占满而不可用。' },
      { name: '票务高峰误判', year: '多年', summary: '真实高峰与恶意饱和外观相似，考验容量规划。' },
    ],
    architecture: {
      caption: '共享容量与配额边界',
      nodes: [
        { id: 'src', label: '饱和来源', role: 'attacker' },
        { id: 'edge', label: '边缘/负载均衡', role: 'infra' },
        { id: 'pool', label: '工作池/连接表', role: 'asset' },
        { id: 'user', label: '合法用户', role: 'victim' },
        { id: 'tb', label: '配额边界', role: 'boundary' },
        { id: 'ops', label: 'SRE', role: 'defender' },
      ],
      edges: [
        { from: 'src', to: 'edge', label: '过量到达' },
        { from: 'user', to: 'edge', label: '合法请求' },
        { from: 'edge', to: 'tb', label: '进入配额' },
        { from: 'tb', to: 'pool', label: '占用资源' },
        { from: 'ops', to: 'tb', label: '限流扩容' },
      ],
    },
    telemetry: [
      { source: '边缘指标', indicator: '到达率与并发连接', why: '饱和首先表现为队列而非「全红错误」。' },
      { source: '应用', indicator: 'p99 与依赖超时', why: '区分本机 CPU 与下游瓶颈。' },
      { source: '健康检查', indicator: '事务级失败但端口仍开', why: '避免把僵死节点留在池中。' },
      { source: '安全日志', indicator: '同期异常登录', why: 'DoS 可能是烟雾。' },
    ],
    detectArch: {
      caption: '缓解：配额、事务健康检查、烟雾排查',
      nodes: [
        { id: 'rl', label: '限流/公平队列', role: 'defender' },
        { id: 'hc', label: '事务健康检查', role: 'defender' },
        { id: 'scale', label: '扩容/清洗', role: 'defender' },
        { id: 'tb', label: '容量边界', role: 'boundary' },
      ],
      edges: [
        { from: 'rl', to: 'tb', label: '保护共享池' },
        { from: 'hc', to: 'tb', label: '摘除僵死节点' },
        { from: 'scale', to: 'tb', label: '恢复服务率' },
      ],
    },
    controlFailures:
      '只扩容不限流，攻击者可继续抬高到达率；健康检查只探端口，僵死进程仍接流量；应急只看可用性，漏掉同时发生的入侵。',
    codeAnatomy: {
      caption: '饱和三联指标（示意）',
      language: 'log',
      snippet: `svc=checkout p99_ms=2400 err=0.18 conns=9800/10000 queue=high\nhealth tcp=ok txn=fail\n# Look at latency + errors + pool, not only HTTP 200`,
      notes: '同时读延迟、错误与池占用。',
    },
    impactDeep:
      '停业与声誉损失；应急窗口被占用。实时交易行业短时不可用即可构成合同与合规压力。合法用户失去服务，值班容量被错误请求占满。若健康检查只探端口不探事务，故障会被误判为「还活着」。',
    defendDeep:
      '事先约定清洗与扩容路径；入口限流；隔离关键依赖；演练饱和与入侵并行剧本。在边缘做公平队列与配额，健康检查覆盖真实业务事务，并准备扩容或上游清洗。区分故障与饱和时，先看工作池与错误率而不是只看带宽。',
    objectives: ['用队列状态机解释拒绝服务', '区分事务健康与端口存活', '意识到烟雾效应'],
  },

  ddos: {
    origin:
      '分布式拒绝服务用许多来源同时消耗目标，使按单 IP 封锁失效。僵尸网络、反射与被盗云资源都可成为发射面。Dyn 与反射放大事件把问题提升到基础设施层。分布式形态把许多来源的流量汇到同一目标，单点封禁失效，防御必须上移到运营商、CDN 与清洗合约。源站若仍暴露，上游清洗会被绕开。',
    internals:
      '互联网转发默认按目的地址投递，源地址在缺乏过滤时并不可靠。反射类流量利用「小请求、大响应」且响应被送往被伪造的受害者地址——这把别人的错误配置变成你的洪水。Anycast 与清洗中心改变的是路由：把攻击流量牵引到有容量与特征识别的地方，再把清洁流量送回源站。失败点包括：源站真实地址暴露、清洗合约未事先签好、以及应用层昂贵接口未做认证与配额。分布性改变的是防御几何：本地设备会先于源站 CPU 饱和。',
    internalsAnatomy: {
      caption: '牵引与源站隐藏（结构）',
      language: 'text',
      snippet: `public_name -> anycast/CDN -> scrub -> origin\norigin.real_ip should not be the public attack surface\n# Failure: attacker bypasses CDN and hits origin directly`,
      notes: '讨论路由与暴露面，不提供放大细节。',
    },
    stages: [
      { name: '发射面聚集', detail: '大量节点或反射器指向同一目标。', defenderSees: '多 ASN 同步到达。' },
      { name: '上游先饱和', detail: '本地链路或边缘设备先于应用失能。', defenderSees: '接口利用率、丢包、BGP 告警。' },
      { name: '牵引清洗', detail: '流量被导向清洗中心。', defenderSees: '路由变更、清洁流量回注。' },
      { name: '业务降级', detail: '非关键功能关闭，同时查其他入侵。', defenderSees: '只读模式、对外沟通记录。' },
    ],
    examples: [
      { name: 'Dyn', year: '2016', summary: '大规模洪水影响依赖该 DNS 的站点，展示共享依赖。' },
      { name: '开放反射器事件', year: '2018', summary: '错误暴露的服务被用于放大，推动关闭默认暴露。' },
      { name: '勒索型 DDoS', year: '2020s', summary: '以洪水威胁勒索，强调事前合约与沟通。' },
    ],
    architecture: {
      caption: '多源 → 清洗 → 源站',
      nodes: [
        { id: 'bots', label: '分布式来源', role: 'attacker' },
        { id: 'isp', label: '运营商/CDN', role: 'infra' },
        { id: 'scrub', label: '清洗', role: 'defender' },
        { id: 'origin', label: '源站', role: 'asset' },
        { id: 'user', label: '合法用户', role: 'victim' },
        { id: 'tb', label: '牵引边界', role: 'boundary' },
      ],
      edges: [
        { from: 'bots', to: 'isp', label: '多源到达' },
        { from: 'user', to: 'isp', label: '合法访问' },
        { from: 'isp', to: 'tb', label: '牵引' },
        { from: 'scrub', to: 'origin', label: '清洁流量' },
      ],
    },
    telemetry: [
      { source: '边缘', indicator: '多 ASN 同步突发', why: '分布性的直接信号。' },
      { source: 'NetFlow', indicator: '协议/端口分布突变', why: '区分网络层与应用层矢量。' },
      { source: '源站', indicator: '绕过 CDN 的直接访问', why: '源站暴露会使清洗失效。' },
      { source: 'DNS', indicator: '权威或递归异常查询量', why: '共享依赖常先倒下。' },
    ],
    detectArch: {
      caption: '缓解：Anycast、源站隐藏、应用配额',
      nodes: [
        { id: 'cdn', label: 'CDN/Anycast', role: 'defender' },
        { id: 'scrub', label: '清洗合约', role: 'defender' },
        { id: 'hide', label: '源站隐藏', role: 'defender' },
        { id: 'app', label: '应用层配额', role: 'defender' },
        { id: 'tb', label: '上游边界', role: 'boundary' },
      ],
      edges: [
        { from: 'cdn', to: 'tb', label: '吸收分布流量' },
        { from: 'scrub', to: 'tb', label: '丢弃攻击类' },
        { from: 'hide', to: 'tb', label: '防止绕过' },
        { from: 'app', to: 'tb', label: '保护昂贵接口' },
      ],
    },
    controlFailures:
      '只在源站限流，上游链路已满；源站 IP 泄露，攻击绕过 CDN；没有事先牵引演练，事件中才改 DNS。',
    codeAnatomy: {
      caption: '多源突发（示意）',
      language: 'log',
      snippet: `pop=A cps_baseline=1200\npop=A cps=high asn_diversity=many class=burst\norigin direct_hits=rising  # possible CDN bypass`,
      notes: '看多样性、上游与是否绕过，而不是单 IP。',
    },
    impactDeep:
      '比单源更难临时封锁；共享 DNS/CDN 故障会扇出。勒索叙事压缩决策时间。入口带宽或应用工作池被占满后，合法会话超时。反射与应用层混合时，只看某一层指标会漏掉真正的饱和点。',
    defendDeep:
      '把防护当订阅能力；启用 Anycast；预演牵引；隐藏源站；应用层认证与配额。预先签订清洗与任播接入，隐藏源站，并在应用层保留配额。演练牵引与回切，避免事件中才第一次改路由。',
    objectives: ['解释分布性如何改变封锁', '说明源站暴露的失败点', '把牵引纳入演练'],
  },

  aitm: {
    origin:
      '对手在中间意味着通信路径上多了一个能观察或改写的主体。公共 Wi‑Fi、伪热点与钓鱼式反向代理都落在「路径或信任锚」问题上。TLS 普及后，证书告警与域名核对变得更关键。',
    internals:
      'TLS 的正常状态机是：客户端用信任锚验证服务器证书，确认名称匹配后建立加密会话。端到端期望被打破的方式有两类：路径上的观察者在明文或用户忽略告警时读到内容；或者用户把秘密交给仿冒前端，此时不必破坏密码学。HSTS 等机制减少降级空间。失败点是用户把「有锁图标」当成终点可信，以及公共网络被默认当作可信路径。企业 VPN 与证书固定（在高风险应用中）是把路径信任重新钉住的控制。',
    internalsAnatomy: {
      caption: 'TLS 验证状态（教学）',
      language: 'pseudo',
      snippet: `cert = handshake.peer_cert\nok = trust_anchor(cert) AND name_match(cert, expected_host) AND not_expired\nif not ok: abort  # do not click through\n# Separate failure: user types secrets into lookalike origin`,
      notes: '强调验证失败应中止，以及仿冒前端是另一条路径。',
    },
    stages: [
      { name: '路径或前端被插入', detail: '伪热点、恶意网关或仿冒登录页就位。', defenderSees: '未知 SSID、证书告警、新注册的相似域。' },
      { name: '用户继续通信', detail: '忽略告警或在错误页面输入秘密。', defenderSees: '证书错误后仍有登录成功、帮助台工单。' },
      { name: '观察或改写', detail: '会话或交易被窃取/篡改。', defenderSees: '随后的会话重放或交易异常。' },
      { name: '账户损失', detail: '凭证进入下游滥用。', defenderSees: '新设备登录、异常转账。' },
    ],
    examples: [
      { name: '公共 Wi‑Fi 与伪热点', year: '多年', summary: '培训经典场景：开放网络不能默认信任。' },
      { name: '降级讨论与 HSTS', year: '2010s', summary: '推动浏览器侧减少明文回退。' },
      { name: '反向代理型钓鱼', year: '2020s', summary: '实时镜像登录以窃取会话，说明锁图标不够。' },
    ],
    architecture: {
      caption: '端到端期望 vs 路径插入',
      nodes: [
        { id: 'cli', label: '客户端', role: 'victim' },
        { id: 'mid', label: '路径对手', role: 'attacker' },
        { id: 'srv', label: '真实服务', role: 'asset' },
        { id: 'pki', label: '证书信任锚', role: 'defender' },
        { id: 'tb', label: '传输边界', role: 'boundary' },
        { id: 'net', label: '接入网络', role: 'infra' },
      ],
      edges: [
        { from: 'cli', to: 'net', label: '接入' },
        { from: 'net', to: 'mid', label: '被插入' },
        { from: 'mid', to: 'srv', label: '转发或仿冒' },
        { from: 'pki', to: 'tb', label: '名称与锚验证' },
      ],
    },
    telemetry: [
      { source: '终端', indicator: '证书校验失败次数', why: '路径问题常先表现为告警。' },
      { source: '无线控制器', indicator: '未知/重复 SSID', why: '伪热点是常见插入方式。' },
      { source: 'IdP', indicator: '登录来源与设备突变', why: '会话被窃后的下游信号。' },
      { source: '证书透明度/品牌监测', indicator: '相似域名出现', why: '仿冒前端的外部信号。' },
    ],
    detectArch: {
      caption: '缓解：可信路径 + 严格校验 + 抗钓鱼 MFA',
      nodes: [
        { id: 'vpn', label: '企业 VPN/已知网络', role: 'defender' },
        { id: 'hsts', label: 'HSTS/严格校验', role: 'defender' },
        { id: 'mfa', label: '硬件 MFA', role: 'defender' },
        { id: 'tb', label: '传输边界', role: 'boundary' },
      ],
      edges: [
        { from: 'vpn', to: 'tb', label: '避开敌对接纳网' },
        { from: 'hsts', to: 'tb', label: '减少降级' },
        { from: 'mfa', to: 'tb', label: '绑定真实源' },
      ],
    },
    controlFailures:
      '培训若允许「紧急时点继续」，证书边界失效；只部署 TLS 不核对域名，仿冒前端仍可成功；短信 MFA 可被实时中继。',
    codeAnatomy: {
      caption: '证书告警作为事件',
      language: 'text',
      snippet: `warning=name_mismatch OR untrusted_issuer\npolicy: stop, verify host out-of-band, prefer known network\n# Click-through is a control failure`,
      notes: '把点继续视为控制失效，而不是用户习惯。',
    },
    impactDeep:
      '凭证、会话与交易可能被窃或篡改。出差与分支弱网风险更高。会话或交易可在用户以为「已加密」时被观察或改写，随后出现账户接管与欺诈。忽略证书告警会把一次路径问题变成身份事件。',
    defendDeep:
      '公共网络默认敌对；VPN；认真对待证书错误；硬件 MFA；核对域名。在不可信网络上使用受管路径，证书校验失败必须中止，高风险操作启用抗钓鱼第二因素。用户培训的核心是：锁图标不等于终点身份正确。',
    objectives: ['区分路径窃听与仿冒前端', '写出 TLS 验证应中止的条件', '说明锁图标的局限'],
  },

  'ip-spoofing': {
    origin:
      'IP 欺骗伪造源地址字段，使接收方或沿途设备误判来源。它服务于掩盖、弱过滤绕过与反射。BCP38 是社区对源地址验证的回应。IP 不是强身份。本科要把地址字段读成「声称的回信地址」而不是身份。伪造服务的是掩盖来源、让弱过滤误放行，以及把响应打向无辜第三方的反射形态。',
    internals:
      'IP 头中的源地址是「声称的回信地址」，协议本身不认证发送者。路由器若不做反向路径或入站/出站过滤，伪造包可以进入互联网。反射把响应打向被伪造的受害者。把 ACL「只允许某 IP」当作认证，等于把安全建立在可伪造字段上。失败点是：管理面缺少加密身份；运营商未过滤明显非法源；日志把伪造源当成真实攻击者。日志若把伪造源写成「攻击者」，响应会打向无辜地址并浪费溯源。运营商出站过滤与客户前缀清单，是把声称地址重新放回可验证范围的控制。管理面必须改用加密身份，而不是只允许某个 IP。',
    internalsAnatomy: {
      caption: '源地址字段（阅读）',
      language: 'text',
      snippet: `IP.src = claimed_return_address   # not authenticated\nIP.dst = destination\n# Defender: did this customer prefix allow this src as egress?`,
      notes: '质疑 SRC，不演示如何构造伪造包。',
    },
    stages: [
      { name: '源字段被伪造', detail: '数据包声称来自另一地址。', defenderSees: '入站出现不应属于该接口的源前缀。' },
      { name: '信任或反射被利用', detail: '弱 ACL 误放行，或响应打向受害者。', defenderSees: '管理面异常访问、反射流量。' },
      { name: '归因困难', detail: '日志显示无辜地址。', defenderSees: '需要上游协作的溯源请求。' },
      { name: '过滤治理', detail: '部署源地址验证。', defenderSees: '边缘丢弃计数。' },
    ],
    examples: [
      { name: '反射放大', year: '多年', summary: '伪造源使响应打向受害者，推动关闭开放服务与过滤。' },
      { name: 'BCP38', year: '2000s+', summary: '运营商出站过滤最佳实践。' },
      { name: '仅信 IP 的管理面', year: '多年', summary: '缺少加密认证时的误信教训。' },
    ],
    architecture: {
      caption: '源地址真实性边界',
      nodes: [
        { id: 'att', label: '发送者', role: 'attacker' },
        { id: 'pkt', label: '伪源包', role: 'infra' },
        { id: 'flt', label: '源验证过滤', role: 'defender' },
        { id: 'vic', label: '受害者/反射器', role: 'victim' },
        { id: 'tb', label: '地址边界', role: 'boundary' },
        { id: 'svc', label: '仅信 IP 的服务', role: 'asset' },
      ],
      edges: [
        { from: 'att', to: 'pkt', label: '伪造源' },
        { from: 'pkt', to: 'tb', label: '进入网络' },
        { from: 'flt', to: 'tb', label: '验证' },
        { from: 'pkt', to: 'svc', label: '若无过滤则误信' },
      ],
    },
    telemetry: [
      { source: '边缘路由器', indicator: '非法源前缀丢弃计数', why: '过滤是否生效的直接指标。' },
      { source: 'ACL 日志', indicator: '管理面来自异常源', why: '仅信 IP 时的误放行。' },
      { source: '流量', indicator: '反射类响应朝向本网', why: '本网可能被当作伪造目标。' },
      { source: '认证', indicator: '管理登录缺少加密身份', why: 'IP 被误用为身份。' },
    ],
    detectArch: {
      caption: '缓解：BCP38、加密身份、关闭反射面',
      nodes: [
        { id: 'bcp', label: '入站/出站过滤', role: 'defender' },
        { id: 'auth', label: '管理面强认证', role: 'defender' },
        { id: 'svc', label: '关闭开放反射服务', role: 'defender' },
        { id: 'tb', label: '地址边界', role: 'boundary' },
      ],
      edges: [
        { from: 'bcp', to: 'tb', label: '丢弃非法源' },
        { from: 'auth', to: 'tb', label: '不再只信 IP' },
        { from: 'svc', to: 'tb', label: '减少反射' },
      ],
    },
    controlFailures:
      'ACL 只写允许 IP 却无 TLS/IPsec；运营商不过滤出站伪造源；溯源把日志中的 SRC 当成真人。',
    codeAnatomy: {
      caption: '过滤计数（示意）',
      language: 'log',
      snippet: `edge drop reason=bcp38_src_not_in_customer_prefix count=rising\nmgmt_login src=allowlisted_ip auth=ip_only  # weak identity`,
      notes: '过滤计数与「仅 IP 认证」一并审查。',
    },
    impactDeep:
      '溯源失效、放大 DDoS、破坏基于 IP 的粗粒度信任。弱 ACL 可能误放行管理访问；反射会把本网或第三方变成流量目标；错误归因会伤害无辜地址并延误真正的遏制。',
    defendDeep:
      '实施源过滤；管理面强认证；关闭危险默认暴露；与上游建立滥用渠道。部署入站与出站源验证，管理面使用强认证，关闭可被反射的开放服务。事件中不要仅凭源地址封禁，应向上游核对前缀归属。',
    objectives: ['说明 IP 为何不是强身份', '解释反射与伪造源的关系', '指出 BCP38 的位置'],
  },

  'arp-spoofing': {
    origin:
      'ARP 在局域网把 IP 映射到 MAC。协议缺少认证，伪造通告可把帧拐走。这是本地中间人的经典机制，也打破「内网即安全」。局域网里主机用 ARP 把 IP 映射到链路层地址，这一映射默认可被未认证的通告改写。本科把它读成二层信任：谁声称拥有网关，谁就能插入路径。',
    internals:
      '主机维护 ARP 缓存：IP → MAC。需要发送时若无缓存，就广播询问。交换机按 MAC 转发帧。失败点是：任何能在同一二层域发帧的主机都可以宣称「我是网关」，而主机默认接受较新的映射。动态 ARP 检测把绑定交给交换机上的可信数据库；访客 VLAN 把不可信设备移出敏感广播域。Wi‑Fi 与虚拟交换机若隔离不足，会再现同样问题。',
    internalsAnatomy: {
      caption: 'ARP 缓存作为可变信任',
      language: 'text',
      snippet: `arp_cache[gateway_ip] = mac\n# Unauthenticated update can replace mac\n# DAI: accept mapping only if it matches DHCP snooping binding`,
      notes: '讨论缓存与绑定，不提供伪造通告步骤。',
    },
    stages: [
      { name: '进入同一二层域', detail: '攻击主机能在目标局域网发帧。', defenderSees: '新设备接入、访客网桥接。' },
      { name: '映射被改写', detail: '网关 IP 指向异常 MAC。', defenderSees: '网关 MAC 漂移、ARP 冲突告警。' },
      { name: '流量改道', detail: '帧经过中间主机。', defenderSees: '延迟增加、证书告警、会话异常。' },
      { name: '遏制', detail: '分段、DAI、隔离端口。', defenderSees: '交换机安全事件。' },
    ],
    examples: [
      { name: '访客网络演示', year: '多年', summary: '推动访客 VLAN 与强制门户。' },
      { name: '内网横向中的链路操控', year: '多年', summary: '已进入内网后扩大窃听面。' },
      { name: '虚拟化二层风险', year: '多年', summary: '租户隔离不足会再现 ARP 类问题。' },
    ],
    architecture: {
      caption: '无认证的 IP↔MAC 绑定',
      nodes: [
        { id: 'vic', label: '受害主机', role: 'victim' },
        { id: 'gw', label: '默认网关', role: 'infra' },
        { id: 'att', label: '伪造通告者', role: 'attacker' },
        { id: 'sw', label: '交换机', role: 'infra' },
        { id: 'tb', label: '二层边界', role: 'boundary' },
        { id: 'dai', label: 'DAI/分段', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'sw', label: '虚假映射' },
        { from: 'vic', to: 'tb', label: '查询网关' },
        { from: 'tb', to: 'att', label: '错误 MAC' },
        { from: 'dai', to: 'sw', label: '绑定校验' },
      ],
    },
    telemetry: [
      { source: '主机/网管', indicator: '网关 MAC 无变更窗口却变化', why: '最直接的缓存污染信号。' },
      { source: '交换机', indicator: '同一 MAC 出现在异常端口', why: '帧被引向错误位置。' },
      { source: 'DHCP snooping', indicator: '绑定与 ARP 不一致', why: 'DAI 的对照数据。' },
      { source: '终端', indicator: '突然出现证书告警', why: '流量改道后的应用层症状。' },
    ],
    detectArch: {
      caption: '缓解：分段、DAI、加密覆盖',
      nodes: [
        { id: 'vlan', label: '访客/员工分段', role: 'defender' },
        { id: 'dai', label: '动态 ARP 检测', role: 'defender' },
        { id: 'tls', label: '应用层加密', role: 'defender' },
        { id: 'tb', label: '二层边界', role: 'boundary' },
      ],
      edges: [
        { from: 'vlan', to: 'tb', label: '缩小广播域' },
        { from: 'dai', to: 'tb', label: '拒绝非法映射' },
        { from: 'tls', to: 'tb', label: '即使改道也保护内容' },
      ],
    },
    controlFailures:
      '访客与员工同一 VLAN；未启用 DAI；敏感系统依赖明文协议，改道即失密。只靠应用层加密却允许访客接入员工 VLAN；交换机未做绑定检查；告警把「网关 MAC 变化」当成普通漫游而忽略。',
    codeAnatomy: {
      caption: '网关 MAC 漂移（示意）',
      language: 'log',
      snippet: `arp 192.0.2.1 is-at aa:aa:aa:aa:aa:aa\narp 192.0.2.1 is-at de:ad:be:ef:00:01  # flap without change window`,
      notes: '无变更窗口的网关 MAC 漂移应升级为链路层事件。',
    },
    impactDeep:
      '本地会话可被窃听或篡改，也可造成断网。打击「内网即安全」假设。同一广播域内的会话可被观察或改写，随后出现凭证与交易风险。访客网络若与员工网络未分段，影响面会扩大到更多主机。',
    defendDeep:
      '分段；DAI/端口安全；敏感操作加密；监控网关 MAC。分段访客与员工网络，启用动态 ARP 检测或等价绑定，应用层继续强制加密。发现网关 MAC 突变时先隔离该广播域再取证。',
    objectives: ['说明 ARP 缓存为何可被改写', '解释 DAI 依赖的绑定数据', '识别网关 MAC 漂移'],
  },

  'dns-spoofing': {
    origin:
      'DNS 把名字映射到地址。缓存投毒或恶意解析器让可信名字指向错误地址。Kaminsky 缺陷推动解析器随机化；DNSSEC 提供完整性，但部署不均。名字解析把人类可读的主机名变成地址。若递归器、缓存或家庭路由器的解析结果被污染，用户仍看到熟悉的名字，却连到错误的地址。证书校验是第二道名字边界。',
    internals:
      '客户端通常问递归解析器，解析器再问权威。缓存按 TTL 保存答案。失败点是：客户端默认信任解析器返回的地址；若解析器被污染、被恶意软件改写，或路径上被插入错误应答，主机名看起来仍正确，连接却去了别处。TLS 证书名称校验是第二道闸：地址错了，证书对不上就应失败。DNSSEC 让验证解析器能拒绝被篡改的记录。家用路由器的 DNS 设置是常见的完整性边界。',
    internalsAnatomy: {
      caption: '解析链与第二道闸',
      language: 'text',
      snippet: `stub -> recursive -> authoritative\nanswer cached for TTL\n# Gate 2: TLS name must match intended host\n# Failure: poisoned answer + user ignores cert error`,
      notes: '把 DNS 完整性与证书校验绑在一起。',
    },
    stages: [
      { name: '解析路径被污染', detail: '错误应答进入缓存或客户端被指向恶意解析器。', defenderSees: '解析器配置变更、DNSSEC 验证失败。' },
      { name: '名字指向错误地址', detail: '用户仍看到熟悉主机名。', defenderSees: '被动 DNS 与历史答案不一致。' },
      { name: '落入仿冒服务', detail: '凭证或下载风险上升。', defenderSees: '证书错误、异常登录。' },
      { name: '缓存延续', detail: 'TTL 内多名用户持续中招。', defenderSees: '同一错误答案被反复命中。' },
    ],
    examples: [
      { name: 'Kaminsky', year: '2008', summary: '推动全球解析器紧急加固。' },
      { name: '路由器 DNS 篡改', year: '2010s', summary: '家用 CPE 被改解析，全家设备偏航。' },
      { name: '恶意解析器指定', year: '多年', summary: '恶意软件或公共网络改写 DNS 设置。' },
    ],
    architecture: {
      caption: '客户端 → 解析器 → 权威',
      nodes: [
        { id: 'user', label: '客户端', role: 'victim' },
        { id: 'res', label: '递归解析器', role: 'infra' },
        { id: 'auth', label: '权威', role: 'infra' },
        { id: 'att', label: '污染者', role: 'attacker' },
        { id: 'tb', label: '名字完整性边界', role: 'boundary' },
        { id: 'tls', label: '证书校验', role: 'defender' },
      ],
      edges: [
        { from: 'user', to: 'res', label: '查询' },
        { from: 'att', to: 'res', label: '污染' },
        { from: 'res', to: 'tb', label: '返回答案' },
        { from: 'tls', to: 'user', label: '名称核对' },
        { from: 'auth', to: 'res', label: '本应提供真值' },
      ],
    },
    telemetry: [
      { source: '解析器', indicator: 'DNSSEC 验证失败', why: '完整性校验被触发。' },
      { source: '被动 DNS', indicator: '答案与历史基线不符', why: '污染的直接对照。' },
      { source: '终端', indicator: 'DNS 服务器配置变更', why: '恶意软件常改这一项。' },
      { source: '浏览器', indicator: '证书名称不匹配', why: '第二道闸是否被遵守。' },
    ],
    detectArch: {
      caption: '缓解：受管解析、DNSSEC、证书、CPE 加固',
      nodes: [
        { id: 'res', label: '受管解析器', role: 'defender' },
        { id: 'sec', label: 'DNSSEC 验证', role: 'defender' },
        { id: 'tls', label: '强制 HTTPS', role: 'defender' },
        { id: 'cpe', label: '路由器管理面', role: 'defender' },
        { id: 'tb', label: '解析边界', role: 'boundary' },
      ],
      edges: [
        { from: 'res', to: 'tb', label: '控制谁回答' },
        { from: 'sec', to: 'tb', label: '拒绝篡改记录' },
        { from: 'tls', to: 'tb', label: '第二道闸' },
        { from: 'cpe', to: 'tb', label: '防止全家被改解析' },
      ],
    },
    controlFailures:
      '只教用户看主机名，不教证书错误；家用路由器默认口令；DNSSEC 未验证却以为「开了就安全」。',
    codeAnatomy: {
      caption: '解析对照（示意）',
      language: 'text',
      snippet: `q=www.example-bank.example\nanswer=203.0.113.66   # unexpected vs history\nTLS name mismatch -> stop\nresolver_config changed on CPE`,
      notes: '对照历史、证书与终端 DNS 配置。',
    },
    impactDeep:
      '大规模钓鱼与恶意下载；内网 DNS 被污染可把更新与 SSO 导向陷阱。用户在熟悉域名下进入错误站点，凭证与交易可能被收走。解析污染若发生在共享递归器上，影响面是整个使用该解析器的群体。',
    defendDeep:
      '受管解析；监控异常答案；DNSSEC 验证；认真对待证书错误；保护路由器管理口。使用受管解析器并验证 DNSSEC（若部署），强制 HTTPS 与严格证书校验，保护路由器管理面。发现解析结果与预期地址或证书主体不符时中止连接。',
    objectives: ['画出解析链', '说明证书是第二道闸', '解释缓存 TTL 如何延长伤害'],
  },
}
