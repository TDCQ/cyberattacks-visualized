import type { CareerDepth } from '../lesson-depth-types.ts'

export const vulnCareer: Record<string, CareerDepth> = {
  "sql-injection": {
    "prerequisites": [
      {
        "topic": "应用身份：数据库账户权限与查询绑定",
        "why": "注入是否能读到跨对象数据，取决于解析器是否把输入当指令，以及库账户权限有多大。"
      },
      {
        "topic": "查询构造与绑定",
        "why": "值必须作为数据绑定，不能进入语法。"
      },
      {
        "topic": "数据库账户权限",
        "why": "应用账户决定一次失败能碰到哪些对象。"
      },
      {
        "topic": "语句审计",
        "why": "形状偏离基线是检测面。"
      }
    ],
    "analyst": {
      "artifacts": [
        "动态 SQL 扫描结果",
        "应用错误率",
        "数据库审计",
        "WAF 结构告警"
      ],
      "howToRead": "先确认构造层是否拼接文本，再看错误与审计中语句形状是否偏离，最后看应用账户是否读了非业务对象。",
      "triage": [
        "代码是否使用绑定？",
        "错误是否突然增多？",
        "审计中是否出现非预期对象？",
        "应用账户权限是否过大？"
      ],
      "falsePositives": "发布新报表或 ORM 升级也会改变语句形状。要对照发布单。",
      "sample": {
        "caption": "语句形状（消毒）",
        "language": "log",
        "snippet": "app db_errors=spike\naudit query_shape=unexpected objects=non_business\naccount_priv=high",
        "notes": "错误尖峰 + 非业务对象 + 高权限，升级应用安全与响应。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定错误、审计与发布状态，并留下可复核记录。",
        "evidence": "应用日志、数据库审计。"
      },
      {
        "phase": "contain",
        "action": "限制该入口或账户，保护数据，并留下可复核记录。",
        "evidence": "入口限制、账户降权。"
      },
      {
        "phase": "eradicate",
        "action": "修复构造层并审查同类拼接点，并留下可复核记录。",
        "evidence": "代码修复与扫描。"
      },
      {
        "phase": "recover",
        "action": "恢复服务，评估数据是否越界，并留下可复核记录。",
        "evidence": "数据访问评估。、时间线。"
      }
    ],
    "lab": {
      "title": "识别非绑定查询的日志后果",
      "brief": "根据审计判断是否升级。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "release=none query_shape=changed objects=hr_table app_role=app_reader",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "指出越权对象。",
        "写出新报表发布造成误报的条件。",
        "映射到注入类公开分类的防御含义：参数化与最小权限。"
      ],
      "techniqueMap": "公开分类可对照注入；防御是绑定、最小权限与审计。"
    },
    "roles": {
      "soc": "把数据库错误尖峰与审计形状关联。",
      "ir": "评估是否已有数据越界。",
      "appsec": "定位拼接点并改为绑定，审查账户权限。"
    },
    "interview": [
      {
        "prompt": "为什么过滤特殊字符不能代替绑定？",
        "expected": "解析器按语法阅读整段文本；只有参数绑定能把用户值留在数据位置。拼接字符串会让输入改变语句结构。"
      },
      {
        "prompt": "应用账户权限如何改变事件等级？",
        "expected": "数据库账户若权限过高，单一查询入口会被放大成跨对象读取或篡改；应用安全要同时收紧语句与库权限。"
      }
    ]
  },
  "xss": {
    "prerequisites": [
      {
        "topic": "浏览器同源策略与会话 Cookie 标志",
        "why": "脚本以本站身份运行后，能否带走会话取决于输出上下文、CSP 与 Cookie 是否可被脚本读取。"
      },
      {
        "topic": "输出上下文与编码",
        "why": "HTML、属性、脚本、URL 需要不同编码。"
      },
      {
        "topic": "同源策略",
        "why": "脚本以本站身份运行才能碰到该源的会话与 DOM。"
      },
      {
        "topic": "CSP 与 Cookie 标志",
        "why": "纵深控制，不能替代编码。"
      }
    ],
    "analyst": {
      "artifacts": [
        "未编码输出的代码审查/扫描",
        "CSP 违规报告",
        "异常第三方脚本",
        "会话异常调用"
      ],
      "howToRead": "先定位输出上下文，再看 CSP 是否报告未知脚本源，最后看是否出现以用户身份的异常 API 调用。",
      "triage": [
        "输出是否按上下文编码？",
        "CSP 是否过宽？",
        "是否有新的第三方脚本？",
        "是否出现用户否认的操作？"
      ],
      "falsePositives": "合法分析脚本或标签管理也会触发 CSP。要对照允许列表。",
      "sample": {
        "caption": "CSP 与输出（消毒）",
        "language": "log",
        "snippet": "csp_report blocked_src=unknown\npage output_encoding=missing\nsession api_calls=unusual",
        "notes": "未知脚本源 + 缺编码 + 异常调用，升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定页面、脚本源与受影响会话，并留下可复核记录。",
        "evidence": "CSP、代理、应用日志。"
      },
      {
        "phase": "contain",
        "action": "下线或修补该输出点，吊销可疑会话，并留下可复核记录。",
        "evidence": "发布回滚、吊销。"
      },
      {
        "phase": "eradicate",
        "action": "补编码与 CSP，清除存储的恶意内容。",
        "evidence": "修复与内容清理。"
      },
      {
        "phase": "recover",
        "action": "恢复页面，验证扫描不再报该点，并留下可复核记录。",
        "evidence": "回归检查。、时间线。"
      }
    ],
    "lab": {
      "title": "判断 CSP 报告是否要升级",
      "brief": "对照允许列表。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "blocked=analytics_vendor_on_allowlist\nblocked=unknown_host_not_on_allowlist",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明哪条更应升级。",
        "写出标签管理更新造成误报的条件。",
        "映射到跨站脚本类公开分类的防御含义。"
      ],
      "techniqueMap": "公开分类可对照跨站脚本；防御是上下文编码与 CSP。"
    },
    "roles": {
      "soc": "分诊 CSP 报告并核对允许列表。",
      "ir": "若会话被盗，定接管范围。",
      "appsec": "修复输出编码，收紧 CSP，审查第三方脚本。"
    },
    "interview": [
      {
        "prompt": "同源策略为什么不能阻止 XSS？",
        "expected": "同源策略保护的是源之间的隔离；一旦脚本以本站身份运行，它就站在源的内侧，可以借用用户已有会话发请求。"
      },
      {
        "prompt": "HttpOnly 能解决全部后果吗？",
        "expected": "HttpOnly 降低脚本读取 Cookie，但不能阻止脚本以用户身份向本站 API 发请求，所以还要输出编码与 CSP。"
      }
    ]
  },
  "csrf": {
    "prerequisites": [
      {
        "topic": "身份会话：Cookie 自动携带与意图证明",
        "why": "浏览器会自动附带已登录证明；服务端若只认 Cookie、不验证意图，就会执行非本意请求。"
      },
      {
        "topic": "Cookie 自动携带",
        "why": "浏览器会向目标站附带该站会话。"
      },
      {
        "topic": "意图证明",
        "why": "令牌或同等机制证明请求来自本站页面。"
      },
      {
        "topic": "安全方法",
        "why": "GET 不应改变状态。"
      }
    ],
    "analyst": {
      "artifacts": [
        "缺少意图令牌的状态改变",
        "Origin/Referer",
        "用户否认的操作",
        "SameSite 拒绝计数"
      ],
      "howToRead": "状态改变请求若只有会话、没有意图证明，且发起上下文异常，按 CSRF 分诊。业务日志看起来像用户自己操作，所以更要看令牌字段。",
      "triage": [
        "请求是否改变状态？",
        "是否有绑定会话的令牌？",
        "Origin 是否本站？",
        "用户是否否认？"
      ],
      "falsePositives": "部分隐私设置会去掉 Referer。不能只靠 Referer，令牌缺失更关键。",
      "sample": {
        "caption": "意图字段（消毒）",
        "language": "log",
        "snippet": "POST /settings/email session=valid csrf_token=missing origin=other_site",
        "notes": "有会话无令牌且来源异常，升级并回滚变更。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定请求、令牌与变更结果，并留下可复核记录。",
        "evidence": "应用日志。、时间线。"
      },
      {
        "phase": "contain",
        "action": "回滚未授权变更，必要时吊销会话，并留下可复核记录。",
        "evidence": "回滚记录。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "修复令牌校验，禁止 GET 改状态。",
        "evidence": "代码与配置。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复用户设置，确认框架默认开启防护。",
        "evidence": "回归。、时间线。"
      }
    ],
    "lab": {
      "title": "检查状态改变请求的意图字段",
      "brief": "判断该请求是否应被拒绝。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "method=POST session=ok anti_csrf=absent samesite=None",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明拒绝理由。",
        "写出 Referer 缺失但令牌有效时不应误报的条件。",
        "映射到跨站请求伪造类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照跨站请求伪造；防御是意图令牌与 SameSite。"
    },
    "roles": {
      "soc": "把无令牌的状态改变升级。",
      "ir": "回滚用户否认的变更。",
      "appsec": "确保框架默认校验意图，API 不单靠 Cookie。"
    },
    "interview": [
      {
        "prompt": "为什么有会话仍可能不是用户意图？",
        "expected": "浏览器会自动附带 Cookie，跨站页面也能触发带会话的请求；服务端必须另外验证这是不是用户的本意。"
      },
      {
        "prompt": "只检查 Referer 有什么问题？",
        "expected": "Referer 可能缺失或不可靠；应以绑定会话的意图令牌与安全方法约束为主，而不是只看跳转来源。"
      }
    ]
  },
  "clickjacking": {
    "prerequisites": [
      {
        "topic": "浏览器框架嵌入与敏感操作的再次认证",
        "why": "可见层与实际控件可被拆开；高风险动作若不再确认身份意图，点击含义就会被偷换。"
      },
      {
        "topic": "框架嵌入默认能力",
        "why": "页面默认可被放入他人框架。"
      },
      {
        "topic": "frame-ancestors / 同类头",
        "why": "目标站必须声明谁可以嵌入。"
      },
      {
        "topic": "敏感操作确认",
        "why": "即使误点，高风险动作也应再确认。"
      }
    ],
    "analyst": {
      "artifacts": [
        "敏感路径响应头",
        "跨站框架加载",
        "用户否认的一键操作",
        "扫描结果"
      ],
      "howToRead": "先扫敏感路径是否都有嵌入限制，再看是否出现无本站导航的状态改变，最后听用户是否否认。",
      "triage": [
        "设置/授权页是否缺少限制头？",
        "是否只有首页加了头？",
        "操作是否一键完成？",
        "用户是否否认？"
      ],
      "falsePositives": "合法门户会嵌入允许的内部页。要对照 frame-ancestors 允许列表。",
      "sample": {
        "caption": "响应头（消毒）",
        "language": "log",
        "snippet": "GET /oauth/consent frame_ancestors=missing\nGET /home frame_ancestors=none",
        "notes": "授权页缺限制而首页有，按缺陷升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定受影响路径与可疑操作，并留下可复核记录。",
        "evidence": "扫描、应用日志。"
      },
      {
        "phase": "contain",
        "action": "临时下线或加强确认，防止继续误点，并留下可复核记录。",
        "evidence": "变更记录。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "补齐所有敏感路径的嵌入限制，并留下可复核记录。",
        "evidence": "头配置验证。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复页面，回访否认操作的用户，并留下可复核记录。",
        "evidence": "用户确认。、时间线。"
      }
    ],
    "lab": {
      "title": "扫描敏感路径的嵌入头",
      "brief": "找出遗漏。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "paths / /settings /oauth/consent\nheaders present, missing, missing",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "列出必须补头的路径。",
        "写出合法门户嵌入造成误报的条件。",
        "映射到界面伪装/点击劫持类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照点击劫持；防御是禁止嵌入与二次确认。"
    },
    "roles": {
      "soc": "把敏感路径缺头升级为应用缺陷。",
      "ir": "处理用户否认的授权或设置变更。",
      "appsec": "在全部敏感路径设置嵌入限制并加确认。"
    },
    "interview": [
      {
        "prompt": "为什么只给首页加头不够？",
        "expected": "攻击针对的是授权、转账、设置等敏感页；只给首页加防护保护不了真正会被偷换点击的页面。"
      },
      {
        "prompt": "二次确认如何降低损失？",
        "expected": "即使点击含义被透明层偷换，高风险动作仍应再次明确同意或再认证，让「点了一下」不足以完成授权。"
      }
    ]
  },
  "session-hijacking": {
    "prerequisites": [
      {
        "topic": "TLS 传输中的会话证明与身份吊销",
        "why": "会话标识是可出示的登录证明；传输保护不足或吊销缺失时，复制即可冒充，不必知道口令。"
      },
      {
        "topic": "会话是可出示的证明",
        "why": "出示有效标识即可被当成该主体。"
      },
      {
        "topic": "Cookie 标志与传输",
        "why": "Secure/HttpOnly 等降低窃取面。"
      },
      {
        "topic": "吊销与轮换",
        "why": "改密或权限变更后旧会话必须失效。"
      }
    ],
    "analyst": {
      "artifacts": [
        "同一会话的新设备",
        "Cookie 标志配置",
        "改密后旧会话",
        "XSS 或窃取器告警"
      ],
      "howToRead": "先确认会话是否在未受保护的传输或日志中暴露，再看同一会话是否从新设备或不可能旅行位置被使用，最后核对吊销是否真正生效。",
      "triage": [
        "会话是否出现在新设备？",
        "是否完成再认证？",
        "Cookie 是否缺 Secure？",
        "改密后旧会话是否被吊销？"
      ],
      "falsePositives": "用户自己换浏览器配置也可能看起来像新设备。要结合风险信号与再认证结果。",
      "sample": {
        "caption": "会话复用（消毒）",
        "language": "log",
        "snippet": "session=abc device=new mfa_stepup=false\npassword_change=yesterday old_sessions=still_valid",
        "notes": "新设备无再认证，且改密未吊销，两项都是控制失败。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定会话、设备与变更记录，并留下可复核记录。",
        "evidence": "IdP、应用会话存储。"
      },
      {
        "phase": "contain",
        "action": "全局吊销该用户会话，并留下可复核记录。",
        "evidence": "吊销记录。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "修复标志与轮换逻辑，查窃取源头，并留下可复核记录。",
        "evidence": "配置与源头调查。"
      },
      {
        "phase": "recover",
        "action": "用户重新认证，确认旧会话失效，并留下可复核记录。",
        "evidence": "会话清单。、时间线。"
      }
    ],
    "lab": {
      "title": "判断会话是否应再认证",
      "brief": "阅读样例。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "session reuse device=new stepup=missing risk=high",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "写出应采取的会话动作。",
        "写出用户本人换设备且已再认证时的关闭条件。",
        "映射到会话劫持类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照会话劫持；防御是吊销、短寿命与再认证。"
    },
    "roles": {
      "soc": "对新设备复用会话升级并建议吊销。",
      "ir": "查窃取源头并确认吊销完成。",
      "appsec": "落实 Cookie 标志、轮换与全局注销。"
    },
    "interview": [
      {
        "prompt": "为什么改密后还要吊销会话？",
        "expected": "攻击者可能持有旧会话标识；口令已经修改也不影响重放，除非服务端吊销该会话并轮换签发秘密。"
      },
      {
        "prompt": "bearer 会话的核心风险是什么？",
        "expected": "会话机制的设计是「谁出示证明谁被信任」，因此复制证明等于接管，检测要看不可能旅行与设备突变。"
      }
    ]
  },
  "zero-day": {
    "prerequisites": [
      {
        "topic": "操作系统/组件库存、进程行为与暴露面",
        "why": "补丁尚未可用时，防御靠「谁在跑该组件、行为是否偏离、暴露面能否先收窄」。"
      },
      {
        "topic": "组件库存",
        "why": "没有库存就无法回答是否暴露。"
      },
      {
        "topic": "补丁窗口与滞后窗口",
        "why": "未知缺陷与已知未部署是不同状态。"
      },
      {
        "topic": "行为检测",
        "why": "窗口内特征签名往往不够。"
      }
    ],
    "analyst": {
      "artifacts": [
        "组件版本与暴露面",
        "异常子进程/崩溃",
        "补丁发布与部署状态",
        "厂商通告"
      ],
      "howToRead": "先问我们是否运行该组件、是否暴露。窗口内看行为异常；补丁发布后看谁还没部署。不要把滞后仍叫零日。",
      "triage": [
        "库存里有没有该组件？",
        "是否对不可信输入暴露？",
        "行为告警是否聚集？",
        "补丁是否已发布但未部署？"
      ],
      "falsePositives": "普通缺陷导致的崩溃也会聚集。要对照版本与通告，而不是所有崩溃都当零日。",
      "sample": {
        "caption": "生命周期（消毒）",
        "language": "log",
        "snippet": "component=parser version=old exposed=true\ncve=published patch=available deployed=false\nedr behavior=unexpected_child",
        "notes": "已发布未部署 + 异常行为，按滞后窗口事件升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "确认库存、暴露与通告状态，并留下可复核记录。",
        "evidence": "SBOM、扫描、通告。"
      },
      {
        "phase": "contain",
        "action": "限制暴露或隔离高风险主机，并留下可复核记录。",
        "evidence": "暴露面变更。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "部署补丁或缓解，清除已落地影响，并留下可复核记录。",
        "evidence": "部署验证。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复服务，把滞后主机清零，并留下可复核记录。",
        "evidence": "补丁符合性。、时间线。"
      }
    ],
    "lab": {
      "title": "区分窗口类型",
      "brief": "根据字段判断当前处于哪一段生命周期。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "advisory=yes patch=yes deployed=partial behavior_alert=yes",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明这已不是「尚未知情」窗口。",
        "写出普通崩溃的误报条件。",
        "映射到利用面向公众应用或客户端缺陷类公开分类的防御含义。"
      ],
      "techniqueMap": "公开分类可对照利用缺陷；防御是库存、最小权限、行为检测与快速部署。"
    },
    "roles": {
      "soc": "通告到来时先回答谁受影响。",
      "ir": "协调隔离与紧急部署。",
      "appsec": "维护 SBOM，缩短补丁 SLA，减少高权限暴露。"
    },
    "interview": [
      {
        "prompt": "零日窗口和补丁滞后有何不同？",
        "expected": "零日指缺陷已被利用而补丁尚未可用或尚未成为可部署状态；N 日是修补已有但未部署。控制手段相似，管理状态不同。"
      },
      {
        "prompt": "没有库存时为什么无法应急？",
        "expected": "没有组件库存就不知道谁在跑该组件，也就无法先隔离暴露面、提高监视或在补丁到来后证明部署完成。"
      }
    ]
  }
}
