import type { CareerDepth } from '../lesson-depth-types.ts'

export const otherCareer: Record<string, CareerDepth> = {
  "brute-force": {
    "prerequisites": [
      {
        "topic": "身份认证：在线校验、锁定与 TCP 服务暴露",
        "why": "反复试秘密只对仍暴露的认证接口有效；限速、锁定与日志必须能把失败簇连到随后成功。"
      },
      {
        "topic": "在线校验与离线校验的差别",
        "why": "限速只作用于还在服务器上的校验。"
      },
      {
        "topic": "锁定与可用性",
        "why": "过严锁定会伤害合法用户。"
      },
      {
        "topic": "身份日志",
        "why": "失败簇与随后成功必须能关联。"
      }
    ],
    "analyst": {
      "artifacts": [
        "单账户失败速率",
        "来源分散度",
        "失败后的成功登录",
        "管理面是否暴露"
      ],
      "howToRead": "先看失败是否集中在单账户，再看来源是否单一，最后看是否出现新设备成功。不要在日志里寻找秘密本身。",
      "triage": [
        "管理面是否对公网？",
        "失败是否超基线？",
        "锁定是否误伤合法用户？",
        "成功是否紧跟失败簇？"
      ],
      "falsePositives": "用户忘记口令或客户端配错也会造成失败。要看来源与是否随后成功。",
      "sample": {
        "caption": "失败簇（消毒）",
        "language": "log",
        "snippet": "user=a01 fail_count=high src=one_origin\nthen result=ok device=new mfa=absent",
        "notes": "单账户失败簇后无多因素的新设备成功，升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定失败与成功时间线，并留下可复核记录。",
        "evidence": "IdP 审计。、时间线。"
      },
      {
        "phase": "contain",
        "action": "锁定或挑战该账户，限制暴露入口，并留下可复核记录。",
        "evidence": "锁定/挑战记录。"
      },
      {
        "phase": "eradicate",
        "action": "重置秘密并启用第二因素，查是否已滥用。",
        "evidence": "重置与会话检查。"
      },
      {
        "phase": "recover",
        "action": "恢复账户，评估管理面暴露，并留下可复核记录。",
        "evidence": "暴露面整改。、时间线。"
      }
    ],
    "lab": {
      "title": "关联失败与成功",
      "brief": "判断是否升级。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "fails=high then success=new_device mfa=no",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明升级理由。",
        "写出用户本人试错后成功的关闭条件。",
        "映射到暴力破解类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照暴力破解；防御是限速、第二因素与缩小暴露面。"
    },
    "roles": {
      "soc": "分诊单账户失败突增。",
      "ir": "若已成功，定账户滥用范围。",
      "appsec": "推动管理面不直出公网与禁止纯口令管理登录。"
    },
    "interview": [
      {
        "prompt": "在线暴力和离线猜校验值差在哪里？",
        "expected": "在线校验受服务器限速与锁定约束；离线时校验值已离开服务器，只能靠慢哈希、盐与泄露后的轮换来提高代价。"
      },
      {
        "prompt": "锁定策略为什么是双刃剑？",
        "expected": "锁定过松容易被猜中，过严又可以被用来锁死合法用户；策略要同时写清可用性与安全，并监视失败簇后的成功。"
      }
    ]
  },
  "password-spraying": {
    "prerequisites": [
      {
        "topic": "身份：租户级聚合与遗留认证协议",
        "why": "单账户失败落在锁定阈值下；分析师要按时间窗汇总账户基数，并核对是否走了不强制多因素的遗留协议。"
      },
      {
        "topic": "账户级锁定的盲区",
        "why": "单账户阈值看不见跨账户形状。"
      },
      {
        "topic": "租户级聚合",
        "why": "失败用户数与错误类比单账户次数更重要。"
      },
      {
        "topic": "遗留认证协议",
        "why": "绕过现代挑战会让喷洒更安静。"
      }
    ],
    "analyst": {
      "artifacts": [
        "时间窗内失败用户数",
        "单账户失败次数",
        "遗留协议登录",
        "无多因素的成功"
      ],
      "howToRead": "单账户都未锁定但失败用户数上升，按喷洒分诊。再查是否有弱账户成功以及是否走遗留协议。",
      "triage": [
        "单账户是否都低于锁定？",
        "失败用户数是否上升？",
        "是否有无 MFA 成功？",
        "遗留协议是否仍开放？"
      ],
      "falsePositives": "开学或大规模重置后失败也会上升。要对照变更与成功比例。",
      "sample": {
        "caption": "租户聚合（消毒）",
        "language": "log",
        "snippet": "window=15m distinct_fail_users=high per_user_fail=low\nlegacy_protocol=true success_without_mfa=true",
        "notes": "跨账户低失败 + 遗留协议 + 无多因素成功，升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定租户失败图谱与成功账户，并留下可复核记录。",
        "evidence": "IdP。、时间线。"
      },
      {
        "phase": "contain",
        "action": "挑战或冻结命中账户，关闭遗留协议，并留下可复核记录。",
        "evidence": "策略变更。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "重置命中账户并强制第二因素，并留下可复核记录。",
        "evidence": "重置记录。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复服务，确认聚合规则在值班，并留下可复核记录。",
        "evidence": "检测规则验证。、时间线。"
      }
    ],
    "lab": {
      "title": "看见跨账户形状",
      "brief": "判断该窗口是否像喷洒。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "user_fail_each=1 users=80 same_error=bad_secret",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明为何账户锁定帮不上忙。",
        "写出开学重置造成误报的对照。",
        "映射到喷洒类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照密码喷洒；防御是租户聚合与全员多因素认证。"
    },
    "roles": {
      "soc": "值班规则必须按租户聚合，而不是只看锁定。",
      "ir": "处理已命中账户的邮箱与云扩散。",
      "appsec": "关闭遗留协议，禁止常见秘密。"
    },
    "interview": [
      {
        "prompt": "喷洒为什么能落在单账户锁定之下？",
        "expected": "每个账户只失败很少次，单账户锁定看不见；同一时间窗里大量账户失败、来源或协议异常，才是喷洒形态。"
      },
      {
        "prompt": "分析师应记录秘密吗？",
        "expected": "告警里不应回显用户提交的秘密。记录错误类、来源、协议与用户基数，足够分诊且避免二次泄露。"
      }
    ]
  },
  "credential-stuffing": {
    "prerequisites": [
      {
        "topic": "身份：口令复用、会话签发与 TLS 登录入口",
        "why": "别处泄露的主体-秘密对会被本站当成正确秘密；成功登录与新设备会话才是接管信号。"
      },
      {
        "topic": "口令复用",
        "why": "别站泄露会变成本站登录成功。"
      },
      {
        "topic": "风险引擎",
        "why": "秘密正确不是充分条件。"
      },
      {
        "topic": "Bot 与来源分散",
        "why": "单 IP 信誉不够。"
      }
    ],
    "analyst": {
      "artifacts": [
        "登录成功率与来源分散",
        "泄漏匹配",
        "登录后改资料",
        "用户「不是我」工单"
      ],
      "howToRead": "先看成功登录是否紧跟失败簇或来自高风险来源，再看新设备与多因素是否被跳过，最后查该账户是否在已知泄露集合的主体名单中。不要只数失败次数。",
      "triage": [
        "成功率是否异常高？",
        "来源是否分散？",
        "是否命中泄漏情报？",
        "登录后是否立刻改关键资料？"
      ],
      "falsePositives": "营销活动也会抬高登录量。要对照活动日历与失败/成功比。",
      "sample": {
        "caption": "风控决策（消毒）",
        "language": "log",
        "snippet": "login success_rate=high sources=distributed breach_match=true\nafter=change_recovery_email",
        "notes": "高成功率 + 泄漏匹配 + 改恢复邮箱，升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定成功接管清单，并留下可复核记录。",
        "evidence": "风控、账户审计。"
      },
      {
        "phase": "contain",
        "action": "强制重置并吊销会话，并留下可复核记录。",
        "evidence": "重置与吊销。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "恢复被改资料，检查欺诈交易，并留下可复核记录。",
        "evidence": "资料回滚。、时间线。"
      },
      {
        "phase": "recover",
        "action": "通知用户，评估重复撞库，并留下可复核记录。",
        "evidence": "通知记录。、时间线。"
      }
    ],
    "lab": {
      "title": "区分活动高峰与撞库",
      "brief": "根据成功比与后续动作判断。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "campaign=yes success_rate=normal\ncampaign=no success_rate=high then profile_change=true",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明后一条为何升级。",
        "写出活动高峰的关闭条件。",
        "映射到凭证填充类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照凭证填充；防御是唯一秘密、泄漏拒绝与多因素认证。"
    },
    "roles": {
      "soc": "监控高成功率分布式登录。",
      "ir": "处理已接管账户与欺诈。",
      "appsec": "上线泄漏秘密拒绝与登录后关键资料保护。"
    },
    "interview": [
      {
        "prompt": "撞库和喷洒差在哪里？",
        "expected": "撞库是重放别处已知的主体-秘密对，并不猜测新秘密；喷洒则是用少量常见秘密横扫大量账户。两者日志形态不同。"
      },
      {
        "prompt": "为什么别站泄露是本站事件？",
        "expected": "用户复用口令时，本站会把旧对当成正确秘密；成功登录、新设备与随后的敏感操作比失败次数更关键。"
      }
    ]
  },
  "backdoor": {
    "prerequisites": [
      {
        "topic": "身份正规路径 + 操作系统持久化进程",
        "why": "隐蔽入口要么绕开 IdP，要么留下可再入的服务/任务；只关一个进程往往不够。"
      },
      {
        "topic": "正规 IdP 路径",
        "why": "认证、授权、审计应同时存在。"
      },
      {
        "topic": "配置与密钥基线",
        "why": "休眠入口表现为漂移，而不是活跃会话。"
      },
      {
        "topic": "重建信任根",
        "why": "只结束进程不够。"
      }
    ],
    "analyst": {
      "artifacts": [
        "未登记管理员",
        "未纳入管理的密钥",
        "监听允许列表",
        "无 IdP 记录的管理操作"
      ],
      "howToRead": "先对照正规身份路径：这个入口是否本应存在。再看服务、计划任务与密钥基线是否漂移，最后核对休眠入口是否在维护窗口之外被唤醒。",
      "triage": [
        "特权账户是否都有变更单？",
        "密钥是否都由管理系统签发？",
        "监听是否在镜像允许列表？",
        "管理操作是否能追溯到 IdP？"
      ],
      "falsePositives": "厂商维护账户若未登记也会表现为漂移。仍要纳入清单，而不是自动忽略。",
      "sample": {
        "caption": "基线漂移（消毒）",
        "language": "log",
        "snippet": "admins_observed - admins_ticketed = extra_admin\nlisten_not_in_allowlist=true\nidp_login_for_admin_action=missing",
        "notes": "多账户 + 未允许监听 + 无 IdP 记录，升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定漂移清单，并留下可复核记录。",
        "evidence": "IAM、配置、监听。"
      },
      {
        "phase": "contain",
        "action": "禁用旁路入口，隔离主机，并留下可复核记录。",
        "evidence": "禁用记录。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "轮换密钥，从可信镜像重建，并留下可复核记录。",
        "evidence": "轮换与重建。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复基线监控，确认无第二入口，并留下可复核记录。",
        "evidence": "基线符合性。、时间线。"
      }
    ],
    "lab": {
      "title": "做一次基线差集",
      "brief": "找出观察状态多出来的项。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "expected_listen=22,443 observed=22,443,unlisted\nexpected_admins=3 observed=4",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "列出漂移项。",
        "写出紧急变更未及时入库造成误报的条件。",
        "映射到持久化/隐蔽入口类公开分类的防御含义。"
      ],
      "techniqueMap": "公开分类可对照持久化、账户操纵；防御是基线与重建。"
    },
    "roles": {
      "soc": "把基线漂移升级，不因当前无活跃会话而关闭。",
      "ir": "假设存在第二入口，推动重建与轮换。",
      "appsec": "把黄金镜像与配置即代码做成可审计基线。"
    },
    "interview": [
      {
        "prompt": "为什么后门可以长期没有告警？",
        "expected": "入口可以休眠，活跃进程列表不一定热闹；检测要靠配置、服务、密钥与身份路径的基线漂移。"
      },
      {
        "prompt": "清理后为何还要重建？",
        "expected": "若无法证明观察面与信任根未被改写，在原系统上「消毒后继续用」并不可靠，重建与轮换秘密更稳妥。"
      }
    ]
  },
  "cyber-espionage": {
    "prerequisites": [
      {
        "topic": "身份、TCP/IP 东西向路径与 DNS 外送",
        "why": "长期收集走已允许通道；要把账户、横向可达与罕见外送放在同一时间窗，而不是搜家族名。"
      },
      {
        "topic": "身份与东西向路径",
        "why": "收集范围取决于权限与分段。"
      },
      {
        "topic": "数据访问基线",
        "why": "岗位不该看的库被大量读取是信号。"
      },
      {
        "topic": "日志保留",
        "why": "驻留常超过短保留期。"
      }
    ],
    "analyst": {
      "artifacts": [
        "服务账户异常登录",
        "数据访问对象与体积",
        "罕见东西向管理协议",
        "外传体积"
      ],
      "howToRead": "把身份、东西向访问、数据读取与外送放在同一长窗口。不要只搜恶意软件家族名。合法管理工具加罕见数据路径，比单条「可疑文件」更值得升级。",
      "triage": [
        "服务账户是否在非常规主机登录？",
        "访问对象是否偏离岗位？",
        "日志保留是否够长？",
        "外传是否走已允许云通道？"
      ],
      "falsePositives": "备份作业与审计导出也会产生大体积。要对照作业账户与窗口。",
      "sample": {
        "caption": "联合时间线（消毒）",
        "language": "log",
        "snippet": "svc_account host=unusual time=off_hours\nshare=strategy volume=high\nproxy dest=rare bytes=spike",
        "notes": "三平面同一窗口异常，升级狩猎。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定时间线与账户，并留下可复核记录。",
        "evidence": "IdP、文件审计、代理。"
      },
      {
        "phase": "contain",
        "action": "限制该账户与路径，保全日志，并留下可复核记录。",
        "evidence": "账户禁用、日志保全。"
      },
      {
        "phase": "eradicate",
        "action": "清除立足点与额外权限，并留下可复核记录。",
        "evidence": "清除记录。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复监视，延长保留，评估已收集数据。",
        "evidence": "保留策略、影响评估。"
      }
    ],
    "lab": {
      "title": "做一张三平面时间线",
      "brief": "判断是否同一事件。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "t1 svc login unusual\nt2 rare share read\nt3 rare upload\nbackup_job=false",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明为何要一起看。",
        "写出备份作业造成误报的条件。",
        "映射到收集与渗出类公开分类的防御含义。"
      ],
      "techniqueMap": "公开分类可对照收集、渗出；防御是最小权限、分段与长保留。"
    },
    "roles": {
      "soc": "升级跨平面异常，不因没有恶意软件名而关闭。",
      "ir": "定数据范围与驻留起点。",
      "appsec": "给高价值库单独审计与分类。"
    },
    "interview": [
      {
        "prompt": "间谍事件为什么常常发现得很晚？",
        "expected": "发现往往偏晚，因为扰动低、走已允许通道，而且日志保留不足；要把身份、数据访问与外送放在长窗口里看。"
      },
      {
        "prompt": "分析师为何不能只找家族名？",
        "expected": "长期行动可能使用合法管理工具与被盗账户，所以不能只搜恶意软件家族名，而要对照职责与数据基线。"
      }
    ]
  },
  "insider-threats": {
    "prerequisites": [
      {
        "topic": "身份授权与职责基线",
        "why": "登录成功只证明认证通过；越权要对照该身份的职责、数据分类与离职回收窗口。"
      },
      {
        "topic": "授权允许不等于职责合理",
        "why": "能做不等于该做。"
      },
      {
        "topic": "可归因身份",
        "why": "共享账户让调查无法进行。"
      },
      {
        "topic": "离职回收窗口",
        "why": "停用必须及时。"
      }
    ],
    "analyst": {
      "artifacts": [
        "下载体积相对岗位基线",
        "DLP 通道",
        "离职后仍有效的权限",
        "共享管理员使用"
      ],
      "howToRead": "先看动作是否被授权，再看对象、时间与体积是否合理，最后看数据是否进入个人通道。信号进入调查流程，不自动定罪。",
      "triage": [
        "是否有个人可归因账户？",
        "下载是否偏离基线？",
        "是否走个人云或私人邮箱？",
        "离职权限是否已回收？"
      ],
      "falsePositives": "项目交接或合法备份也会出现大批量下载。要对照工单与接收方。",
      "sample": {
        "caption": "访问基线（消毒）",
        "language": "log",
        "snippet": "user=u9 role=analyst bytes=baseline_xN hour=off\ndlp=personal_cloud\noffboard_lag=high",
        "notes": "基线偏离 + 个人通道 + 回收滞后，送调查队列。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定访问与 DLP 证据，通知调查负责人。",
        "evidence": "审计、DLP。、时间线。"
      },
      {
        "phase": "contain",
        "action": "按政策限制账户，避免继续外带，并留下可复核记录。",
        "evidence": "限制记录。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "回收权限，确认外带范围，并留下可复核记录。",
        "evidence": "权限回收。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复最小权限，完成合规流程，并留下可复核记录。",
        "evidence": "评审记录。、时间线。"
      }
    ],
    "lab": {
      "title": "区分授权与合理",
      "brief": "判断是否送调查。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "authz=allow role_baseline=unusual channel=personal",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明为何不能只因授权而关闭。",
        "写出合法项目导出的关闭条件。",
        "映射到内部收集类公开分类的防御含义。"
      ],
      "techniqueMap": "公开分类可对照内部收集；防御是最小权限、DLP 与及时回收。"
    },
    "roles": {
      "soc": "把基线偏离送调查，不自行处罚。",
      "ir": "配合范围评估与证据保全。",
      "appsec": "推动可归因账户与离职即时回收。"
    },
    "interview": [
      {
        "prompt": "为什么内部事件更难看日志？",
        "expected": "动作往往已经通过授权检查，失败不在登录成败，而在职责基线、数据分类与时间是否合理。"
      },
      {
        "prompt": "分析师为何不能自动处罚？",
        "expected": "基线偏离只是线索；定性需要人事、法务与合规流程，分析师负责固定证据而不是自行宣布动机。"
      }
    ]
  },
  "data-breach": {
    "prerequisites": [
      {
        "topic": "身份读取审计与数据离开边界的网络路径",
        "why": "暴露、被读取、被外传是三件不同的事；没有读取审计就无法证明数据是否已被取走。"
      },
      {
        "topic": "数据分类",
        "why": "没有分类就无法判断事件等级。"
      },
      {
        "topic": "暴露、访问、外传三分",
        "why": "三者证明要求不同。"
      },
      {
        "topic": "读取审计",
        "why": "没有审计就无法证明范围。"
      }
    ],
    "analyst": {
      "artifacts": [
        "公开暴露扫描",
        "读取审计",
        "外传告警",
        "加密与密钥分离"
      ],
      "howToRead": "先问数据是否对不该看的人可见，再问是否已被读，再问是否已离开。三者不要混写成一句「泄露了」。",
      "triage": [
        "存储是否公开可读？",
        "审计是否开启？",
        "能否证明谁读过？",
        "密钥是否与数据分离？"
      ],
      "falsePositives": "授权的合作方下载也会出现大体积读取。要对照合同与账户。",
      "sample": {
        "caption": "事件状态（消毒）",
        "language": "log",
        "snippet": "store=export public_read=true\naudit=disabled classification=pii",
        "notes": "公开可读且审计关闭，先关闭暴露并固定证据，按最坏情况准备评估。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定暴露面与现有日志，关闭公开读取。",
        "evidence": "扫描、配置、日志保全。"
      },
      {
        "phase": "contain",
        "action": "限制继续访问，并留下可复核记录。",
        "evidence": "访问控制变更。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "修复配置与权限，评估密钥，并留下可复核记录。",
        "evidence": "修复验证。、时间线。"
      },
      {
        "phase": "recover",
        "action": "按已证明状态决定通知，恢复服务，并留下可复核记录。",
        "evidence": "通知决策记录。、时间线。"
      }
    ],
    "lab": {
      "title": "给事件标状态",
      "brief": "根据字段选择暴露/访问/外传。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "public_read=true audit=false dlp=no_alert",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明目前只能证明到哪一状态。",
        "写出授权合作方下载的误报条件。",
        "映射到数据暴露类公开分类的防御含义。"
      ],
      "techniqueMap": "公开分类可对照数据暴露；防御是分类、关闭暴露与读取审计。"
    },
    "roles": {
      "soc": "发现公开存储立即升级并保全证据。",
      "ir": "决定通知与客户沟通所需的证明。",
      "appsec": "推动默认私有、加密与审计开启。"
    },
    "interview": [
      {
        "prompt": "为什么审计关闭会抬高事件等级？",
        "expected": "若无法证明数据未被读取，组织往往只能按更坏情况评估影响；读取审计与访问日志因此是恢复信任的前提。"
      },
      {
        "prompt": "暴露和已外传为什么要分开写？",
        "expected": "「桶是公开的」「有人读过」「数据已被外传」的证明要求、通知义务与修复动作都不同，分诊时必须分开写。"
      }
    ]
  },
  "watering-hole": {
    "prerequisites": [
      {
        "topic": "DNS/TLS 子资源主机与浏览器进程",
        "why": "用户信任的是常访问站点的名字；污染常出现在新的子资源主机、证书或浏览器异常子进程。"
      },
      {
        "topic": "子资源完整性",
        "why": "熟悉主机名不证明每个脚本都可信。"
      },
      {
        "topic": "浏览器补丁",
        "why": "未更新浏览器在访问被污染页时风险更高。"
      },
      {
        "topic": "群体访问习惯",
        "why": "检测要看目标群体而不是单次点击。"
      }
    ],
    "analyst": {
      "artifacts": [
        "代理中的第三方脚本主机",
        "站点完整性",
        "浏览器子进程",
        "浏览器版本"
      ],
      "howToRead": "把群体访问、新出现的子资源主机与终端异常子进程放在一起。单次访问熟悉站点本身不是事件。",
      "triage": [
        "是否出现新的第三方脚本主机？",
        "站点哈希是否变化？",
        "浏览器是否过期？",
        "是否只有特定群体中招？"
      ],
      "falsePositives": "站点改版也会引入新脚本主机。要对照变更与证书。",
      "sample": {
        "caption": "子资源突变（消毒）",
        "language": "log",
        "snippet": "group=research site=industry_portal\nnew_third_party=unexpected\nbrowser_child=unexpected version=old",
        "notes": "群体站点 + 新脚本主机 + 过期浏览器 + 异常子进程，升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定群体、站点与终端告警，并留下可复核记录。",
        "evidence": "代理、终端。、时间线。"
      },
      {
        "phase": "contain",
        "action": "阻断异常子资源，隔离受影响终端，并留下可复核记录。",
        "evidence": "阻断与隔离。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "修补浏览器，清除落地组件，并留下可复核记录。",
        "evidence": "补丁与清除。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复访问，持续监视该站点，并留下可复核记录。",
        "evidence": "监视规则。、时间线。"
      }
    ],
    "lab": {
      "title": "对照子资源变化",
      "brief": "判断是否升级。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "site_change_ticket=none new_script_host=true group_cluster=true",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明升级理由。",
        "写出站点改版造成误报的条件。",
        "映射到水坑/路过式感染类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照水坑；防御是补丁、脚本策略与代理可见性。"
    },
    "roles": {
      "soc": "把群体聚集的浏览器异常升级。",
      "ir": "定受影响群体与终端范围。",
      "appsec": "推动浏览器策略与扩展允许列表。"
    },
    "interview": [
      {
        "prompt": "为什么熟悉网站仍可能危险？",
        "expected": "浏览器信任的是主机名，但页面还会加载子资源与第三方脚本；只核对用户键入的名字不够。"
      },
      {
        "prompt": "检测为何要看群体？",
        "expected": "水坑针对共同访问习惯，单用户偶然访问很难定性；要看群体、时间窗与随后的终端或身份信号。"
      }
    ]
  },
  "supply-chain": {
    "prerequisites": [
      {
        "topic": "更新通道的 TLS/签名身份与更新后进程基线",
        "why": "客户验证的是发布物身份；构建或签名环境失守时签名仍可通过，所以还要看更新后的行为差集。"
      },
      {
        "topic": "签名验证与构建信任",
        "why": "签名证明发布物匹配密钥，不证明构建环境干净。"
      },
      {
        "topic": "SBOM 与资产绑定",
        "why": "通告到来时要能列出运行该组件的主机。"
      },
      {
        "topic": "更新后行为基线",
        "why": "合法签名之后仍要观察。"
      }
    ],
    "analyst": {
      "artifacts": [
        "更新版本与签名",
        "SBOM 命中主机",
        "更新后外连/进程",
        "依赖仓库与哈希"
      ],
      "howToRead": "先确认更新来源与签名身份，再比较更新前后的外连、服务与进程差集，最后用 SBOM 列出谁安装了该版本。签名通过不能单独关闭告警。",
      "triage": [
        "签名是否有效？",
        "哪些主机已装该版本？",
        "更新后是否出现罕见外连？",
        "依赖是否来自预期仓库？"
      ],
      "falsePositives": "正常版本发布也会改变行为。要对照厂商说明与分批观察结果。",
      "sample": {
        "caption": "更新后对照（消毒）",
        "language": "log",
        "snippet": "product=vendor_agent version=new signature=valid\nhosts_updated=many post_update outbound=rare",
        "notes": "签名有效但更新后罕见外连，不能结案。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定版本、主机清单与行为偏离，并留下可复核记录。",
        "evidence": "更新系统、SBOM、EDR。"
      },
      {
        "phase": "contain",
        "action": "暂停继续推送，隔离高置信主机，并留下可复核记录。",
        "evidence": "推送暂停。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "回滚或替换问题版本，轮换相关信任，并留下可复核记录。",
        "evidence": "回滚记录。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复受管版本，验证行为回到基线，并留下可复核记录。",
        "evidence": "行为抽检。、时间线。"
      }
    ],
    "lab": {
      "title": "签名通过后仍要看行为",
      "brief": "判断能否结案。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "signature=valid sbom_hit=true post_update_baseline=broken",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明为何不能因签名结案。",
        "写出合法新版本功能变化造成误报的条件。",
        "映射到供应链/受信任关系类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照供应链妥协；防御是 SBOM、签名加行为观察。"
    },
    "roles": {
      "soc": "更新后行为偏离立即升级。",
      "ir": "定已安装范围并协调回滚。",
      "appsec": "维护 SBOM，限制官方通道，分批观察更新。"
    },
    "interview": [
      {
        "prompt": "签名有效为什么仍可能出事？",
        "expected": "客户验证的是发布物与密钥；构建或签名环境失守时，签名校验仍可通过，所以还要核对来源与更新后行为。"
      },
      {
        "prompt": "没有 SBOM 时应急会卡在哪里？",
        "expected": "没有 SBOM 与资产绑定，就无法快速列出受影响主机，响应会被人工盘点拖慢，遏制窗口被拉长。"
      }
    ]
  }
}
