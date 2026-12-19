import type { CareerDepth } from '../lesson-depth-types.ts'

export const networkCareer: Record<string, CareerDepth> = {
  "dos": {
    "prerequisites": [
      {
        "topic": "TCP/IP：连接、端口与服务工作池",
        "why": "饱和可能发生在带宽、连接表或应用队列；ICMP/端口存活不能证明事务还能完成。"
      },
      {
        "topic": "TCP 连接与服务工作池",
        "why": "饱和可能发生在带宽、连接表或应用线程。"
      },
      {
        "topic": "健康检查",
        "why": "只探端口会把「还在听」误当成「还能做事务」。"
      },
      {
        "topic": "基线流量",
        "why": "没有业务高峰基线就无法分诊。"
      }
    ],
    "analyst": {
      "artifacts": [
        "带宽与连接数",
        "错误率与延迟",
        "工作池占用",
        "健康检查结果"
      ],
      "howToRead": "先定位饱和点：入口带宽、连接表还是应用队列。再对照是否有业务活动。只看带宽会漏掉应用层耗尽。",
      "triage": [
        "合法用户是否已失败？",
        "饱和的是哪一层？",
        "是否有已知发布或爬虫？",
        "健康检查是否覆盖真实事务？"
      ],
      "falsePositives": "促销、开学或备份窗口会造成合法高峰。要对照日历与来源多样性。",
      "sample": {
        "caption": "容量信号（消毒）",
        "language": "log",
        "snippet": "edge bandwidth=normal app_queue=full error_rate=high health_tcp=ok",
        "notes": "带宽正常但应用队列满，按应用层饱和处理。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "确认饱和发生在带宽、连接表还是应用队列，并固定用户失败时间线。",
        "evidence": "监控曲线、事务健康检查、受影响服务清单。"
      },
      {
        "phase": "contain",
        "action": "限流、扩容或切换流量，优先保护核心事务，避免边观察边让错误率继续上升。",
        "evidence": "限流或切流变更单、值班沟通记录。"
      },
      {
        "phase": "eradicate",
        "action": "清除明显恶意来源模式，修复被耗尽的超时、队列与暴露配置。",
        "evidence": "规则变更、配置 diff、来源模式说明。"
      },
      {
        "phase": "recover",
        "action": "恢复容量后验证真实事务，而不只是端口或 ICMP 存活。",
        "evidence": "事务健康、错误率回落、业务确认。"
      }
    ],
    "lab": {
      "title": "定位饱和层",
      "brief": "根据指标判断问题在哪一层。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "bandwidth=low conn_table=full http_5xx=high",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "指出饱和层。",
        "写出促销高峰的误报条件。",
        "映射到网络或应用拒绝服务类公开分类的防御含义。"
      ],
      "techniqueMap": "公开分类可对照网络/应用拒绝服务；防御是配额与事务健康检查。"
    },
    "roles": {
      "soc": "区分故障与饱和，升级持续用户失败。",
      "ir": "协调限流与上游清洗，沟通业务影响。",
      "appsec": "让健康检查覆盖真实事务与超时。"
    },
    "interview": [
      {
        "prompt": "为什么 ping 通不能说明服务可用？",
        "expected": "ping 或端口探测只证明传输层还在应答；工作池、连接表或依赖服务仍可能已经无法完成真实事务。"
      },
      {
        "prompt": "分析师如何避免把业务高峰当攻击？",
        "expected": "对照业务日历、来源多样性与历史基线；促销高峰通常来源分散但事务成功，饱和事件则伴随错误率与队列恶化。"
      }
    ]
  },
  "ddos": {
    "prerequisites": [
      {
        "topic": "TCP/IP 入口容量、DNS 任播与源站暴露",
        "why": "分布式流量先打到清洗与任播；若源站地址仍直接可达，上游容量再大也会被绕过。"
      },
      {
        "topic": "上游带宽与任播/清洗",
        "why": "分布式饱和常超过单站点入口。"
      },
      {
        "topic": "源站暴露面",
        "why": "源站若可被直接访问，清洗会被绕开。"
      },
      {
        "topic": "应用层配额",
        "why": "清洗带宽不等于应用还能登录。"
      }
    ],
    "analyst": {
      "artifacts": [
        "入口流量与来源分散度",
        "清洗牵引状态",
        "源站直接访问",
        "应用错误率"
      ],
      "howToRead": "看来源是否高度分散、入口是否超过合约容量，以及源站是否仍直接暴露。同时看应用层是否已被慢速请求拖住。",
      "triage": [
        "是否已牵引到清洗？",
        "源站 IP 是否仍公开可达？",
        "应用层是否同时饱和？",
        "合法用户路径是否还通？"
      ],
      "falsePositives": "CDN 故障或路由收敛也会造成流量形态变化。要对照供应商状态页。",
      "sample": {
        "caption": "牵引与源站（消毒）",
        "language": "log",
        "snippet": "ingress=over_capacity sources=distributed scrubbing=not_started origin_ip=reachable",
        "notes": "超容量且源站仍暴露，立即升级并隐藏源站。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "确认容量、牵引与源站暴露，并留下可复核记录。",
        "evidence": "流量图、DNS、防火墙。"
      },
      {
        "phase": "contain",
        "action": "启动清洗/牵引，限制源站直接访问，并留下可复核记录。",
        "evidence": "牵引记录。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "关闭被滥用的放大或应用热点，并留下可复核记录。",
        "evidence": "规则变更。、时间线。"
      },
      {
        "phase": "recover",
        "action": "回切并验证用户事务，并留下可复核记录。",
        "evidence": "回切检查。、时间线。"
      }
    ],
    "lab": {
      "title": "判断是否该牵引",
      "brief": "阅读指标决定升级路径。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "capacity_used=high sources=many origin_direct_hits=yes",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "指出两个必须同时处理的问题。",
        "写出供应商故障造成误报的对照。",
        "映射到分布式拒绝服务类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照分布式拒绝服务；防御是清洗合约与源站隐藏。"
    },
    "roles": {
      "soc": "识别超容量与源站直打，升级网络值班。",
      "ir": "执行牵引与回切，协调供应商。",
      "appsec": "确保应用层也有配额，不只依赖带宽清洗。"
    },
    "interview": [
      {
        "prompt": "分布式形态为什么不能只封一个地址？",
        "expected": "来源高度分散时，封单个地址无效；要把控制上移到上游清洗、任播与应用配额，并保护源站不被直接打到。"
      },
      {
        "prompt": "源站隐藏失败会怎样？",
        "expected": "若源站真实地址仍暴露在公网，攻击者可以绕过清洗直接打源站，这时「已经上了防护」并不成立。"
      }
    ]
  },
  "aitm": {
    "prerequisites": [
      {
        "topic": "TLS 校验状态机与 TCP 路径",
        "why": "路径插入的第一信号常常是证书失败或名称不匹配；用户忽略告警后，会话才可能被转交。"
      },
      {
        "topic": "TLS 校验状态机",
        "why": "名称不匹配或不受信锚时必须中止。"
      },
      {
        "topic": "无线与接入网络",
        "why": "伪热点是常见路径插入场景。"
      },
      {
        "topic": "会话绑定",
        "why": "秘密被交给仿冒前端后，下游会话会被重放。"
      }
    ],
    "analyst": {
      "artifacts": [
        "证书错误次数",
        "未知 SSID",
        "登录来源突变",
        "相似域名监测"
      ],
      "howToRead": "先区分「用户忽略证书告警」与「在仿冒页输入秘密」。两者都要查随后的身份登录。再核对证书名称、最终主机与接入网络是否受管。",
      "triage": [
        "是否出现证书失败后仍继续？",
        "SSID 是否企业已知？",
        "是否随后新设备登录？",
        "域名是否新注册的相似名？"
      ],
      "falsePositives": "企业解密代理也会出现证书替换，但是受信的内部锚。要对照是否为受管代理。",
      "sample": {
        "caption": "证书与登录（消毒）",
        "language": "log",
        "snippet": "tls_error=name_mismatch user_continued=true\nidp login later=new_device",
        "notes": "校验失败仍继续且随后新登录，升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定证书错误、接入网络与登录，并留下可复核记录。",
        "evidence": "终端、无线、IdP。"
      },
      {
        "phase": "contain",
        "action": "吊销会话，断开不可信接入，并留下可复核记录。",
        "evidence": "吊销与断网。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "清除可能被植入的信任锚或代理配置，并留下可复核记录。",
        "evidence": "配置核对。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复受管网络路径，通知用户，并留下可复核记录。",
        "evidence": "路径验证。、时间线。"
      }
    ],
    "lab": {
      "title": "判断证书告警是否被忽略",
      "brief": "阅读样例写出结论。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "cert=untrusted user_clickthrough=true dest=login_page",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明为何应中止。",
        "写出受管解密代理的误报条件。",
        "映射到中间人/路径插入类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照中间人；防御是严格校验与受管路径。"
    },
    "roles": {
      "soc": "把证书失败后的继续访问与随后登录关联。",
      "ir": "评估会话是否已被重放。",
      "appsec": "推动 HSTS 与禁止忽略校验。"
    },
    "interview": [
      {
        "prompt": "锁图标为什么不够？",
        "expected": "仿冒前端也可以申请到证书；还要核对证书名称是否匹配用户要去的服务，以及最终站点身份，而不能只看「有锁」。"
      },
      {
        "prompt": "公共网络上企业访问应依赖什么？",
        "expected": "高风险登录应走受管接入或 VPN，而不是默认信任咖啡馆或会议 Wi-Fi 这类开放网络路径。"
      }
    ]
  },
  "ip-spoofing": {
    "prerequisites": [
      {
        "topic": "TCP/IP：源地址字段不是身份",
        "why": "日志里的源地址可能被伪造或反射；管理面身份必须靠加密认证，不能只靠地址允许列表。"
      },
      {
        "topic": "IP 头字段不是身份",
        "why": "源地址是声称的回信地址。"
      },
      {
        "topic": "前缀与接口归属",
        "why": "边缘应知道哪些源对本接口合法。"
      },
      {
        "topic": "管理面认证",
        "why": "只允许某 IP 不能代替加密身份。"
      }
    ],
    "analyst": {
      "artifacts": [
        "非法源丢弃计数",
        "管理面访问源",
        "反射流量",
        "认证方式"
      ],
      "howToRead": "先问该源前缀是否可能从该接口进入。日志里的源地址不能直接当成攻击者身份。管理登录要看是否只有 IP 允许列表。",
      "triage": [
        "边缘是否在丢弃非法源？",
        "管理面是否仅依赖 IP？",
        "是否出现反射流量朝向本网？",
        "溯源是否需要上游？"
      ],
      "falsePositives": "非对称路由或错误文档的前缀也会触发过滤告警。要对照真实路由。",
      "sample": {
        "caption": "源验证（消毒）",
        "language": "log",
        "snippet": "iface=external src_prefix=not_customer action=should_drop\nmgmt auth=ip_allowlist_only",
        "notes": "外部接口出现非客户源且管理面只信 IP，两项都要修。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定过滤计数与管理访问，并留下可复核记录。",
        "evidence": "路由器、认证日志。"
      },
      {
        "phase": "contain",
        "action": "加强过滤，关闭仅信 IP 的管理入口。",
        "evidence": "ACL 与认证变更。"
      },
      {
        "phase": "eradicate",
        "action": "修复错误信任 IP 的服务，并留下可复核记录。",
        "evidence": "配置审计。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复服务，向上游确认前缀，并留下可复核记录。",
        "evidence": "路由核对。、时间线。"
      }
    ],
    "lab": {
      "title": "质疑日志中的源地址",
      "brief": "判断能否把该源写成攻击者。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "alert src=innocent_third_party type=reflection_response",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明为何不能直接封禁该源了事。",
        "写出合法非对称路由的误报条件。",
        "映射到地址伪造类公开分类的防御含义。"
      ],
      "techniqueMap": "公开分类可对照地址伪造；防御是源验证与强认证。"
    },
    "roles": {
      "soc": "把仅信 IP 的管理访问升级为配置问题。",
      "ir": "协调上游过滤与溯源。",
      "appsec": "去掉管理面的纯 IP 信任。"
    },
    "interview": [
      {
        "prompt": "为什么不能根据源地址直接归因？",
        "expected": "源地址可被伪造；反射场景里日志中的地址可能是被利用的第三方或受害者，不能直接写成攻击者身份。"
      },
      {
        "prompt": "管理面正确的身份是什么？",
        "expected": "管理面正确的身份是加密认证与强身份，而不是可伪造的地址字段或单纯的 IP 允许列表。"
      }
    ]
  },
  "arp-spoofing": {
    "prerequisites": [
      {
        "topic": "TCP/IP 局域网：地址映射与默认网关信任",
        "why": "主机默认相信局域网里的地址宣告；分诊要对照网关硬件地址基线，而不是只看「能上网」。ARP 本身不是身份认证。"
      },
      {
        "topic": "ARP 映射默认可被改写",
        "why": "局域网用广播询问地址归属。"
      },
      {
        "topic": "网关 MAC 基线",
        "why": "网关映射突变是高价值信号。"
      },
      {
        "topic": "分段",
        "why": "访客与员工不在同一广播域。"
      }
    ],
    "analyst": {
      "artifacts": [
        "ARP/邻居表变化",
        "网关 MAC",
        "同一地址的冲突宣告",
        "分段策略"
      ],
      "howToRead": "先看网关 MAC 是否偏离基线，再看冲突宣告来自哪台主机，最后确认该主机是否在访客网。",
      "triage": [
        "网关映射是否变化？",
        "是否有 DAI 或绑定告警？",
        "受影响主机是否跨访客网？",
        "应用层是否仍强制加密？"
      ],
      "falsePositives": "网关高可用切换也会改变 MAC。要对照网络变更单。",
      "sample": {
        "caption": "网关映射（消毒）",
        "language": "log",
        "snippet": "gateway_ip=known mac_now=unexpected change_ticket=none\nvlan=user_and_guest_mixed",
        "notes": "无变更单的网关 MAC 变化且网络未分段，升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定映射变化与受影响 VLAN，并留下可复核记录。",
        "evidence": "交换机、终端邻居表。"
      },
      {
        "phase": "contain",
        "action": "隔离可疑端口或 VLAN，并留下可复核记录。",
        "evidence": "端口隔离。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "清除错误绑定，检查是否有会话被观察。",
        "evidence": "绑定恢复。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复网关基线，验证加密访问，并留下可复核记录。",
        "evidence": "映射核对。、时间线。"
      }
    ],
    "lab": {
      "title": "识别网关映射异常",
      "brief": "判断是否升级。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "mac_change=true ticket=HA_failover\nmac_change=true ticket=none",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明哪条可先观察。",
        "写出高可用切换的误报条件。",
        "映射到局域网中间人类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照局域网欺骗；防御是绑定、分段与加密。"
    },
    "roles": {
      "soc": "把无变更单的网关 MAC 变化升级。",
      "ir": "定 VLAN 范围并检查会话风险。",
      "appsec": "推动访客网络分离与动态检测。"
    },
    "interview": [
      {
        "prompt": "ARP 问题为什么是二层信任？",
        "expected": "主机默认相信局域网里的地址宣告，缺少密码学校验，所以网关映射被改写后流量可以在本地被转向。"
      },
      {
        "prompt": "应用加密能否完全替代二层控制？",
        "expected": "传输加密不能完全替代局域网完整性：它降低观察内容，但地址冲突、中断与错误网关仍会造成可用性与会话风险。"
      }
    ]
  },
  "dns-spoofing": {
    "prerequisites": [
      {
        "topic": "DNS 解析路径与 TLS 名称校验",
        "why": "名字被指到错误地址后，证书名称仍是第二道边界；两道都失败才会让用户落到仿冒服务。"
      },
      {
        "topic": "递归解析路径",
        "why": "客户端通常问递归器，而不是直接问权威。"
      },
      {
        "topic": "名字与证书是两道边界",
        "why": "解析被污染后，证书名称校验仍可能救命。"
      },
      {
        "topic": "路由器管理面",
        "why": "家用或分支解析常被错误配置改写。"
      }
    ],
    "analyst": {
      "artifacts": [
        "解析结果与预期地址",
        "DNS 日志",
        "证书名称不匹配",
        "路由器 DNS 设置"
      ],
      "howToRead": "先看解析结果是否偏离该名字的历史地址与权威路径，再看客户端是否忽略证书名称失败，最后查路由器或终端的 DNS 设置是否被改写。",
      "triage": [
        "解析器是否受管？",
        "结果是否偏离基线？",
        "证书校验是否失败？",
        "终端 DNS 是否被改写？"
      ],
      "falsePositives": "CDN 调度也会改变地址。要看地址是否仍属该服务，以及证书是否匹配。",
      "sample": {
        "caption": "解析对照（消毒）",
        "language": "log",
        "snippet": "name=app.example resolved=unexpected cert_name_match=false\nresolver=unmanaged_router",
        "notes": "未受管解析 + 证书不匹配，中止并升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定解析结果与受影响客户端，并留下可复核记录。",
        "evidence": "DNS 日志、代理。"
      },
      {
        "phase": "contain",
        "action": "切到受管解析器，阻断错误目的地，并留下可复核记录。",
        "evidence": "解析切换。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "恢复路由器或缓存正确配置，并留下可复核记录。",
        "evidence": "配置核对。、时间线。"
      },
      {
        "phase": "recover",
        "action": "验证名字、地址与证书一致，并留下可复核记录。",
        "evidence": "抽检。、时间线。"
      }
    ],
    "lab": {
      "title": "对照名字、地址与证书",
      "brief": "判断是否继续连接。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "expected_cert=app.example got_addr=rare cert=other_name",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明为何应中止。",
        "写出 CDN 调度造成误报的条件。",
        "映射到 DNS 欺骗类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照 DNS 欺骗；防御是受管解析与证书校验。"
    },
    "roles": {
      "soc": "把证书不匹配与解析偏离一起升级。",
      "ir": "定受影响解析器范围。",
      "appsec": "强制 HTTPS 与严格名称校验。"
    },
    "interview": [
      {
        "prompt": "DNS 被污染时证书为什么仍重要？",
        "expected": "即使用户看到熟悉名字，TLS 证书名称校验仍可发现终点不对；名字正确与终点身份正确是两道边界。"
      },
      {
        "prompt": "分析师如何区分 CDN 变化与污染？",
        "expected": "要同时核对：地址是否仍属该服务、证书是否匹配、解析器是否受管，而不是只看浏览器地址栏。"
      }
    ]
  }
}
