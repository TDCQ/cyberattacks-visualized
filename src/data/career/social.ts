import type { CareerDepth } from '../lesson-depth-types.ts'

export const socialCareer: Record<string, CareerDepth> = {
  "phishing": {
    "prerequisites": [
      {
        "topic": "DNS 最终主机、TLS 证书名称与身份认证",
        "why": "显示名可模仿；分析师核对解析后的主机、证书是否匹配，以及随后是否出现新会话。"
      },
      {
        "topic": "邮件身份：显示名与域对齐",
        "why": "用户看见的品牌不等于协议层发件域。"
      },
      {
        "topic": "DNS 与最终 URL 主机",
        "why": "链接文字与落地主机可以不一致。"
      },
      {
        "topic": "会话与多因素认证",
        "why": "秘密交出后，下游登录才是接管证据。"
      }
    ],
    "analyst": {
      "artifacts": [
        "邮件头与对齐结果",
        "点击后的最终主机",
        "用户报告",
        "IdP 新设备或新授权"
      ],
      "howToRead": "先读对齐与信封域，再解析最终主机，最后看是否已有真实登录。不要只根据主题语气结案。",
      "triage": [
        "对齐是否失败？",
        "最终主机是否仿冒品牌？",
        "是否有人已提交秘密？",
        "邮箱规则是否随后被改？"
      ],
      "falsePositives": "合法营销邮件也可能来自第三方发送域。要对齐策略与供应商清单，而不是所有外部域都当钓鱼。",
      "sample": {
        "caption": "邮件与登录联合（消毒）",
        "language": "log",
        "snippet": "mail dmarc=fail display_brand=payroll\nproxy final_host=lookalike\nidp login device=new",
        "notes": "对齐失败 + 仿冒主机 + 新设备登录，按接管升级。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定邮件、点击与登录证据，并留下可复核记录。",
        "evidence": "网关、代理、IdP。"
      },
      {
        "phase": "contain",
        "action": "吊销会话，隔离邮箱，阻断仿冒主机，并留下可复核记录。",
        "evidence": "吊销与阻断。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "清除邮箱规则与恶意授权，并留下可复核记录。",
        "evidence": "规则与 OAuth 审计。"
      },
      {
        "phase": "recover",
        "action": "恢复邮箱，通知通讯录范围，加强报告。",
        "evidence": "规则还原、用户通知。"
      }
    ],
    "lab": {
      "title": "读懂对齐失败",
      "brief": "根据消毒头字段写出分诊。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "From display=Payroll@trusted.example\nReturn-Path=other.example\ndmarc=fail",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "指出决策应依据哪一字段。",
        "写出第三方发送造成误报时要核对的清单。",
        "映射到钓鱼类公开技术分类名称。"
      ],
      "techniqueMap": "公开分类可对照钓鱼；防御是对齐检查、报告与抗钓鱼多因素认证。"
    },
    "roles": {
      "soc": "分诊用户报告，核对对齐与最终主机。",
      "ir": "若已登录，定接管范围并吊销会话。",
      "appsec": "推动登录页与邮件域的品牌保护、抗钓鱼认证。"
    },
    "interview": [
      {
        "prompt": "为什么「看起来像公司邮件」不够？",
        "expected": "显示名与页面外观都可以模仿；分析师要看发件域对齐、DNS 解析后的最终主机、TLS 证书名称，以及用户是否提交了秘密。"
      },
      {
        "prompt": "用户已点击后分析师先做什么？",
        "expected": "不能只删邮件：要查是否已提交秘密、是否出现新会话或邮箱规则变更，并按身份事件而不是垃圾邮件关闭。"
      }
    ]
  },
  "spear-phishing": {
    "prerequisites": [
      {
        "topic": "身份核验与邮件认证（显示名不等于域）",
        "why": "定制语境会绕过「看起来熟」的判断；批准与登录必须走已登记的身份与带外通道。"
      },
      {
        "topic": "组织流程：付款与权限变更",
        "why": "定向诱饵常推动敏感动作，而不只是偷口令。"
      },
      {
        "topic": "邮件网关对低量信件的局限",
        "why": "少量高语境信件更容易漏过信誉模型。"
      },
      {
        "topic": "带外核实",
        "why": "敏感动作必须离开收件箱。"
      }
    ],
    "analyst": {
      "artifacts": [
        "针对财务/人事的低量来信",
        "主数据变更",
        "审批轨迹",
        "用户报告"
      ],
      "howToRead": "看收件人是否集中在能改账或授权的角色，以及是否要求绕过常规核实。网关未拦截不等于安全。",
      "triage": [
        "敏感动作是否只凭一封邮件启动？",
        "收款信息是否刚被改？",
        "是否完成带外核实？",
        "发件语境是否异常精确？"
      ],
      "falsePositives": "真实供应商也会发紧急对账邮件。要用已登记渠道核实，而不是用邮件里的电话。",
      "sample": {
        "caption": "财务动作（消毒）",
        "language": "log",
        "snippet": "mail to=finance count=3 urgent=true\nvendor_bank_change=requested oob_verify=not_done",
        "notes": "低量财务信 + 改账请求 + 未核实，升级并冻结变更。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定邮件、收款主数据与审批状态，并留下可复核记录。",
        "evidence": "邮件、ERP 审计。"
      },
      {
        "phase": "contain",
        "action": "冻结相关付款与主数据变更，并留下可复核记录。",
        "evidence": "冻结工单。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "撤销未核实变更，检查是否已付款，并留下可复核记录。",
        "evidence": "变更回滚、付款状态。"
      },
      {
        "phase": "recover",
        "action": "恢复正确主数据，复盘核实流程，并留下可复核记录。",
        "evidence": "主数据校验。、时间线。"
      }
    ],
    "lab": {
      "title": "判断敏感动作是否越过核实",
      "brief": "阅读样例，决定是否冻结。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "request=change_vendor_account channel=email oob=false amount=high",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "写出应冻结的理由。",
        "写出真实供应商紧急变更时的正确核实路径。",
        "映射到鱼叉钓鱼类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照鱼叉钓鱼；防御是带外核实与双人复核。"
    },
    "roles": {
      "soc": "把财务定向信升级给业务与安全，而不是当普通垃圾邮件。",
      "ir": "若已付款，定资金与邮件接管范围。",
      "appsec": "把付款变更做成不可单邮件完成的流程。"
    },
    "interview": [
      {
        "prompt": "鱼叉和广谱钓鱼在检测上差在哪里？",
        "expected": "鱼叉邮件数量少、语境真，网关召回通常较差，所以流程控制与带外核实比再调一个关键词更重要。"
      },
      {
        "prompt": "为什么不能回拨邮件里提供的电话？",
        "expected": "对方改用电话或即时通讯「确认」时，仍可能是同一故事；必须走组织已登记的渠道与已知号码。"
      }
    ]
  },
  "whaling": {
    "prerequisites": [
      {
        "topic": "特权身份、授权与职责分离",
        "why": "高价值失败往往发生在代执行账户的授权，而不是高管邮箱文案本身。"
      },
      {
        "topic": "特权操作与职责分离",
        "why": "高管权威不能替代第二人批准。"
      },
      {
        "topic": "即时通讯与个人邮箱",
        "why": "豁免常发生在正式邮件系统之外。"
      },
      {
        "topic": "助理代理权限",
        "why": "失败常发生在代执行，而不是高管本人点击。"
      }
    ],
    "analyst": {
      "artifacts": [
        "紧急付款请求",
        "审批次数",
        "助理通道",
        "高管账户导出"
      ],
      "howToRead": "看批准人数是否被「紧急」降低，请求是否来自非正式通道，以及助理是否拥有与岗位不符的付款权。",
      "triage": [
        "是否要求保密并跳过流程？",
        "批准人数是否达标？",
        "通道是否为已审计系统？",
        "是否已发生导出或付款？"
      ],
      "falsePositives": "真实高管也会发紧急请求。政策应允许延迟核实，而不是禁止紧急本身。",
      "sample": {
        "caption": "审批轨迹（消毒）",
        "language": "log",
        "snippet": "payment urgent=true approvals=1 required=2 channel=chat override=claimed_exec",
        "notes": "批准不足且通道非正式，阻断。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定请求通道、审批与资金状态，并留下可复核记录。",
        "evidence": "聊天/邮件、财务系统。"
      },
      {
        "phase": "contain",
        "action": "冻结付款与导出，并留下可复核记录。",
        "evidence": "冻结记录。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "撤销未授权动作，审查助理权限，并留下可复核记录。",
        "evidence": "权限与付款回滚。"
      },
      {
        "phase": "recover",
        "action": "恢复双控流程，复盘豁免，并留下可复核记录。",
        "evidence": "流程验证。、时间线。"
      }
    ],
    "lab": {
      "title": "审计是否被紧急豁免",
      "brief": "判断该付款是否符合双控。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "required_approvals=2 actual=1 reason=ceo_urgent",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "说明为何应拦截。",
        "写出真实紧急付款仍须满足的条件。",
        "映射到高管定向钓鱼类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照捕鲸/高管钓鱼；防御是禁止豁免与双控。"
    },
    "roles": {
      "soc": "监控非正式通道上的付款请求并升级。",
      "ir": "若资金已出，启动欺诈响应与范围评估。",
      "appsec": "把财务系统改成紧急也不能减少批准人数。"
    },
    "interview": [
      {
        "prompt": "职位权威为什么不是认证因素？",
        "expected": "权威可以被假冒或施压；付款与权限变更必须走既定授权控制，紧急叙事不能单独豁免复核。"
      },
      {
        "prompt": "分析师为何要看助理权限？",
        "expected": "许多成功发生在代执行的助理或财务账户，而不是高管邮箱本身，所以要查实际批准人的身份日志。"
      }
    ]
  },
  "baiting": {
    "prerequisites": [
      {
        "topic": "操作系统：可移动介质与进程启动路径",
        "why": "诱饵落地后，可见信号是未受管介质上拉起的进程，以及随后的终端或身份异常。"
      },
      {
        "topic": "可移动介质与自动运行策略",
        "why": "设备类策略决定未知介质能否被执行。"
      },
      {
        "topic": "下载与宏策略",
        "why": "数字诱饵走同一执行边界。"
      },
      {
        "topic": "进程启动路径",
        "why": "从可移动盘或下载目录启动是可见信号。"
      }
    ],
    "analyst": {
      "artifacts": [
        "USB 插入日志",
        "从可移动盘启动的进程",
        "下载来源",
        "宏启用记录"
      ],
      "howToRead": "先看设备是否受管、插入是否在策略允许名单，再看是否有进程从该介质启动，最后看是否随后出现其他终端或身份告警。单独一次「插入了 U 盘」不能升级。",
      "triage": [
        "介质是否受管？",
        "是否禁用自动运行？",
        "进程路径是否在可移动盘？",
        "用户是否报告捡到介质？"
      ],
      "falsePositives": "员工使用已登记加密盘做工作也会产生插入日志。要对照设备清单。",
      "sample": {
        "caption": "介质与进程（消毒）",
        "language": "log",
        "snippet": "usb managed=false\nproc start path=removable parent=explorer",
        "notes": "未受管介质上启动进程，升级并隔离主机。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定插入与进程时间线，并留下可复核记录。",
        "evidence": "设备控制、EDR。"
      },
      {
        "phase": "contain",
        "action": "隔离主机，收缴介质，并留下可复核记录。",
        "evidence": "隔离与保管记录。"
      },
      {
        "phase": "eradicate",
        "action": "清除落地组件，检查同批次介质，并留下可复核记录。",
        "evidence": "清除记录。、时间线。"
      },
      {
        "phase": "recover",
        "action": "恢复主机，重申介质上交政策，并留下可复核记录。",
        "evidence": "基线与培训记录。"
      }
    ],
    "lab": {
      "title": "阅读插入与启动日志",
      "brief": "判断是否违反设备策略。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "usb id=unknown managed=false autorun_policy=disabled process_from_usb=true",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "指出违规点。",
        "写出已登记加密盘的误报条件。",
        "映射到复制到可移动介质或用户执行类公开分类。"
      ],
      "techniqueMap": "公开分类可对照可移动介质、用户执行；防御是设备控制。"
    },
    "roles": {
      "soc": "对未受管介质上的执行建单。",
      "ir": "检查是否已扩散到其他主机。",
      "appsec": "推动默认拒绝未受管大容量存储。"
    },
    "interview": [
      {
        "prompt": "为什么「自动运行已关闭」仍不够？",
        "expected": "关掉自动运行仍不够：用户仍可能手动打开未知文件，还需要设备控制、下载策略与进程启动路径审计。"
      },
      {
        "prompt": "数字诱饵和物理诱饵在日志上有何不同？",
        "expected": "前者多出现在代理日志与下载目录，后者多出现在设备插入事件与可移动盘路径上的新进程。"
      }
    ]
  },
  "pretexting": {
    "prerequisites": [
      {
        "topic": "身份认证：帮助台核验与会话生命周期",
        "why": "故事再完整也不能代替已登记的核验；重置之后要查新会话是否已被不该出现的人使用。"
      },
      {
        "topic": "帮助台身份核验",
        "why": "公开信息不能当认证。"
      },
      {
        "topic": "账户重置生命周期",
        "why": "重置第二因素是高风险动作。"
      },
      {
        "topic": "回调与工单",
        "why": "核验必须留下可审计记录。"
      }
    ],
    "analyst": {
      "artifacts": [
        "重置日志",
        "来电号码是否登记",
        "是否完成回调",
        "重置后的新设备登录"
      ],
      "howToRead": "先固定来电或来信渠道与工单号，再核对帮助台是否使用了已登记核验，最后查重置之后是否出现新设备会话或邮箱规则变化。故事完整不等于身份成立。",
      "triage": [
        "核验步骤是否完整？",
        "是否回拨已登记号码？",
        "帮助台是否单独关闭了多因素？",
        "重置后是否立刻新设备登录？"
      ],
      "falsePositives": "真实用户忘记设备也会请求重置。要看核验是否按脚本完成，而不是拒绝一切重置。",
      "sample": {
        "caption": "重置审计（消毒）",
        "language": "log",
        "snippet": "helpdesk reset user=exec mfa=cleared caller=unregistered callback=false\nidp login device=new minutes_later=3",
        "notes": "未登记来电 + 未回调 + 立刻新登录，按接管。"
      }
    },
    "irWorkflow": [
      {
        "phase": "detect",
        "action": "固定重置工单与随后登录，并留下可复核记录。",
        "evidence": "帮助台、IdP。"
      },
      {
        "phase": "contain",
        "action": "冻结账户，吊销新会话，并留下可复核记录。",
        "evidence": "冻结与吊销。、时间线。"
      },
      {
        "phase": "eradicate",
        "action": "恢复正确多因素绑定，审查帮助台权限。",
        "evidence": "绑定恢复、权限审查。"
      },
      {
        "phase": "recover",
        "action": "通知用户，复盘核验录音，并留下可复核记录。",
        "evidence": "通知与抽检。、时间线。"
      }
    ],
    "lab": {
      "title": "串联重置与登录",
      "brief": "判断该重置是否可放行。只阅读消毒字段，写出升级条件与误报条件。",
      "sample": {
        "caption": "实验样例（消毒）",
        "language": "log",
        "snippet": "ticket=verbal_only callback=not_performed mfa_reset=true",
        "notes": "只读字段，不运行任何工具。"
      },
      "tasks": [
        "指出缺失的控制。",
        "写出真实用户重置时仍须满足的核验。",
        "映射到借口/伪装类公开分类名称。"
      ],
      "techniqueMap": "公开分类可对照借口欺诈；防御是标准核验与权限分离。"
    },
    "roles": {
      "soc": "监控短时间大量重置并抽检录音。",
      "ir": "对已接管账户定范围。",
      "appsec": "限制帮助台单独关闭多因素的能力。"
    },
    "interview": [
      {
        "prompt": "为什么员工编号加生日不够当核验？",
        "expected": "工号、部门、近期工单这些常是公开或易收集信息，不能证明呼叫者身份；核验必须用已登记要素。"
      },
      {
        "prompt": "帮助台被骗后应急先做什么？",
        "expected": "一旦怀疑重置被骗：先冻结账户、吊销新会话，再查重置是否符合帮助台流程，而不是先让用户「再试一次登录」。"
      }
    ]
  }
}
