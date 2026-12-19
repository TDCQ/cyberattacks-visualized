import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { VisualKind } from '../data/attacks'

type Props = {
  kind: VisualKind
  title: string
  focus?: 'overview' | 'mechanism' | 'impact' | 'defend'
  variant?: 'course' | 'legacy'
  lang?: 'zh' | 'en'
}

function t(lang: 'zh' | 'en', zh: string, en: string) {
  return lang === 'zh' ? zh : en
}

function Node({
  x,
  y,
  label,
  tone = 'teal',
  pulse = false,
}: {
  x: number
  y: number
  label: string
  tone?: 'teal' | 'amber' | 'rose' | 'muted'
  pulse?: boolean
}) {
  const fill =
    tone === 'amber'
      ? 'var(--accent-amber)'
      : tone === 'rose'
        ? 'var(--accent-rose)'
        : tone === 'muted'
          ? 'var(--schematic-muted)'
          : 'var(--accent-teal)'
  return (
    <g transform={`translate(${x} ${y})`}>
      {pulse && (
        <circle r={28} fill={fill} opacity="0.15" style={{ animation: 'pulse-ring 2.4s ease-in-out infinite' }} />
      )}
      <circle r={18} fill="var(--schematic-ink)" stroke={fill} strokeWidth="2.5" />
      <text textAnchor="middle" y={42} fill="var(--schematic-muted)" fontSize="11" fontFamily="var(--font-body)">
        {label}
      </text>
    </g>
  )
}

function PathLine({
  d,
  tone = 'teal',
  dashed = false,
}: {
  d: string
  tone?: 'teal' | 'amber' | 'rose' | 'muted'
  dashed?: boolean
}) {
  const stroke =
    tone === 'amber'
      ? 'var(--accent-amber)'
      : tone === 'rose'
        ? 'var(--accent-rose)'
        : tone === 'muted'
          ? 'var(--schematic-muted)'
          : 'var(--accent-teal)'
  return (
    <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth="2"
      strokeOpacity="0.7"
      strokeDasharray={dashed ? '6 6' : undefined}
      style={dashed ? { animation: 'dash 1.2s linear infinite' } : undefined}
    />
  )
}

function Packet({ pathId, delay = 0, tone = 'teal' }: { pathId: string; delay?: number; tone?: 'teal' | 'amber' | 'rose' }) {
  const fill = tone === 'amber' ? 'var(--accent-amber)' : tone === 'rose' ? 'var(--accent-rose)' : 'var(--accent-teal)'
  return (
    <circle r={5} fill={fill}>
      <animateMotion dur="2.4s" begin={`${delay}s`} repeatCount="indefinite" rotate="auto">
        <mpath href={`#${pathId}`} />
      </animateMotion>
    </circle>
  )
}

function Frame({
  children,
  caption,
  focus = 'overview',
}: {
  children: ReactNode
  caption: string
  focus?: 'overview' | 'mechanism' | 'impact' | 'defend'
}) {
  return (
    <div className={`schematic-shell flex flex-col focus-${focus}`}>
      <div className="flex-1 flex items-center justify-center p-3 md:p-5">
        <svg viewBox="0 0 560 300" className="w-full h-auto max-h-[420px]" role="img" aria-label={caption}>
          {children}
        </svg>
      </div>
      <p className="schematic-caption">{caption}</p>
    </div>
  )
}

function MalwareFamily({ kind, lang, focus }: { kind: VisualKind; lang: 'zh' | 'en'; focus: Props['focus'] }) {
  const captions: Partial<Record<VisualKind, string>> = {
    virus: t(lang, '恶意代码附着在可信文件上，该文件被打开时才扩散。', 'Hostile code attaches to a trusted file, then spreads when that file is opened.'),
    ransomware: t(lang, '文件变成上锁的保险库；恢复依赖备份，而不是承诺。', 'Files become locked vaults; recovery depends on backups, not promises.'),
    trojan: t(lang, '看似礼物的安装程序里藏着未声明的第二组件。', 'A gift-shaped installer hides a second undeclared component inside.'),
    spyware: t(lang, '安静的传感器观察活动，并把观察结果送出设备。', 'Quiet sensors watch activity and siphon observations outward.'),
    adware: t(lang, '多余广告层挤占浏览器，并打开高风险跳转。', 'Unwanted ad layers crowd the browser and open risky detours.'),
    infostealer: t(lang, '设备上的秘密被悄悄取走，系统却不一定崩溃。', 'Valuable secrets are scooped from the device without a dramatic crash.'),
    botnet: t(lang, '许多失陷设备听从同一个远程控制端。', 'Many infected devices answer one remote controller.'),
    worm: t(lang, '可自我复制的代码沿网络从一台主机跳到下一台。', 'Self-copying code hops host to host across the network.'),
    keylogger: t(lang, '按键被记录，其中包括口令。', 'Every keystroke is recorded — including passwords.'),
    rootkit: t(lang, '伪装层把恶意进程藏出正常视野。', 'Camouflage hides malicious processes from normal view.'),
  }

  if (kind === 'ransomware') {
    return (
      <Frame caption={captions.ransomware!} focus={focus}>
        <rect x={60} y={70} width={160} height={140} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
        <text x={140} y={145} textAnchor="middle" fill="var(--schematic-text)" fontSize="14" fontFamily="var(--font-body)">
          {t(lang, '你的文件', 'Your files')}
        </text>
        <motion.g initial={{ opacity: 0.2 }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 2.2, repeat: Infinity }}>
          <rect x={320} y={70} width={160} height={140} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-rose)" strokeWidth="2" />
          <path d="M380 120v20h40v40H360v-40h12v-12a20 20 0 1140 0" fill="none" stroke="var(--accent-amber)" strokeWidth="3" />
          <text x={400} y={195} textAnchor="middle" fill="var(--accent-rose)" fontSize="12" fontFamily="var(--font-body)">
            {t(lang, '已锁定', 'Locked')}
          </text>
        </motion.g>
        <PathLine d="M230 140 H310" tone="rose" dashed />
      </Frame>
    )
  }

  if (kind === 'trojan') {
    return (
      <Frame caption={captions.trojan!} focus={focus}>
        <rect x={90} y={60} width={180} height={180} rx="18" fill="var(--schematic-panel)" stroke="var(--accent-amber)" strokeWidth="2" />
        <text x={180} y={150} textAnchor="middle" fill="var(--schematic-text)" fontSize="15" fontFamily="var(--font-body)">
          {t(lang, '“有用软件”', '“Useful app”')}
        </text>
        <motion.rect
          x={330}
          y={100}
          width={120}
          height={100}
          rx="14"
          fill="var(--accent-rose)"
          initial={{ scale: 0.8, opacity: 0.5 }}
          animate={{ scale: [0.9, 1.05, 0.9], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <text x={390} y={155} textAnchor="middle" fill="var(--schematic-ink)" fontSize="13" fontWeight="700" fontFamily="var(--font-body)">
          {t(lang, '隐藏组件', 'Hidden')}
        </text>
        <PathLine d="M280 150 H320" tone="amber" dashed />
      </Frame>
    )
  }

  if (kind === 'botnet') {
    return (
      <Frame caption={captions.botnet!} focus={focus}>
        <Node x={280} y={70} label={t(lang, '控制端', 'Controller')} tone="rose" pulse />
        <Node x={120} y={210} label={t(lang, '设备', 'Device')} tone="muted" />
        <Node x={280} y={230} label={t(lang, '设备', 'Device')} tone="muted" />
        <Node x={440} y={210} label={t(lang, '设备', 'Device')} tone="muted" />
        <PathLine d="M280 90 C200 120 140 160 120 190" tone="rose" dashed />
        <PathLine d="M280 90 C280 140 280 170 280 210" tone="rose" dashed />
        <PathLine d="M280 90 C360 120 420 160 440 190" tone="rose" dashed />
      </Frame>
    )
  }

  if (kind === 'worm') {
    return (
      <Frame caption={captions.worm!} focus={focus}>
        <Node x={100} y={150} label={t(lang, '主机 A', 'Host A')} tone="rose" pulse />
        <Node x={280} y={150} label={t(lang, '主机 B', 'Host B')} tone="amber" />
        <Node x={460} y={150} label={t(lang, '主机 C', 'Host C')} tone="teal" />
        <PathLine d="M120 150 H255" tone="rose" dashed />
        <PathLine d="M305 150 H435" tone="amber" dashed />
        <defs>
          <path id="worm-path" d="M120 150 H255 H435" />
        </defs>
        <Packet pathId="worm-path" tone="rose" />
      </Frame>
    )
  }

  if (kind === 'rootkit') {
    return (
      <Frame caption={captions.rootkit!} focus={focus}>
        <rect x={80} y={50} width={400} height={200} rx="18" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
        <text x={280} y={90} textAnchor="middle" fill="var(--schematic-muted)" fontSize="13" fontFamily="var(--font-body)">
          {t(lang, '管理员平时看见的层', 'What admins normally see')}
        </text>
        <Node x={180} y={160} label={t(lang, '应用', 'Apps')} tone="teal" />
        <Node x={280} y={160} label={t(lang, '系统', 'OS')} tone="teal" />
        <g opacity="0.35" style={{ animation: 'blink-warn 2s ease-in-out infinite' }}>
          <Node x={400} y={160} label={t(lang, '隐藏', 'Hidden')} tone="rose" />
        </g>
        <text x={280} y={235} textAnchor="middle" fill="var(--accent-rose)" fontSize="12" fontFamily="var(--font-body)">
          {t(lang, '伪装层', 'Camouflage layer')}
        </text>
      </Frame>
    )
  }

  const victimLabel =
    kind === 'keylogger'
      ? t(lang, '键盘', 'Keyboard')
      : kind === 'adware'
        ? t(lang, '浏览器', 'Browser')
        : kind === 'spyware'
          ? t(lang, '活动', 'Activity')
          : t(lang, '设备', 'Device')
  const outLabel =
    kind === 'infostealer' || kind === 'spyware' || kind === 'keylogger'
      ? t(lang, '攻击方', 'Attacker')
      : t(lang, '扩散', 'Spread')

  return (
    <Frame
      caption={captions[kind] ?? t(lang, '恶意软件未经邀请落地并行动。', 'Malicious software lands and acts without invitation.')}
      focus={focus}
    >
      <Node x={140} y={150} label={t(lang, '用户动作', 'User action')} tone="amber" />
      <Node x={300} y={150} label={victimLabel} tone="teal" pulse />
      <Node x={460} y={150} label={outLabel} tone="rose" />
      <defs>
        <path id="mal-a" d="M160 150 H275" />
        <path id="mal-b" d="M325 150 H435" />
      </defs>
      <PathLine d="M160 150 H275" tone="amber" dashed />
      <PathLine d="M325 150 H435" tone="rose" dashed />
      <Packet pathId="mal-a" tone="amber" />
      <Packet pathId="mal-b" delay={0.8} tone="rose" />
    </Frame>
  )
}

function SocialFamily({ kind, lang, focus }: { kind: VisualKind; lang: 'zh' | 'en'; focus: Props['focus'] }) {
  const captions: Partial<Record<VisualKind, string>> = {
    phishing: t(lang, '仿冒消息制造紧迫感，让人信任错误的地方。', 'A lookalike message pushes urgency so someone trusts the wrong place.'),
    spear: t(lang, '个人信息让单个目标觉得这封信是写给他的。', 'Personal details make a single target feel like the message was meant for them.'),
    whaling: t(lang, '高管被高风险、高紧迫的故事吸引。', 'Executives are lured with high-stakes, high-urgency stories.'),
    baiting: t(lang, '诱人的回报藏起了接受它的真实代价。', 'A tempting reward hides the real cost of taking it.'),
    pretext: t(lang, '编造的角色——“IT”“银行”“法务”——换来错置的信任。', 'A fabricated role — “IT”, “bank”, “legal” — earns misplaced trust.'),
  }

  if (kind === 'baiting') {
    return (
      <Frame caption={captions.baiting!} focus={focus}>
        <motion.rect
          x={200}
          y={90}
          width={160}
          height={100}
          rx="12"
          fill="var(--accent-amber)"
          animate={{ y: [90, 82, 90] }}
          transition={{ duration: 2.4, repeat: Infinity }}
        />
        <text x={280} y={145} textAnchor="middle" fill="var(--schematic-ink)" fontSize="14" fontWeight="700" fontFamily="var(--font-body)">
          {t(lang, '诱人提议', 'Tempting offer')}
        </text>
        <Node x={280} y={240} label={t(lang, '受害设备', 'Victim device')} tone="rose" />
        <PathLine d="M280 195 V215" tone="amber" dashed />
      </Frame>
    )
  }

  return (
    <Frame caption={captions[kind] ?? t(lang, '信任被转向攻击方控制的故事。', 'Trust is redirected toward an attacker-controlled story.')} focus={focus}>
      <Node x={100} y={150} label={t(lang, '攻击方', 'Attacker')} tone="rose" pulse />
      <Node
        x={280}
        y={80}
        label={kind === 'whaling' ? t(lang, '高管', 'Executive') : kind === 'spear' ? t(lang, '目标', 'Target') : t(lang, '受害者', 'Victim')}
        tone="amber"
      />
      <Node x={460} y={150} label={t(lang, '仿冒处', 'Lookalike')} tone="muted" />
      <PathLine d="M120 140 C180 100 220 90 255 85" tone="rose" dashed />
      <PathLine d="M305 90 C360 100 400 120 435 140" tone="amber" dashed />
      <text x={280} y={210} textAnchor="middle" fill="var(--schematic-muted)" fontSize="12" fontFamily="var(--font-body)">
        {kind === 'pretext' ? t(lang, '编造情景', 'Fabricated scenario') : t(lang, '冒充 + 紧迫', 'Impersonation + urgency')}
      </text>
    </Frame>
  )
}

function NetworkFamily({ kind, lang, focus }: { kind: VisualKind; lang: 'zh' | 'en'; focus: Props['focus'] }) {
  if (kind === 'dos' || kind === 'ddos') {
    const many = kind === 'ddos'
    return (
      <Frame
        caption={
          many
            ? t(lang, '许多来源淹没同一目标，直到无法服务真实用户。', 'Many sources flood one target until it cannot serve real users.')
            : t(lang, '请求洪流压垮单一服务。', 'A flood of requests overwhelms a single service.')
        }
        focus={focus}
      >
        {many ? (
          <>
            <Node x={80} y={70} label={t(lang, '受控机', 'Bot')} tone="rose" />
            <Node x={80} y={150} label={t(lang, '受控机', 'Bot')} tone="rose" />
            <Node x={80} y={230} label={t(lang, '受控机', 'Bot')} tone="rose" />
          </>
        ) : (
          <Node x={100} y={150} label={t(lang, '来源', 'Source')} tone="rose" pulse />
        )}
        <rect x={360} y={90} width={140} height={120} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
        <text x={430} y={155} textAnchor="middle" fill="var(--schematic-text)" fontSize="14" fontFamily="var(--font-body)">
          {t(lang, '服务', 'Service')}
        </text>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle
            key={i}
            cx={many ? 160 : 180}
            cy={60}
            r={4}
            fill="var(--accent-rose)"
            style={{ animation: `flood 1.6s ${i * 0.25}s linear infinite` }}
          />
        ))}
        <PathLine d={many ? 'M110 70 H350' : 'M125 150 H350'} tone="rose" dashed />
        {many && (
          <>
            <PathLine d="M110 150 H350" tone="rose" dashed />
            <PathLine d="M110 230 H350" tone="rose" dashed />
          </>
        )}
      </Frame>
    )
  }

  if (kind === 'dns') {
    return (
      <Frame caption={t(lang, '被污染的名字查询把用户送到错误地址。', 'A poisoned name lookup sends users to the wrong address.')} focus={focus}>
        <Node x={100} y={150} label={t(lang, '用户', 'User')} tone="teal" />
        <Node x={280} y={80} label="DNS" tone="amber" pulse />
        <Node x={280} y={220} label={t(lang, '仿冒站点', 'Fake site')} tone="rose" />
        <Node x={460} y={150} label={t(lang, '真实站点', 'Real site')} tone="muted" />
        <PathLine d="M120 140 C180 100 220 85 255 85" tone="amber" dashed />
        <PathLine d="M280 105 V195" tone="rose" dashed />
        <PathLine d="M305 220 C360 200 400 170 435 155" tone="muted" dashed />
      </Frame>
    )
  }

  if (kind === 'arp' || kind === 'ip-spoof') {
    return (
      <Frame
        caption={
          kind === 'arp'
            ? t(lang, '本地设备被误导：谁拥有某个地址。', 'Local devices are tricked about who owns an address.')
            : t(lang, '数据包声称一个伪造的回信地址。', 'Packets claim a forged return address.')
        }
        focus={focus}
      >
        <Node x={120} y={150} label={t(lang, '发送方', 'Sender')} tone="teal" />
        <Node x={280} y={80} label={t(lang, '真实终点', 'True dest')} tone="muted" />
        <Node x={280} y={220} label={t(lang, '攻击方', 'Attacker')} tone="rose" pulse />
        <Node x={440} y={150} label={t(lang, '网络', 'Network')} tone="amber" />
        <PathLine d="M145 140 C200 100 230 90 255 90" tone="muted" dashed />
        <PathLine d="M145 160 C200 200 230 210 255 210" tone="rose" dashed />
      </Frame>
    )
  }

  return (
    <Frame caption={t(lang, '你与服务之间的流量在中间被观察或改写。', 'Traffic between you and a service is observed or altered in the middle.')} focus={focus}>
      <Node x={90} y={150} label={t(lang, '你', 'You')} tone="teal" />
      <Node x={280} y={150} label={t(lang, '中间位置', 'Middle')} tone="rose" pulse />
      <Node x={470} y={150} label={t(lang, '服务', 'Service')} tone="amber" />
      <defs>
        <path id="mitm-a" d="M110 150 H255" />
        <path id="mitm-b" d="M305 150 H445" />
      </defs>
      <PathLine d="M110 150 H255" tone="rose" dashed />
      <PathLine d="M305 150 H445" tone="rose" dashed />
      <Packet pathId="mitm-a" tone="teal" />
      <Packet pathId="mitm-b" delay={1} tone="amber" />
    </Frame>
  )
}

function VulnFamily({ kind, lang, focus }: { kind: VisualKind; lang: 'zh' | 'en'; focus: Props['focus'] }) {
  const captions: Partial<Record<VisualKind, string>> = {
    sqli: t(lang, '未受信任的输入改变了数据库被要求做的事。', 'Untrusted input changes what the database is asked to do.'),
    xss: t(lang, '注入的脚本在他人浏览器里，像本站代码一样运行。', 'Injected script runs in another user’s browser as if it were the site.'),
    csrf: t(lang, '已登录的浏览器被推去执行非本意动作。', 'A logged-in browser is nudged into an unwanted action.'),
    clickjack: t(lang, '不可见层偷走了一次点击的真实含义。', 'Invisible layers steal the meaning of a click.'),
    session: t(lang, '被偷走的会话令牌变成被偷走的身份。', 'A stolen session token becomes a stolen identity.'),
    zeroday: t(lang, '缺陷在防御者拿到补丁之前被滥用。', 'A flaw is abused before defenders have a patch.'),
  }

  if (kind === 'clickjack') {
    return (
      <Frame caption={captions.clickjack!} focus={focus}>
        <rect x={120} y={70} width={320} height={160} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
        <text x={280} y={130} textAnchor="middle" fill="var(--schematic-text)" fontSize="14" fontFamily="var(--font-body)">
          {t(lang, '你以为点到的', 'What you think you click')}
        </text>
        <motion.rect
          x={200}
          y={150}
          width={160}
          height={48}
          rx="10"
          fill="rgba(239,107,123,0.35)"
          stroke="var(--accent-rose)"
          animate={{ opacity: [0.35, 0.85, 0.35] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <text x={280} y={180} textAnchor="middle" fill="var(--accent-rose)" fontSize="12" fontFamily="var(--font-body)">
          {t(lang, '隐藏控件', 'Hidden control')}
        </text>
      </Frame>
    )
  }

  if (kind === 'zeroday') {
    return (
      <Frame caption={captions.zeroday!} focus={focus}>
        <rect x={80} y={80} width={200} height={140} rx="16" fill="var(--schematic-panel)" stroke="var(--schematic-muted)" strokeWidth="2" strokeDasharray="6 6" />
        <text x={180} y={155} textAnchor="middle" fill="var(--schematic-muted)" fontSize="13" fontFamily="var(--font-body)">
          {t(lang, '未知缺陷', 'Unknown flaw')}
        </text>
        <Node x={400} y={150} label={t(lang, '暴露窗口', 'Exposure window')} tone="rose" pulse />
        <PathLine d="M290 150 H375" tone="rose" dashed />
        <text x={280} y={260} textAnchor="middle" fill="var(--accent-amber)" fontSize="12" fontFamily="var(--font-body)">
          {t(lang, '补丁时间为零', 'Zero days of patch time')}
        </text>
      </Frame>
    )
  }

  return (
    <Frame caption={captions[kind] ?? t(lang, '软件弱点被转成非预期动作。', 'A software weakness is turned into an unintended action.')} focus={focus}>
      <Node x={110} y={150} label={t(lang, '输入', 'Input')} tone="amber" />
      <Node
        x={280}
        y={150}
        label={kind === 'sqli' ? t(lang, '数据库', 'Database') : kind === 'session' ? t(lang, '会话', 'Session') : t(lang, '应用', 'App')}
        tone="teal"
        pulse
      />
      <Node x={450} y={150} label={t(lang, '影响', 'Impact')} tone="rose" />
      <PathLine d="M135 150 H255" tone="amber" dashed />
      <PathLine d="M305 150 H425" tone="rose" dashed />
    </Frame>
  )
}

function OtherFamily({ kind, lang, focus }: { kind: VisualKind; lang: 'zh' | 'en'; focus: Props['focus'] }) {
  if (kind === 'bruteforce' || kind === 'spray' || kind === 'stuffing') {
    const label =
      kind === 'spray'
        ? t(lang, '多账户 × 少量口令', 'Many accounts × few passwords')
        : kind === 'stuffing'
          ? t(lang, '复用的泄露对', 'Reused breach pairs')
          : t(lang, '多猜测 × 单账户', 'Many guesses × one account')
    return (
      <Frame caption={label} focus={focus}>
        <Node x={120} y={150} label={t(lang, '攻击方', 'Attacker')} tone="rose" pulse />
        <rect x={240} y={70} width={220} height={160} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-amber)" strokeWidth="2" />
        {[0, 1, 2, 3].map((i) => (
          <motion.rect
            key={i}
            x={270}
            y={95 + i * 32}
            width={160}
            height={18}
            rx="4"
            fill={i === 2 ? 'var(--accent-teal)' : 'var(--schematic-ink)'}
            animate={i === 2 ? { opacity: [0.5, 1, 0.5] } : undefined}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        ))}
        <PathLine d="M145 150 H235" tone="rose" dashed />
      </Frame>
    )
  }

  if (kind === 'supply' || kind === 'watering') {
    return (
      <Frame
        caption={
          kind === 'supply'
            ? t(lang, '受信任的供应商或更新变成投递路径。', 'A trusted vendor or update becomes the delivery path.')
            : t(lang, '群体本已信任的站点被污染。', 'A site the community already trusts is poisoned.')
        }
        focus={focus}
      >
        <Node
          x={100}
          y={150}
          label={kind === 'supply' ? t(lang, '供应商', 'Vendor') : t(lang, '热门站点', 'Popular site')}
          tone="amber"
          pulse
        />
        <Node x={280} y={150} label={t(lang, '信任路径', 'Trust path')} tone="rose" />
        <Node x={460} y={150} label={t(lang, '受害者', 'Victims')} tone="teal" />
        <PathLine d="M125 150 H255" tone="amber" dashed />
        <PathLine d="M305 150 H435" tone="rose" dashed />
      </Frame>
    )
  }

  if (kind === 'insider') {
    return (
      <Frame caption={t(lang, '已授权访问被滥用——故意或失误。', 'Authorized access is misused — on purpose or by accident.')} focus={focus}>
        <rect x={80} y={60} width={400} height={180} rx="18" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
        <text x={280} y={100} textAnchor="middle" fill="var(--schematic-muted)" fontSize="13" fontFamily="var(--font-body)">
          {t(lang, '边界之内', 'Inside the perimeter')}
        </text>
        <Node x={200} y={170} label={t(lang, '受信用户', 'Trusted user')} tone="amber" />
        <Node x={360} y={170} label={t(lang, '敏感数据', 'Sensitive data')} tone="rose" pulse />
        <PathLine d="M225 170 H335" tone="amber" dashed />
      </Frame>
    )
  }

  if (kind === 'breach') {
    return (
      <Frame
        caption={t(lang, '敏感数据离开原定边界——常常由多种手法叠加。', 'Sensitive data leaves its intended boundary — often via several techniques combined.')}
        focus={focus}
      >
        <Node x={120} y={100} label={t(lang, '系统', 'Systems')} tone="teal" />
        <Node x={120} y={200} label={t(lang, '人员', 'People')} tone="amber" />
        <Node x={300} y={150} label={t(lang, '边界', 'Boundary')} tone="muted" />
        <Node x={460} y={150} label={t(lang, '暴露', 'Exposure')} tone="rose" pulse />
        <PathLine d="M145 110 C220 120 250 140 275 145" tone="teal" dashed />
        <PathLine d="M145 190 C220 180 250 160 275 155" tone="amber" dashed />
        <PathLine d="M325 150 H435" tone="rose" dashed />
      </Frame>
    )
  }

  return (
    <Frame
      caption={
        kind === 'espionage'
          ? t(lang, '安静、耐心地窃取具有战略价值的秘密。', 'Quiet, patient theft of secrets for strategic gain.')
          : t(lang, '隐蔽入口绕过正常认证。', 'A hidden entrance bypasses normal authentication.')
      }
      focus={focus}
    >
      <rect x={160} y={70} width={240} height={160} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
      <text x={280} y={120} textAnchor="middle" fill="var(--schematic-text)" fontSize="14" fontFamily="var(--font-body)">
        {t(lang, '正门', 'Front door')}
      </text>
      <Node x={100} y={220} label={t(lang, '隐蔽路径', 'Hidden path')} tone="rose" pulse />
      <Node x={460} y={150} label={kind === 'espionage' ? t(lang, '秘密', 'Secrets') : t(lang, '控制', 'Control')} tone="amber" />
      <PathLine d="M125 210 C180 210 200 180 220 160" tone="rose" dashed />
      <PathLine d="M400 150 H435" tone="amber" dashed />
    </Frame>
  )
}

export function Schematic({ kind, title, focus = 'overview', variant = 'course', lang = 'zh' }: Props) {
  const malware: VisualKind[] = [
    'virus',
    'ransomware',
    'trojan',
    'spyware',
    'adware',
    'infostealer',
    'botnet',
    'worm',
    'keylogger',
    'rootkit',
  ]
  const social: VisualKind[] = ['phishing', 'spear', 'whaling', 'baiting', 'pretext']
  const network: VisualKind[] = ['dos', 'ddos', 'mitm', 'ip-spoof', 'arp', 'dns']
  const vuln: VisualKind[] = ['sqli', 'xss', 'csrf', 'clickjack', 'session', 'zeroday']

  let body: ReactNode
  if (malware.includes(kind)) body = <MalwareFamily kind={kind} lang={lang} focus={focus} />
  else if (social.includes(kind)) body = <SocialFamily kind={kind} lang={lang} focus={focus} />
  else if (network.includes(kind)) body = <NetworkFamily kind={kind} lang={lang} focus={focus} />
  else if (vuln.includes(kind)) body = <VulnFamily kind={kind} lang={lang} focus={focus} />
  else body = <OtherFamily kind={kind} lang={lang} focus={focus} />

  return (
    <motion.div
      key={title + kind + focus + variant + lang}
      className={`schematic-wrap schematic-${variant} schematic-focus-${focus}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {body}
    </motion.div>
  )
}
