import type { AttackDepth } from '../lesson-depth-types.ts'

/**
 * 漏洞利用章：本科防御向深度补充。
 * 只讲概念、结构与防御习惯；不含可操作利用步骤或可复现注入串。
 */
export const vulnDepth: Record<string, AttackDepth> = {
  'sql-injection': {
    origin:
      'SQL 注入源于「把不可信输入拼进查询字符串」这一早期 Web 习惯。数据库把整段文本当指令解析，于是用户字段可能改写语句结构。本科应先掌握「数据与指令必须分离」——这是参数化查询存在的理由，而不是去记攻击串。',
    stages: [
      {
        name: '入口混入',
        detail:
          '表单、URL、Cookie、API 体等任一路径把字符串直接接到 SQL 模板里，查询意图与外部数据边界消失。',
      },
      {
        name: '语义被改写',
        detail:
          '数据库按语法解析整段文本；若外部数据被当成关键字或运算符，原查询的逻辑条件可能被改变（概念层面）。',
      },
      {
        name: '权限边界放大',
        detail:
          '应用若以高权限账户连库，一次被改写的查询可能触及远超业务所需的表与操作。',
      },
      {
        name: '防御者可见信号',
        detail:
          '异常 SQL 错误率、奇怪的查询形状、WAF/审计中的结构异常，以及代码审查中的字符串拼接热点。',
      },
    ],
    examples: [
      {
        name: 'TalkTalk 数据泄露',
        year: '2015',
        summary:
          '英国家庭宽带运营商因 Web 应用层注入类缺陷导致大量客户数据外泄，监管处罚与声誉损失远高于当时「修一个查询」的成本。常作「未参数化 + 过度权限」的本科案例。',
      },
      {
        name: '教学对照：拼接 vs 绑定',
        summary:
          '课堂对比「字符串拼接查询」与「占位符绑定（? / $1）」：后者把外部值当数据传递，数据库不会把它们再当语法解析。重点是结构，不是攻击演示。',
      },
    ],
    architecture: {
      caption: 'SQL 注入的信任边界：浏览器输入不得改写数据库指令层',
      nodes: [
        { id: 'client', label: '用户输入', role: 'victim' },
        { id: 'app', label: '应用服务器', role: 'infra' },
        { id: 'query', label: '查询构造层', role: 'boundary' },
        { id: 'db', label: '数据库引擎', role: 'asset' },
        { id: 'defender', label: '代码审查 / ORM 规范', role: 'defender' },
        { id: 'attacker', label: '不可信数据源', role: 'attacker' },
      ],
      edges: [
        { from: 'attacker', to: 'client', label: '污染输入' },
        { from: 'client', to: 'app', label: '请求' },
        { from: 'app', to: 'query', label: '必须分离数据与指令' },
        { from: 'query', to: 'db', label: '参数化语句' },
        { from: 'defender', to: 'query', label: '禁止拼接规范' },
      ],
    },
    codeAnatomy: {
      caption: '安全结构示意：占位符绑定 vs 危险的字符串拼接（仅概念，无真实注入串）',
      language: 'pseudo',
      snippet: `// 不安全概念：把外部值拼进语句文本
sql = "SELECT id FROM users WHERE name = '" + userName + "'"

// 安全概念：占位符；值经驱动以「数据」绑定
sql = "SELECT id FROM users WHERE name = ?"
// 或 PostgreSQL 风格：$1
sql = "SELECT id FROM users WHERE name = $1"
bind(userName)  // 仅作数据，不参与语法解析`,
      notes:
        '课堂只对比「拼接」与「绑定」两种结构。不要演示可改写条件的示例串；审查清单应搜字符串拼接与动态 SQL 生成点。',
    },
    impactDeep:
      '影响谱从读出敏感行、篡改记录，到在最坏配置下扩大到文件系统或操作系统接口（取决于数据库特性与账户权限）。对本科生更重要的是业务视角：客户 PII 外泄、合规罚款、信任崩塌——TalkTalk 类事件证明「一个输入点」可变成全国性新闻。机密性与完整性通常最先受损；可用性也可能因恶意查询拖垮库。',
    defendDeep:
      '默认参数化 / 预编译语句或可信 ORM；禁止把用户字符串拼进 SQL。数据库账户最小权限、按业务分库分账户。输入校验是辅助而非唯一防线。开启语句审计与异常查询告警。代码审查把「动态 SQL」标为高风险。新生作业应用「能否把值换成占位符」作为通过标准。',
    objectives: [
      '解释为何「数据与 SQL 指令混在同一字符串」会破坏查询意图',
      '用 ? / $1 说明参数化如何把外部值限制为数据',
      '从 TalkTalk 类事件归纳「过度库权限」如何放大影响',
      '列出审查时要找的拼接与动态 SQL 热点',
    ],
  },

  xss: {
    origin:
      '跨站脚本（XSS）的核心是「站点输出了不可信内容，却被浏览器当成该站自己的脚本执行」。同源策略本意是隔离站点；XSS 等于让恶意逻辑借用受害站点的源去读 Cookie、DOM 或发起「已登录」请求。本科应区分反射型、存储型与 DOM 型的数据流，而不是背攻击页面。',
    stages: [
      {
        name: '不可信内容进入',
        detail: '评论、昵称、搜索回显、富文本、第三方小部件等把外部字符串带入页面生成路径。',
      },
      {
        name: '输出未按上下文编码',
        detail:
          'HTML 正文、属性、JavaScript 字符串、URL 等上下文需要不同的编码规则；漏掉任一处，内容可能被解析成可执行结构。',
      },
      {
        name: '在受害源内执行',
        detail:
          '浏览器以受害站点的源运行该逻辑，于是能触及该源下可见的会话状态与页面能力（概念层面）。',
      },
      {
        name: '会话与信任被滥用',
        detail:
          '常见后果是会话令牌被读走、页面被篡改、或用户被引向仿冒流程——防御课应接「HttpOnly + CSP + 输出编码」。',
      },
    ],
    examples: [
      {
        name: 'Samy 蠕虫（MySpace）',
        year: '2005',
        summary:
          '早期社交平台上，存储型脚本随个人资料扩散，短时间内感染大量档案。教学价值是「一次存储、多次在他人浏览器执行」的放大效应，而非复现细节。',
      },
      {
        name: '航空业 Magecart 类页面篡改',
        year: '2018',
        summary:
          '英航等事件中，结账相关前端被植入窃取支付信息的脚本（常称 Magecart 模式）。对本科生强调：供应链与第三方脚本治理、SRI、CSP，比「会不会写脚本」更重要。',
      },
    ],
    architecture: {
      caption: 'XSS 数据流：不可信输出进入受害站点源的执行上下文',
      nodes: [
        { id: 'untrusted', label: '不可信内容', role: 'attacker' },
        { id: 'app', label: 'Web 应用输出层', role: 'infra' },
        { id: 'browser', label: '受害者浏览器', role: 'victim' },
        { id: 'origin', label: '站点源 / 会话', role: 'asset' },
        { id: 'csp', label: 'CSP / 输出编码', role: 'defender' },
        { id: 'boundary', label: 'HTML 编码边界', role: 'boundary' },
      ],
      edges: [
        { from: 'untrusted', to: 'app', label: '写入或回显' },
        { from: 'app', to: 'boundary', label: '必须按上下文编码' },
        { from: 'boundary', to: 'browser', label: '安全渲染' },
        { from: 'browser', to: 'origin', label: '同源能力' },
        { from: 'csp', to: 'browser', label: '限制脚本来源' },
      ],
    },
    codeAnatomy: {
      caption: '防御结构示意：Content-Security-Policy 收紧默认可执行来源',
      language: 'http',
      snippet: `Content-Security-Policy: default-src 'self';
  script-src 'self';
  object-src 'none';
  base-uri 'self';
  frame-ancestors 'none'`,
      notes:
        'CSP 是纵深防御网，不能替代输出编码。课堂解释各指令「允许什么」，不要演示如何绕过。配合 HttpOnly Cookie，降低脚本直接读取会话 Cookie 的价值。',
    },
    impactDeep:
      'XSS 直接打击「浏览器里的用户身份」：会话被盗用、账户操作被伪造、敏感表单被改写。对电商与航空类站点，支付字段被前端脚本窥视会造成大规模财务与合规后果。存储型 XSS 还具蠕虫式传播潜力（Samy）。影响常跨机密性（令牌、个人信息）与完整性（页面被改）。',
    defendDeep:
      '默认对所有输出做上下文正确的编码；富文本用严格白名单消毒。部署 CSP（尽量避免过宽的不安全内联例外）。Cookie 设 HttpOnly、Secure、合理 SameSite。第三方脚本清单化、Subresource Integrity、变更监控。模板引擎开启自动转义。安全测试以「数据流是否可执行」为审查问题，而非收集攻击样本。',
    objectives: [
      '用同源策略说明 XSS 为何危险',
      '区分反射 / 存储 / DOM 型的内容驻留位置',
      '从 Samy 与 Magecart 类事件提炼「存储放大」与「结账脚本治理」',
      '读懂 CSP 头部各指令的防御意图',
    ],
  },

  csrf: {
    origin:
      '跨站请求伪造（CSRF）利用的是「浏览器会自动带上某站的 Cookie」这一便利设计。用户已登录受害站时，若另一站点诱使浏览器对受害站发出状态变更请求，服务器可能误以为是用户本人操作。它与 XSS 不同：CSRF 通常不需要在受害页执行脚本，而是滥用已建立的会话 cookie 自动提交。',
    stages: [
      {
        name: '会话已建立',
        detail: '用户在银行、邮箱或后台等站点保持登录，会话 Cookie 由浏览器保管。',
      },
      {
        name: '跨站触发请求',
        detail:
          '用户访问其他页面时，浏览器被引导向受害站发出 POST/PUT 等变更请求（概念：跨站表单或类似机制），Cookie 可能被自动附带。',
      },
      {
        name: '服务器缺「意图」校验',
        detail:
          '若服务端只认 Cookie、不验证「是否来自本站认可的操作意图」（如 CSRF 令牌、SameSite 约束），就会执行非本意操作。',
      },
      {
        name: '防御者纠偏点',
        detail:
          '同步器令牌、SameSite Cookie、关键操作二次确认、避免「仅靠 Cookie 的状态变更 GET」。',
      },
    ],
    examples: [
      {
        name: '教学场景：已登录后台的「改邮箱」请求',
        summary:
          '课堂用虚构后台说明：若改邮箱接口只检查会话 Cookie，跨站诱使浏览器提交同一接口即可在用户不知情下改绑定邮箱。强调加令牌与 SameSite，不演示真实跨站页面。',
      },
      {
        name: '与 XSS 的对照案例',
        summary:
          '若攻击者已能 XSS，常可直接读令牌或发请求，CSRF 令牌效用下降。本科应理解纵深：防 XSS 与防 CSRF 互补，不是二选一。',
      },
    ],
    architecture: {
      caption: 'CSRF：跨站页面借用浏览器对目标站的自动凭证',
      nodes: [
        { id: 'user', label: '已登录用户', role: 'victim' },
        { id: 'browser', label: '浏览器 Cookie 罐', role: 'infra' },
        { id: 'evil', label: '第三方页面', role: 'attacker' },
        { id: 'target', label: '目标 Web 应用', role: 'asset' },
        { id: 'token', label: 'CSRF 令牌校验', role: 'defender' },
        { id: 'samesite', label: 'SameSite 边界', role: 'boundary' },
      ],
      edges: [
        { from: 'user', to: 'browser', label: '持有会话' },
        { from: 'evil', to: 'browser', label: '诱使发请求' },
        { from: 'browser', to: 'samesite', label: '是否附带 Cookie' },
        { from: 'samesite', to: 'target', label: '跨站策略' },
        { from: 'token', to: 'target', label: '校验本站意图' },
      ],
    },
    codeAnatomy: {
      caption: '防御结构示意：SameSite Cookie 限制跨站自动携带',
      language: 'http',
      snippet: `Set-Cookie: session=...; Secure; HttpOnly; SameSite=Lax
# 更严格的敏感会话可用 SameSite=Strict
# 状态变更接口另需服务端 CSRF 令牌（双提交或同步器模式）`,
      notes:
        'SameSite 减少「跨站请求自动带 Cookie」的机会，但不能替代所有令牌场景（例如部分跨站合法嵌入）。课堂讲清 Lax / Strict 的意图差异，不教如何绕过。',
    },
    impactDeep:
      '成功的 CSRF 以受害者身份完成转账、改密、改绑定、增删管理员等「写操作」。机密性不一定立刻破坏，但完整性与账户安全直接受损；随后攻击者可把账户变成持久据点。对金融与政务系统，一次未授权变更即可构成重大事故。',
    defendDeep:
      '所有状态变更使用反 CSRF 令牌并服务端强制校验。Cookie 配置 SameSite（按业务选 Lax/Strict）与 Secure。敏感操作要求重新认证或分步确认。避免用 GET 做删除/转账。对 API 优先用非自动附着的凭证模式（如 Authorization 头 + 严格 CORS），并理解 cookie 会话的特殊风险。框架若自带 CSRF 中间件，保持开启并覆盖 JSON 接口例外情况。',
    objectives: [
      '区分 CSRF 与 XSS：谁在执行、凭证如何被带上',
      '说明「只认 Cookie、不认操作意图」为何危险',
      '解释 SameSite=Lax/Strict 对跨站请求的影响（概念）',
      '设计一份「状态变更接口」防御检查表',
    ],
  },

  clickjacking: {
    origin:
      '点击劫持（UI  redressing）让用户以为自己点的是可见界面，实际点击落在被遮挡或透明叠放的另一控件上。常见载体是 iframe 嵌套与 CSS 叠层。它攻击的是「人机界面的真实性」，因此防御重点在禁止敏感页被随意嵌入，以及关键操作的显式确认。',
    stages: [
      {
        name: '敏感 UI 可被嵌入',
        detail: '目标站允许在第三方 frame 中加载「点赞、授权、转账确认」等控件。',
      },
      {
        name: '视觉欺骗叠层',
        detail:
          '攻击页用透明或错位层把真实控件盖在用户以为的按钮下方（概念描述，不涉及具体 CSS 利用教程）。',
      },
      {
        name: '用户完成「错误含义」的点击',
        detail: '一次真实点击被解释为对隐藏控件的授权或破坏性操作。',
      },
      {
        name: '服务端仍看到合法会话',
        detail:
          '请求往往仍带着用户 Cookie，故纯服务端业务校验难以仅凭「有会话」发现——需要帧策略与交互设计防护。',
      },
    ],
    examples: [
      {
        name: '「隐形授权」教学隐喻',
        summary:
          '课堂用「透明玻璃下的真正按钮」类比：用户以为在玩小游戏，实际在给第三方应用授权。强调 frame-ancestors / X-Frame-Options，不提供可上线的叠层模板。',
      },
      {
        name: '社媒一键动作被误触',
        summary:
          '历史上多次出现「点了像是关闭/播放，实际是关注或分享」的讨论。教学点是：高影响按钮不应可被跨站透明嵌套。',
      },
    ],
    architecture: {
      caption: '点击劫持：帧嵌套打破「所见即所点」',
      nodes: [
        { id: 'decoy', label: '伪装页面', role: 'attacker' },
        { id: 'frame', label: '嵌入的真实控件', role: 'boundary' },
        { id: 'user', label: '用户点击', role: 'victim' },
        { id: 'action', label: '敏感操作 API', role: 'asset' },
        { id: 'headers', label: 'X-Frame-Options / CSP', role: 'defender' },
        { id: 'browser', label: '浏览器渲染', role: 'infra' },
      ],
      edges: [
        { from: 'decoy', to: 'browser', label: '叠层展示' },
        { from: 'frame', to: 'browser', label: '嵌入目标 UI' },
        { from: 'user', to: 'frame', label: '误点' },
        { from: 'frame', to: 'action', label: '带会话的请求' },
        { from: 'headers', to: 'browser', label: '拒绝被嵌' },
      ],
    },
    codeAnatomy: {
      caption: '防御结构示意：禁止或限制页面被嵌入外域帧',
      language: 'http',
      snippet: `X-Frame-Options: DENY
# 或仅允许同源嵌入：
X-Frame-Options: SAMEORIGIN

# 现代等价（CSP）：
Content-Security-Policy: frame-ancestors 'none'
# 若需同源嵌入：frame-ancestors 'self'`,
      notes:
        '优先用 CSP frame-ancestors（可表达多源白名单）。X-Frame-Options 仍常见于旧客户端兼容。课堂解释 DENY / SAMEORIGIN 语义，不演示如何绕过帧杀手。',
    },
    impactDeep:
      '点击劫持把「用户同意」变成可伪造的 UI 事件：关注、授权 OAuth、更改设置、甚至确认资金操作。完整性与授权模型被破坏，且用户往往事后才察觉。与 CSRF 可叠加：既骗点击又借会话。对依赖「一键确认」的产品，风险尤其集中。',
    defendDeep:
      '默认对登录后敏感页设置 frame-ancestors \'none\' 或严格白名单。关键操作增加二次确认、密码/WebAuthn 门控，降低「一次误点即生效」。UI 上避免把高危按钮做成极易被透明覆盖的单像素目标。监控异常的 referrer / 嵌入模式（辅助）。安全需求评审把「本页能否被第三方嵌」写成明确决策。',
    objectives: [
      '用「所见非所点」解释点击劫持的本质',
      '对照 CSRF：同是会话滥用，界面层与请求层差异何在',
      '正确配置 X-Frame-Options 与 frame-ancestors 的教学示例',
      '为敏感设置页写出「禁止被嵌」的验收标准',
    ],
  },

  'session-hijacking': {
    origin:
      '会话劫持针对「登录之后」的那枚令牌：谁持有有效会话凭证，服务器就认谁是用户。密码可能从未泄露，但 Cookie、服务端 session id 或前端存储的令牌一旦被复制，攻击者即可重放。本科应建立「会话是可窃取的能力凭证」模型，并连接到 XSS、网络明文、恶意软件三条主要失窃路径——本课以 XSS 导致 Cookie 暴露为概念主线。',
    stages: [
      {
        name: '会话建立',
        detail: '认证成功后服务器下发会话标识；浏览器在后续请求中出示它。',
      },
      {
        name: '令牌暴露面',
        detail:
          '若 Cookie 可被脚本读取（缺少 HttpOnly）、经明文信道传输、或被本机恶意软件读取，标识就离开了可信边界。',
      },
      {
        name: '重放冒充',
        detail:
          '持有令牌的一方在有效期内以用户身份访问——服务器若只验证「令牌是否有效」而不绑定更多上下文，难以及时区分。',
      },
      {
        name: '检测与失效',
        detail:
          '异常地理/设备、并发会话、权限提升后未轮换会话等，都是防御者可观测与可打断的点。',
      },
    ],
    examples: [
      {
        name: '经 XSS 的会话 Cookie 失窃（概念）',
        summary:
          '当页面存在 XSS 且会话 Cookie 可被脚本读取时，恶意逻辑可把标识送到攻击者控制的收集点。教学重点：HttpOnly 让脚本读不到 Cookie；再叠加 CSP 降低 XSS 成功率。绝不演示窃取代码。',
      },
      {
        name: '公共 Wi-Fi 明文会话（历史对照）',
        summary:
          '在全面 HTTPS 普及前，局域网嗅探可直接看到会话 Cookie。今天仍用它说明 Secure 标志与强制 TLS 的必要性。',
      },
    ],
    architecture: {
      caption: '会话劫持：令牌从浏览器信任边界逃逸后被重放',
      nodes: [
        { id: 'user', label: '合法用户', role: 'victim' },
        { id: 'cookie', label: '会话 Cookie / 令牌', role: 'asset' },
        { id: 'xss', label: 'XSS 等失窃路径', role: 'attacker' },
        { id: 'server', label: '应用会话存储', role: 'infra' },
        { id: 'flags', label: 'HttpOnly / Secure / 轮换', role: 'defender' },
        { id: 'boundary', label: '浏览器安全标志边界', role: 'boundary' },
      ],
      edges: [
        { from: 'server', to: 'cookie', label: '签发' },
        { from: 'cookie', to: 'boundary', label: '标志约束' },
        { from: 'xss', to: 'cookie', label: '若可读则外带' },
        { from: 'cookie', to: 'server', label: '重放请求' },
        { from: 'flags', to: 'boundary', label: '收紧可读性与传输' },
        { from: 'user', to: 'cookie', label: '本应独占' },
      ],
    },
    codeAnatomy: {
      caption: '防御结构示意：会话 Cookie 的安全标志组合',
      language: 'http',
      snippet: `Set-Cookie: sessionId=...; Path=/; Secure; HttpOnly; SameSite=Lax
# Secure   → 仅 HTTPS 发送
# HttpOnly → 文档脚本不可读该 Cookie
# SameSite → 降低跨站携带（兼防部分 CSRF）
# 另：登录、提权、改密后轮换 sessionId`,
      notes:
        '标志是结构防御，不是加密魔法。若令牌放在 localStorage，则 XSS 仍可能读到——故「存哪里」与「防 XSS」必须一起讲。',
    },
    impactDeep:
      '会话劫持的直接结果是账户接管：邮件、云盘、网银、企业后台皆可在密码未泄漏时失守。攻击者可改绑定信息以持久化控制。对多租户 SaaS，一枚管理会话可能意味着整租户数据风险。影响以机密性与完整性为主，并常成为后续勒索或诈骗的入口。',
    defendDeep:
      '会话 Cookie：Secure + HttpOnly + 合适 SameSite；短时效与滑动过期。登录与提权后强制轮换会话标识。优先短命 access token + 刷新令牌旋转。绑定设备/风险信号做异常会话撤销。全面 HTTPS。把防 XSS 视为会话安全的一部分。管理后台启用 MFA，使「只有会话」不足以完成高危操作。',
    objectives: [
      '说明「窃会话」与「窃密码」在攻击面上的差异',
      '解释 HttpOnly / Secure / SameSite 各自挡住哪类失窃',
      '把 XSS 与会话安全连成一条防御故事线',
      '列出应触发会话轮换的关键时刻（登录、改密、提权）',
    ],
  },

  'zero-day': {
    origin:
      '「零日」指防御方在厂商补丁或公开修复就绪之前，漏洞已可被利用——可用修复天数为零。本科课应把它当作风险管理概念：未知缺陷总会存在，但不能因此放弃分层防御。零日利用常昂贵且定向；对多数组织，更致命的是「已知漏洞长期不修」。用 Log4Shell 讲爆发与补丁紧急度，用 Equifax 讲漏洞运营失败。',
    stages: [
      {
        name: '缺陷存在但认知不对称',
        detail: '代码或依赖中有可触发的安全缺陷；部分人已知，广大防守方未知或无补丁。',
      },
      {
        name: '武器化与触达',
        detail:
          '有能力的对手将缺陷转化为可靠触发路径（本课不讨论具体利用链），经网络服务、文档、浏览器等入口触达。',
      },
      {
        name: '检测真空期',
        detail:
          '签名与 IOC 尚未普及；行为检测、最小权限与隔离决定爆破半径。',
      },
      {
        name: '披露、补丁与追赶',
        detail:
          'CVE/公告出现后，组织进入「盘点资产 → 优先级 → 变更窗口 → 验证」；速度决定是否从零日变成「已知未修」。',
      },
    ],
    examples: [
      {
        name: 'Log4Shell（Log4j）',
        year: '2021',
        summary:
          '广泛使用的 Java 日志库缺陷导致互联网级紧急响应。教学焦点：依赖可见性、应急补丁/缓解配置、对外暴露面盘点——强调影响面与补丁紧迫性，不讲解利用构造。',
      },
      {
        name: 'Equifax 泄露与补丁失败',
        year: '2017',
        summary:
          '在已有可用补丁的情况下，关键系统未及时修复，导致大规模身份数据泄露。常被用作「漏洞管理流程崩溃」的经典课：资产清单、扫描覆盖、变更问责比「追零日」更贴近大多数岗位。',
      },
    ],
    architecture: {
      caption: '零日与漏洞运营：从未知利用到补丁追赶的防线分层',
      nodes: [
        { id: 'flaw', label: '未知/新披露缺陷', role: 'attacker' },
        { id: 'asset', label: '暴露的应用/依赖', role: 'asset' },
        { id: 'isolate', label: '隔离 / 最小权限', role: 'boundary' },
        { id: 'detect', label: '行为检测', role: 'defender' },
        { id: 'patch', label: '补丁与变更流程', role: 'defender' },
        { id: 'sbom', label: 'SBOM / 资产清单', role: 'infra' },
      ],
      edges: [
        { from: 'flaw', to: 'asset', label: '触达尝试' },
        { from: 'asset', to: 'isolate', label: '爆破半径约束' },
        { from: 'detect', to: 'asset', label: '异常行为' },
        { from: 'sbom', to: 'patch', label: '定位受影响组件' },
        { from: 'patch', to: 'asset', label: '修复/缓解' },
      ],
    },
    codeAnatomy: {
      caption: '防御运营示意：依赖与补丁状态清单（结构示例，非利用）',
      language: 'log',
      snippet: `# 资产-依赖-修复状态（教学用假数据）
component=log4j-core  version=2.x.y  exposure=internet-facing
cve=CVE-XXXX-YYYY     severity=critical
status=PATCH_PENDING  owner=team-payments  sla_hours=24
mitigation=WAF_RULE + CONFIG_HARDENING  verify=smoke_tests_ok`,
      notes:
        '零日课的「代码解剖」应是运营可读的状态模型：知道自己跑了什么、谁负责、多久必须修。避免任何复现触发或验证攻击的步骤。',
    },
    impactDeep:
      '零日可导致正面防御（签名、简单 IOC）全面失效，造成间谍活动、勒索前置访问或大规模蠕虫式传播。Log4Shell 显示「一个传递依赖」可变成全球事件。Equifax 显示：即便不是零日，补丁拖延同样足以造成数以千万计的身份数据暴露与巨额损失。影响覆盖机密性、合规、市场信任与国家安全叙事。',
    defendDeep:
      '接受「必有未知缺陷」：最小权限、网络分段、沙箱、只读容器文件系统、出站限制。建立 SBOM 与紧急依赖响应跑表。补丁 SLA 按暴露面与 CVSS/利用活跃度分级；配置类缓解要可验证。WAF/虚拟补丁是争取时间，不是终点。桌面与浏览器自动更新。演练「从公告到全场验证」的时钟——把 Equifax 式失败当成流程反面教材。',
    objectives: [
      '用「补丁可用前天数」定义零日，并区分「已知未修」',
      '从 Log4Shell 总结依赖可见性与应急沟通要点',
      '从 Equifax 总结漏洞管理问责与资产覆盖',
      '列出零日真空期仍有效的分层控制（权限、隔离、检测）',
    ],
  },
}
