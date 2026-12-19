import type { AttackDepth } from '../lesson-depth-types.ts'

export const vulnDepth: Record<string, AttackDepth> = {
  'sql-injection': {
    origin:
      'SQL 注入来自「把不可信输入拼进查询文本」。数据库按语法解析整段字符串，数据与指令的边界消失。参数化查询存在的理由是把值限制为数据。本科要把失败定位在查询构造层：解析器看见的是一整段文本，还是先固定语法再绑定值。参数化把值限制为数据；只靠过滤「奇怪字符」无法恢复数据与指令的边界。',
    internals:
      '数据库驱动提供两种调用路径：把完整 SQL 文本交给解析器，或先准备带占位符的语句再绑定值。解析器不区分「程序员写的关键字」与「用户输入里碰巧长得像关键字的字符」。应用若用高权限账户连库，一次被改写的意图可以越过业务表边界。ORM 若仍允许原始拼接，并不能自动免疫。失败点在查询构造层，而不在「用户是否输入了奇怪字符」。检测看动态 SQL 热点、异常错误率与语句审计中的形状变化。',
    internalsAnatomy: {
      caption: '解析路径：文本 vs 绑定',
      language: 'pseudo',
      snippet: `// Unsafe shape: parser sees one concatenated string\nparse(sql_text)\n// Safe shape: prepare placeholders, bind values as data\nstmt = prepare("... WHERE name = ?")\nbind(stmt, user_value)\n# Values must not re-enter the parser as syntax`,
      notes: '只对比结构，不给出可改写条件的示例串。',
    },
    stages: [
      { name: '输入进入构造层', detail: '表单/API 值到达查询拼接点。', defenderSees: '代码审查中的拼接热点。' },
      { name: '解析器按语法理解整段文本', detail: '外部字符可能被当成语法。', defenderSees: '异常 SQL 错误、WAF 结构告警。' },
      { name: '权限放大', detail: '高权限库账户扩大可达对象。', defenderSees: '应用账户访问了非业务表。' },
      { name: '数据离开边界', detail: '读出、篡改或拖垮。', defenderSees: '异常导出量、完整性校验失败。' },
    ],
    examples: [
      { name: 'TalkTalk', year: '2015', summary: 'Web 层注入类缺陷导致客户数据外泄与监管处罚。' },
      { name: '拼接 vs 绑定对照', summary: '课堂只比较占位符结构，不演示攻击串。' },
      { name: '过度库权限放大', year: '多年', summary: '同一缺陷在高权限账户下影响面更大。' },
    ],
    architecture: {
      caption: '输入不得改写指令层',
      nodes: [
        { id: 'in', label: '不可信输入', role: 'attacker' },
        { id: 'app', label: '应用', role: 'infra' },
        { id: 'q', label: '查询构造', role: 'boundary' },
        { id: 'db', label: '数据库', role: 'asset' },
        { id: 'rev', label: '审查/ORM 规范', role: 'defender' },
      ],
      edges: [
        { from: 'in', to: 'app', label: '请求' },
        { from: 'app', to: 'q', label: '必须分离数据与指令' },
        { from: 'q', to: 'db', label: '参数化' },
        { from: 'rev', to: 'q', label: '禁止拼接' },
      ],
    },
    telemetry: [
      { source: '代码扫描', indicator: '动态 SQL / 字符串拼接', why: '失败点在构造层。' },
      { source: '应用日志', indicator: 'SQL 错误率上升', why: '解析失败常先暴露。' },
      { source: '数据库审计', indicator: '语句形状偏离基线', why: '意图被改写后的痕迹。' },
      { source: 'WAF', indicator: '查询结构异常', why: '辅助信号，不能替代参数化。' },
    ],
    detectArch: {
      caption: '缓解：参数化、最小权限、审计',
      nodes: [
        { id: 'prep', label: '预编译/ORM 绑定', role: 'defender' },
        { id: 'least', label: '最小权限库账户', role: 'defender' },
        { id: 'aud', label: '语句审计', role: 'defender' },
        { id: 'tb', label: '构造边界', role: 'boundary' },
      ],
      edges: [
        { from: 'prep', to: 'tb', label: '值不当语法' },
        { from: 'least', to: 'tb', label: '限制可达对象' },
        { from: 'aud', to: 'tb', label: '发现形状异常' },
      ],
    },
    controlFailures:
      '只做输入过滤、仍拼接 SQL；WAF 当唯一防线；应用用 dbo 级账户；ORM 逃生口未审查。',
    codeAnatomy: {
      caption: '安全结构示意',
      language: 'pseudo',
      snippet: `sql = "SELECT id FROM users WHERE name = ?"\nbind(userName)  # data only\n# Review: reject concatenated SQL text`,
      notes: '通过标准是占位符，不是过滤黑名单。',
    },
    impactDeep:
      '机密性与完整性通常先受损，可用性也可能被拖垮。一个输入点可变成监管事件。机密性与完整性通常先受损，可用性也可能被拖垮。高权限库账户会把一个输入点放大成跨表读取或篡改，并迅速变成监管与客户信任事件。',
    defendDeep:
      '默认参数化；最小权限；语句审计；审查动态 SQL。输入校验只是辅助。默认参数化或绑定，拒绝拼接 SQL 文本；库账户只授予业务所需对象；开启语句审计。输入校验与 WAF 只是辅助，不能替代构造层的边界。',
    objectives: ['解释解析器为何不区分来源', '用占位符说明数据/指令分离', '指出高权限账户的放大'],
  },

  xss: {
    origin:
      'XSS 让不可信内容在受害者浏览器里以「本站脚本」身份运行。同源策略保护的是源，而不是「这段 HTML 是否可信」。跨站脚本的关键不是「页面上出现了用户文字」，而是浏览器把未按上下文编码的数据当成该源的代码来执行。同源策略保护的是源，不会替应用判断这段 HTML 是否可信。',
    internals:
      '浏览器按源（方案+主机+端口）隔离 DOM、Cookie 与存储。页面若把未编码的外部数据插入 HTML/JS 上下文，浏览器会把它当成本站代码执行。三种常见落点：反射（请求里的数据立刻出现在响应）、存储（数据先写入再展示）、以及基于 DOM 的客户端拼接。HttpOnly 降低脚本读 Cookie 的能力，但不能阻止脚本以用户身份发请求。CSP 限制可执行脚本来源，是纵深而不是编码的替代。失败点是输出编码与上下文不匹配。',
    internalsAnatomy: {
      caption: '输出上下文决定编码',
      language: 'text',
      snippet: `context = html_body | attribute | js | url\nencode(value, context) before insert\n# Failure: one encoder reused for every context\nCSP script-src limits unexpected execution`,
      notes: '讨论编码与 CSP，不提供注入向量。',
    },
    stages: [
      { name: '不可信数据进入页面', detail: '输入被写入 HTML/脚本上下文。', defenderSees: '审查中的未编码输出。' },
      { name: '浏览器当成本站代码执行', detail: '同源权限被滥用。', defenderSees: '异常第三方脚本、CSP 违规报告。' },
      { name: '以用户身份行动', detail: '读存储或代发请求。', defenderSees: '异常会话行为。' },
      { name: '持久化或传播', detail: '存储型可影响后续访客。', defenderSees: '内容库出现异常标记。' },
    ],
    examples: [
      { name: 'Samy 蠕虫', year: '2005', summary: '存储型脚本在社交站快速扩散，说明 XSS 可自动化。' },
      { name: 'Magecart 类页面脚本', year: '多年', summary: '第三方或被改脚本窃取结账数据。' },
      { name: '英国航空相关事件讨论', year: '2018', summary: '前端脚本完整性进入董事会级风险。' },
    ],
    architecture: {
      caption: '同源边界 vs 未编码输出',
      nodes: [
        { id: 'att', label: '不可信内容', role: 'attacker' },
        { id: 'app', label: '应用输出', role: 'infra' },
        { id: 'br', label: '受害者浏览器', role: 'victim' },
        { id: 'tb', label: '同源边界', role: 'boundary' },
        { id: 'csp', label: 'CSP/编码', role: 'defender' },
        { id: 'sess', label: '会话', role: 'asset' },
      ],
      edges: [
        { from: 'att', to: 'app', label: '数据进入' },
        { from: 'app', to: 'br', label: '未编码则被执行' },
        { from: 'br', to: 'tb', label: '以本站身份' },
        { from: 'csp', to: 'app', label: '限制脚本来源' },
        { from: 'tb', to: 'sess', label: '会话暴露' },
      ],
    },
    telemetry: [
      { source: 'CSP 报告', indicator: '违规脚本源', why: '执行面被意外打开。' },
      { source: '代码扫描', indicator: '未编码输出', why: '失败点在输出。' },
      { source: '浏览器/RUM', indicator: '异常第三方脚本', why: '供应链或注入。' },
      { source: '会话', indicator: '异常 API 调用模式', why: '脚本以用户身份行动。' },
    ],
    detectArch: {
      caption: '缓解：上下文编码、CSP、HttpOnly、脚本完整性',
      nodes: [
        { id: 'enc', label: '上下文编码', role: 'defender' },
        { id: 'csp', label: 'CSP', role: 'defender' },
        { id: 'ck', label: 'HttpOnly Cookie', role: 'defender' },
        { id: 'sri', label: '第三方脚本完整性', role: 'defender' },
        { id: 'tb', label: '输出边界', role: 'boundary' },
      ],
      edges: [
        { from: 'enc', to: 'tb', label: '数据不当代码' },
        { from: 'csp', to: 'tb', label: '限制执行源' },
        { from: 'ck', to: 'tb', label: '降低 Cookie 可读' },
        { from: 'sri', to: 'tb', label: '发现脚本被改' },
      ],
    },
    controlFailures:
      '只过滤输入不编码输出；CSP 使用过宽的 unsafe 策略；第三方脚本无完整性；以为 HttpOnly 能防住所有 XSS 后果。',
    codeAnatomy: {
      caption: 'CSP 与 Cookie 标志（防御配置）',
      language: 'http',
      snippet: `Content-Security-Policy: script-src 'self'\nSet-Cookie: sid=…; HttpOnly; Secure; SameSite=Lax\n# Encoding still required; CSP is a safety net`,
      notes: '配置示意，不是绕过指南。',
    },
    impactDeep:
      '会话被盗、页面被改、用户被重定向。存储型可影响大量访客。脚本以本站身份运行后，可代发请求、改写页面或把用户导向其他站点。存储型落点会让后续访客在打开正常页面时重复受害。',
    defendDeep:
      '按上下文编码；CSP 作安全网；HttpOnly/Secure；审查第三方脚本。按 HTML、属性、脚本与 URL 等上下文分别编码；CSP 作为执行安全网；Cookie 使用 HttpOnly；第三方脚本纳入完整性与允许列表。',
    objectives: ['说明同源策略保护的是源', '指出编码必须匹配上下文', '解释 CSP 的角色'],
  },

  csrf: {
    origin:
      'CSRF 利用浏览器「向某站自动附带该站 Cookie」的规则，诱导已登录用户发出非本意的状态改变请求。跨站请求伪造利用的是浏览器自动附带 Cookie 的规则：请求可以从别的页面发起，服务端若只看见有效会话，就会把跨站动作当成用户意图。意图证明必须另有令牌或同等机制。',
    internals:
      'Cookie 的默认行为是：浏览器向目标站发请求时附带该站 Cookie，即使请求由另一站点的页面发起。若服务端仅凭 Cookie 判断「这是用户本人」，就会把跨站发起的请求当成用户意图。SameSite 限制跨站携带；反 CSRF 令牌要求请求证明「来自本站页面」。敏感操作再认证进一步抬高门槛。失败点是把「浏览器自动带上的会话」等同于「用户刚刚点击了本站按钮」。GET 若改变状态，会让预取与图片标签也能触发动作。',
    internalsAnatomy: {
      caption: 'Cookie 自动携带 vs 意图证明',
      language: 'http',
      snippet: `Browser sends Cookie to bank.example even if request started elsewhere\nServer must also check anti-CSRF token or SameSite + custom header\n# Failure: Cookie alone == user intent`,
      notes: '讨论浏览器规则与服务端校验，不提供跨站页面写法。',
    },
    stages: [
      { name: '用户已登录目标站', detail: '会话 Cookie 有效。', defenderSees: '正常会话建立，尚无异常。' },
      { name: '浏览器被诱导发出请求', detail: '另一页面触发对目标站的请求。', defenderSees: 'Referer/Origin 异常、缺少令牌。' },
      { name: '服务端误认意图', detail: '仅凭 Cookie 执行状态改变。', defenderSees: '无对应 UI 点击的状态变更。' },
      { name: '账户或资金变化', detail: '改密、转账、改设置。', defenderSees: '用户否认操作的工单。' },
    ],
    examples: [
      { name: '早期路由器/论坛 CSRF', year: '2000s', summary: '推动反 CSRF 令牌成为框架默认。' },
      { name: '状态改变的 GET', year: '多年', summary: '说明安全方法不应改状态。' },
      { name: 'SameSite 部署讨论', year: '2010s+', summary: '浏览器默认收紧跨站 Cookie。' },
    ],
    architecture: {
      caption: '自动携带的会话 vs 意图',
      nodes: [
        { id: 'user', label: '已登录用户', role: 'victim' },
        { id: 'evil', label: '其他站点页面', role: 'attacker' },
        { id: 'br', label: '浏览器', role: 'infra' },
        { id: 'app', label: '目标应用', role: 'asset' },
        { id: 'tb', label: '意图边界', role: 'boundary' },
        { id: 'tok', label: '令牌/SameSite', role: 'defender' },
      ],
      edges: [
        { from: 'user', to: 'br', label: '持有会话' },
        { from: 'evil', to: 'br', label: '触发请求' },
        { from: 'br', to: 'app', label: '自动附带 Cookie' },
        { from: 'tok', to: 'tb', label: '要求意图证明' },
      ],
    },
    telemetry: [
      { source: '应用', indicator: '状态改变请求缺少令牌', why: '意图证明缺失。' },
      { source: '应用', indicator: 'Origin/Referer 异常', why: '请求发起上下文不对。' },
      { source: '业务', indicator: '用户否认的设置变更', why: 'CSRF 的业务症状。' },
      { source: '框架日志', indicator: 'SameSite 拒绝计数', why: '浏览器控制是否生效。' },
    ],
    detectArch: {
      caption: '缓解：令牌、SameSite、敏感操作再认证',
      nodes: [
        { id: 'tok', label: '反 CSRF 令牌', role: 'defender' },
        { id: 'ss', label: 'SameSite Cookie', role: 'defender' },
        { id: 're', label: '敏感操作再认证', role: 'defender' },
        { id: 'tb', label: '意图边界', role: 'boundary' },
      ],
      edges: [
        { from: 'tok', to: 'tb', label: '证明来自本站页' },
        { from: 'ss', to: 'tb', label: '限制跨站携带' },
        { from: 're', to: 'tb', label: '抬高门槛' },
      ],
    },
    controlFailures:
      '令牌可预测或未绑定会话；只检查 Referer 且可被省略；GET 仍能改状态；API 用 Cookie 却无自定义头要求。',
    codeAnatomy: {
      caption: '防御配置示意',
      language: 'http',
      snippet: `Set-Cookie: sid=…; SameSite=Lax; Secure\n# State-changing POST requires anti-CSRF token bound to session\n# Sensitive change requires recent re-auth`,
      notes: '服务端校验意图，不只看 Cookie。',
    },
    impactDeep:
      '以受害者身份完成非本意操作：改密、转账、改权限。受害者在不知情时完成改密、转账或改权限。因为请求带着真实会话，业务日志看起来像「用户自己做的」，调查必须回头看令牌与发起上下文。',
    defendDeep:
      '反 CSRF 令牌；SameSite；状态改变不用 GET；敏感操作再认证。状态改变请求校验与会话绑定的意图令牌，Cookie 设置合适的 SameSite，敏感操作再认证，并禁止用 GET 改变状态。',
    objectives: ['解释 Cookie 自动携带规则', '说明令牌如何证明意图', '指出 GET 改状态的问题'],
  },

  clickjacking: {
    origin:
      '点击劫持用透明或伪装层，让用户以为点的是可见控件，实际点到被嵌入的真实页面。点击劫持把「看见的控件」和「实际点到的控件」拆开。浏览器默认允许页面被嵌入框架；若敏感页没有拒绝被框住，用户的点击坐标可以落到另一源的真实按钮上。',
    internals:
      '浏览器允许页面被放入框架，以便门户与小组件。若目标站未声明「禁止被嵌入」，攻击页可以把真实按钮透明叠在诱饵 UI 上。用户的点击坐标落在真实控件上。X-Frame-Options 与 CSP frame-ancestors 让目标站拒绝被框住。失败点是敏感操作 UI 可被第三方页面嵌入，且操作缺少二次确认。检测看响应头与异常的跨站框架加载。',
    internalsAnatomy: {
      caption: '框架祖先策略',
      language: 'http',
      snippet: `Content-Security-Policy: frame-ancestors 'none'\n# or X-Frame-Options: DENY\n# Failure: sensitive UI renders inside unexpected parent frame`,
      notes: '防御头配置，不提供叠层页面。',
    },
    stages: [
      { name: '目标页可被嵌入', detail: '缺少框架祖先限制。', defenderSees: '扫描发现缺少防护头。' },
      { name: '诱饵 UI 覆盖', detail: '用户看到无害界面。', defenderSees: '通常难以从服务端直接看见。' },
      { name: '点击落到真实控件', detail: '已登录会话执行动作。', defenderSees: '无对应本站导航的状态改变。' },
      { name: '业务后果', detail: '关注、授权、转账等。', defenderSees: '用户否认操作。' },
    ],
    examples: [
      { name: '早期点赞劫持演示', year: '2000s', summary: '推动框架防护头普及。' },
      { name: '授权按钮叠加', year: '多年', summary: 'OAuth 确认页若可被框住则风险高。' },
      { name: '移动 WebView 嵌入', year: '多年', summary: '应用内浏览器同样需要框架策略。' },
    ],
    architecture: {
      caption: '可见 UI vs 真实控件',
      nodes: [
        { id: 'user', label: '用户', role: 'victim' },
        { id: 'decoy', label: '诱饵页', role: 'attacker' },
        { id: 'real', label: '真实敏感页', role: 'asset' },
        { id: 'tb', label: '嵌入边界', role: 'boundary' },
        { id: 'hdr', label: 'frame-ancestors', role: 'defender' },
      ],
      edges: [
        { from: 'decoy', to: 'real', label: '尝试嵌入' },
        { from: 'user', to: 'decoy', label: '点击可见控件' },
        { from: 'hdr', to: 'tb', label: '拒绝被框住' },
      ],
    },
    telemetry: [
      { source: '安全扫描', indicator: '缺少 frame-ancestors', why: '嵌入边界未关闭。' },
      { source: 'CDN/源站', indicator: '敏感路径被跨站框加载', why: '异常嵌入。' },
      { source: '业务', indicator: '用户否认的一键操作', why: '点击含义被偷换。' },
      { source: '浏览器', indicator: '框架被拦截的报告', why: '策略是否生效。' },
    ],
    detectArch: {
      caption: '缓解：禁止嵌入 + 敏感操作确认 + 响应头扫描',
      nodes: [
        { id: 'hdr', label: 'frame-ancestors', role: 'defender' },
        { id: 'cfm', label: '敏感操作确认', role: 'defender' },
        { id: 'scan', label: '敏感路径头扫描', role: 'defender' },
        { id: 'tb', label: '嵌入边界', role: 'boundary' },
      ],
      edges: [
        { from: 'hdr', to: 'tb', label: '拒绝第三方框架' },
        { from: 'cfm', to: 'tb', label: '即使误点也需确认' },
        { from: 'scan', to: 'tb', label: '发现遗漏路径' },
      ],
    },
    controlFailures:
      '只在首页加头、敏感路径遗漏；允许任意祖先嵌入；一键操作无确认。只在首页加框架限制、授权与设置路径遗漏；允许任意祖先嵌入；一键操作没有确认；扫描不覆盖移动 WebView 入口。',
    codeAnatomy: {
      caption: '响应头检查（示意）',
      language: 'http',
      snippet: `GET /settings/security\nContent-Security-Policy: frame-ancestors 'none'\n# Scan all sensitive routes, not only homepage`,
      notes: '检查敏感路径是否同样受保护。',
    },
    impactDeep:
      '用户在不知情下完成关注、授权或破坏性操作。用户在不知情下完成关注、授权、改设置或资金相关确认。因为会话是真实的，事后只能从「没有本站导航却发生状态改变」与用户否认来还原。',
    defendDeep:
      '全站敏感路径设置框架限制；关键操作二次确认；扫描响应头。在全部敏感路径声明禁止被嵌入，而不是只改首页；关键操作增加确认步骤；用扫描核对响应头是否覆盖授权与设置页。',
    objectives: ['说明框架嵌入的默认能力', '解释 frame-ancestors 的作用', '指出敏感路径遗漏'],
  },

  'session-hijacking': {
    origin:
      '会话劫持窃取「已登录」证明（Cookie 或令牌）并重放，从而不必知道口令。会话劫持针对的是「已经登录」的证明：Cookie 或令牌一旦被复制，持有者不必知道口令。本科把它读成 bearer 语义：出示即有效，除非吊销、过期或升级认证。',
    internals:
      '登录成功后，服务器签发会话标识，后续请求凭此识别主体。会话的安全取决于：传输是否加密、Cookie 标志、寿命、是否绑定设备/网络特征、权限变更时是否轮换。XSS、恶意软件或路径观察都可能让标识离开合法浏览器。失败点是把长期有效、可复制的 bearer 令牌当作不可转移的身份。吊销列表、短寿命与刷新轮换是会话层控制。刷新令牌若同样可复制且寿命过长，吊销访问令牌并不能单独结束事件。权限变更、口令重置与发现窃取器时，必须让旧会话集合整体失效。',
    internalsAnatomy: {
      caption: '会话作为可复制证明',
      language: 'text',
      snippet: `session_id is a bearer secret\nvalid = presented AND not_revoked AND not_expired\n# Failure: copied id accepted from new device without step-up`,
      notes: '讨论 bearer 语义与吊销，不讨论如何窃取。',
    },
    stages: [
      { name: '合法会话建立', detail: '用户完成认证。', defenderSees: '正常登录与设备基线。' },
      { name: '标识离开合法端', detail: '经脚本、恶意软件或路径泄露。', defenderSees: 'XSS/恶意软件告警。' },
      { name: '标识被重放', detail: '另一客户端出示同一会话。', defenderSees: '新设备无新鲜认证的成功。' },
      { name: '权限被使用', detail: '以用户身份操作。', defenderSees: '异常数据访问。' },
    ],
    examples: [
      { name: '咖啡馆明文会话史', year: '早期', summary: '推动全面 HTTPS 与 Secure Cookie。' },
      { name: 'XSS 窃取会话', year: '多年', summary: '脚本读取可访问的 Cookie。' },
      { name: '窃取器重放 Cookie', year: '2020s', summary: '本机秘密存储被读后会话被滥用。' },
    ],
    architecture: {
      caption: '会话标识的签发与重放',
      nodes: [
        { id: 'user', label: '合法用户', role: 'victim' },
        { id: 'idp', label: '会话签发', role: 'infra' },
        { id: 'att', label: '持有复制标识者', role: 'attacker' },
        { id: 'app', label: '应用', role: 'asset' },
        { id: 'tb', label: '会话边界', role: 'boundary' },
        { id: 'rev', label: '吊销/绑定', role: 'defender' },
      ],
      edges: [
        { from: 'idp', to: 'user', label: '签发' },
        { from: 'user', to: 'att', label: '标识泄露' },
        { from: 'att', to: 'app', label: '重放' },
        { from: 'rev', to: 'tb', label: '拒绝已泄露会话' },
      ],
    },
    telemetry: [
      { source: 'IdP', indicator: '同一会话出现在新设备', why: '重放的直接信号。' },
      { source: '应用', indicator: '权限变更后旧会话仍有效', why: '轮换缺失。' },
      { source: '终端', indicator: 'XSS 或窃取器告警', why: '泄露源头。' },
      { source: '网络', indicator: '会话 Cookie 走明文', why: '传输失败点。' },
    ],
    detectArch: {
      caption: '缓解：安全 Cookie、短寿命、绑定、吊销',
      nodes: [
        { id: 'flg', label: 'Secure/HttpOnly/SameSite', role: 'defender' },
        { id: 'ttl', label: '短寿命+轮换', role: 'defender' },
        { id: 'bind', label: '设备绑定/再认证', role: 'defender' },
        { id: 'rev', label: '全局吊销', role: 'defender' },
        { id: 'tb', label: '会话边界', role: 'boundary' },
      ],
      edges: [
        { from: 'flg', to: 'tb', label: '减少窃取面' },
        { from: 'ttl', to: 'tb', label: '缩短有效窗口' },
        { from: 'bind', to: 'tb', label: '提高重放成本' },
        { from: 'rev', to: 'tb', label: '事件后失效' },
      ],
    },
    controlFailures:
      '会话永不过期；改密不吊销旧会话；Cookie 缺 Secure；发现窃取器只改一个网站密码。',
    codeAnatomy: {
      caption: '会话事件日志（示意）',
      language: 'log',
      snippet: `session=… user=jdoe device=known\nsession=… user=jdoe device=new mfa=not_repeated\n# Step-up or revoke`,
      notes: '新设备复用会话应触发升级认证或吊销。',
    },
    impactDeep:
      '无需口令即可接管账户。与 XSS、窃取器、中间人经常串联。无需口令即可接管账户，并常与 XSS、窃取器或路径观察串联。用户改密后若旧会话仍有效，接管可以继续。',
    defendDeep:
      '安全 Cookie 标志；短寿命与轮换；权限变更吊销；敏感操作再认证。Cookie 使用 Secure、HttpOnly 与合适的 SameSite；缩短寿命并在权限变更时轮换；新设备复用会话时升级认证；事件后全局吊销。',
    objectives: ['解释 bearer 会话的可复制性', '列举 Cookie 标志的作用', '说明改密必须吊销会话'],
  },

  'zero-day': {
    origin:
      '零日指缺陷已被利用而厂商与大多数防御者尚未有补丁的窗口。「零」是可用的修补天数，不是神秘属性。零日描述的是修补窗口：缺陷已被利用，而厂商或大多数防御者尚未部署补丁。「零」指可用的修补天数，不是缺陷的神秘属性。补丁发布后仍长期不部署，属于滞后窗口，控制手段相似但不再叫零日。',
    internals:
      '软件缺陷存在于解析器、内存管理、权限检查等组件。正常发布流程是发现 → 修补 → 部署。零日窗口里，签名与已知 CVE 检测往往失效，因为没有特征。防御依赖：缩小暴露面、最小权限、行为检测、网络分段与快速补丁管道（补丁一旦发布）。失败点是把「尚未公开」理解成「不会发生」，以及补丁发布后仍长期不部署——后者已不再是零日，但仍重复同样的窗口错误。',
    internalsAnatomy: {
      caption: '漏洞生命周期',
      language: 'text',
      snippet: `states: unknown -> known_no_patch -> patch_available -> patch_deployed\n# Zero-day window: unknown or known_no_patch with active abuse\n# After patch: remaining risk is deployment lag, not "zero-day"`,
      notes: '区分窗口类型，不讨论如何利用具体缺陷。',
    },
    stages: [
      { name: '缺陷存在于组件', detail: '解析或权限逻辑有错误。', defenderSees: '通常不可见，直到行为异常。' },
      { name: '窗口内被利用', detail: '尚无补丁或无人知晓。', defenderSees: '异常崩溃、异常子进程、罕见行为。' },
      { name: '披露与补丁', detail: '厂商发布修复与检测。', defenderSees: 'CVE 通告、特征更新。' },
      { name: '部署滞后', detail: '未打补丁的系统继续暴露。', defenderSees: '资产扫描中的缺失补丁。' },
    ],
    examples: [
      { name: 'Log4Shell 窗口', year: '2021', summary: '广泛组件缺陷推动紧急盘点与补丁，教训是依赖可见性。' },
      { name: 'Equifax 补丁失败', year: '2017', summary: '已知缺陷未及时修补导致大规模泄露。' },
      { name: '浏览器零日竞赛', year: '多年', summary: '说明行为检测与站点隔离的价值。' },
    ],
    architecture: {
      caption: '暴露面 × 窗口 × 权限',
      nodes: [
        { id: 'comp', label: '有缺陷组件', role: 'asset' },
        { id: 'att', label: '窗口内滥用者', role: 'attacker' },
        { id: 'tb', label: '暴露/权限边界', role: 'boundary' },
        { id: 'beh', label: '行为检测', role: 'defender' },
        { id: 'patch', label: '补丁管道', role: 'defender' },
        { id: 'seg', label: '隔离', role: 'defender' },
      ],
      edges: [
        { from: 'att', to: 'comp', label: '触及缺陷' },
        { from: 'comp', to: 'tb', label: '若暴露且高权限则放大' },
        { from: 'beh', to: 'tb', label: '无特征时看行为' },
        { from: 'patch', to: 'comp', label: '关闭窗口' },
        { from: 'seg', to: 'tb', label: '限制影响' },
      ],
    },
    telemetry: [
      { source: 'EDR', indicator: '异常子进程或内存行为', why: '无签名时的主要信号。' },
      { source: '资产', indicator: '组件版本与暴露面', why: '窗口期要先知道谁在跑。' },
      { source: '崩溃/错误', indicator: '解析器异常聚集', why: '缺陷被触及的副作用。' },
      { source: '补丁系统', indicator: '发布后仍未部署', why: '滞后窗口。' },
    ],
    detectArch: {
      caption: '缓解：库存、最小权限、行为检测、快速部署',
      nodes: [
        { id: 'sbom', label: '组件库存', role: 'defender' },
        { id: 'least', label: '最小权限/隔离', role: 'defender' },
        { id: 'beh', label: '行为检测', role: 'defender' },
        { id: 'pipe', label: '补丁管道', role: 'defender' },
        { id: 'tb', label: '暴露边界', role: 'boundary' },
      ],
      edges: [
        { from: 'sbom', to: 'tb', label: '知道谁暴露' },
        { from: 'least', to: 'tb', label: '限制放大' },
        { from: 'beh', to: 'tb', label: '窗口内发现' },
        { from: 'pipe', to: 'tb', label: '尽快关闭' },
      ],
    },
    controlFailures:
      '没有组件库存，通告来了不知道谁受影响；服务以高权限运行；补丁 SLA 过长；只依赖签名检测。',
    codeAnatomy: {
      caption: '生命周期与库存（示意）',
      language: 'log',
      snippet: `component=parser-lib version=old exposed=true\ncve=published patch=available deployed=false\nedr behavior=unexpected_child severity=high`,
      notes: '把版本、暴露、部署与行为放在一张表。',
    },
    impactDeep:
      '可绕过基于特征的防御，造成高影响失陷。补丁发布后的滞后会重复伤害。基于特征的检测在窗口内往往失效，高权限或广泛部署的组件一旦被触及，影响面迅速扩大。库存不清时，组织甚至无法回答自己是否暴露。',
    defendDeep:
      '库存与暴露面管理；最小权限与隔离；行为检测；快速补丁管道。先有组件库存与暴露面，再谈紧急响应；服务以最小权限运行并隔离；窗口内依靠行为检测；补丁发布后按 SLA 部署并验证。',
    objectives: ['定义零日窗口', '区分未知缺陷与补丁滞后', '说明库存为何是第一控制'],
  },
}
