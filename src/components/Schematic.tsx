import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { VisualKind } from '../data/attacks'

type Props = {
  kind: VisualKind
  title: string
  focus?: 'overview' | 'mechanism' | 'impact' | 'defend'
  variant?: 'course' | 'legacy'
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

function MalwareFamily({ kind }: { kind: VisualKind }) {
  const captions: Partial<Record<VisualKind, string>> = {
    virus: 'Hostile code attaches to a trusted file, then spreads when that file is opened.',
    ransomware: 'Files become locked vaults; recovery depends on backups, not promises.',
    trojan: 'A gift-shaped installer hides a second payload inside.',
    spyware: 'Quiet sensors watch activity and siphon observations outward.',
    adware: 'Unwanted ad layers crowd the browser and open risky detours.',
    infostealer: 'Valuable secrets are scooped from the device without a dramatic crash.',
    botnet: 'Many infected devices answer one remote controller.',
    worm: 'Self-copying code hops host to host across the network.',
    keylogger: 'Every keystroke is recorded — including passwords.',
    rootkit: 'Camouflage hides malicious processes from normal view.',
  }

  if (kind === 'ransomware') {
    return (
      <Frame caption={captions.ransomware!}>
        <rect x={60} y={70} width={160} height={140} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
        <text x={140} y={145} textAnchor="middle" fill="var(--schematic-text)" fontSize="14" fontFamily="var(--font-body)">
          Your files
        </text>
        <motion.g initial={{ opacity: 0.2 }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 2.2, repeat: Infinity }}>
          <rect x={320} y={70} width={160} height={140} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-rose)" strokeWidth="2" />
          <path d="M380 120v20h40v40H360v-40h12v-12a20 20 0 1140 0" fill="none" stroke="var(--accent-amber)" strokeWidth="3" />
          <text x={400} y={195} textAnchor="middle" fill="var(--accent-rose)" fontSize="12" fontFamily="var(--font-body)">
            Locked
          </text>
        </motion.g>
        <PathLine d="M230 140 H310" tone="rose" dashed />
      </Frame>
    )
  }

  if (kind === 'trojan') {
    return (
      <Frame caption={captions.trojan!}>
        <rect x={90} y={60} width={180} height={180} rx="18" fill="var(--schematic-panel)" stroke="var(--accent-amber)" strokeWidth="2" />
        <text x={180} y={150} textAnchor="middle" fill="var(--schematic-text)" fontSize="15" fontFamily="var(--font-body)">
          “Useful app”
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
          Hidden
        </text>
        <PathLine d="M280 150 H320" tone="amber" dashed />
      </Frame>
    )
  }

  if (kind === 'botnet') {
    return (
      <Frame caption={captions.botnet!}>
        <Node x={280} y={70} label="Controller" tone="rose" pulse />
        <Node x={120} y={210} label="Device" tone="muted" />
        <Node x={280} y={230} label="Device" tone="muted" />
        <Node x={440} y={210} label="Device" tone="muted" />
        <PathLine d="M280 90 C200 120 140 160 120 190" tone="rose" dashed />
        <PathLine d="M280 90 C280 140 280 170 280 210" tone="rose" dashed />
        <PathLine d="M280 90 C360 120 420 160 440 190" tone="rose" dashed />
      </Frame>
    )
  }

  if (kind === 'worm') {
    return (
      <Frame caption={captions.worm!}>
        <Node x={100} y={150} label="Host A" tone="rose" pulse />
        <Node x={280} y={150} label="Host B" tone="amber" />
        <Node x={460} y={150} label="Host C" tone="teal" />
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
      <Frame caption={captions.rootkit!}>
        <rect x={80} y={50} width={400} height={200} rx="18" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
        <text x={280} y={90} textAnchor="middle" fill="var(--schematic-muted)" fontSize="13" fontFamily="var(--font-body)">
          What admins normally see
        </text>
        <Node x={180} y={160} label="Apps" tone="teal" />
        <Node x={280} y={160} label="OS" tone="teal" />
        <g opacity="0.35" style={{ animation: 'blink-warn 2s ease-in-out infinite' }}>
          <Node x={400} y={160} label="Hidden" tone="rose" />
        </g>
        <text x={280} y={235} textAnchor="middle" fill="var(--accent-rose)" fontSize="12" fontFamily="var(--font-body)">
          Camouflage layer
        </text>
      </Frame>
    )
  }

  // Default malware: virus / spyware / adware / infostealer / keylogger
  const victimLabel =
    kind === 'keylogger' ? 'Keyboard' : kind === 'adware' ? 'Browser' : kind === 'spyware' ? 'Activity' : 'Device'
  const outLabel =
    kind === 'infostealer' || kind === 'spyware' || kind === 'keylogger' ? 'Attacker' : 'Spread'

  return (
    <Frame caption={captions[kind] ?? 'Malicious software lands and acts without invitation.'}>
      <Node x={140} y={150} label="User action" tone="amber" />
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

function SocialFamily({ kind }: { kind: VisualKind }) {
  const captions: Partial<Record<VisualKind, string>> = {
    phishing: 'A lookalike message pushes urgency so someone trusts the wrong place.',
    spear: 'Personal details make a single target feel like the message was meant for them.',
    whaling: 'Executives are lured with high-stakes, high-urgency stories.',
    baiting: 'A tempting reward hides the real cost of taking it.',
    pretext: 'A fabricated role — “IT”, “bank”, “legal” — earns misplaced trust.',
  }

  if (kind === 'baiting') {
    return (
      <Frame caption={captions.baiting!}>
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
          Tempting offer
        </text>
        <Node x={280} y={240} label="Victim device" tone="rose" />
        <PathLine d="M280 195 V215" tone="amber" dashed />
      </Frame>
    )
  }

  return (
    <Frame caption={captions[kind] ?? 'Trust is redirected toward an attacker-controlled story.'}>
      <Node x={100} y={150} label="Attacker" tone="rose" pulse />
      <Node x={280} y={80} label={kind === 'whaling' ? 'Executive' : kind === 'spear' ? 'Target' : 'Victim'} tone="amber" />
      <Node x={460} y={150} label="Lookalike" tone="muted" />
      <PathLine d="M120 140 C180 100 220 90 255 85" tone="rose" dashed />
      <PathLine d="M305 90 C360 100 400 120 435 140" tone="amber" dashed />
      <text x={280} y={210} textAnchor="middle" fill="var(--schematic-muted)" fontSize="12" fontFamily="var(--font-body)">
        {kind === 'pretext' ? 'Fabricated scenario' : 'Impersonation + urgency'}
      </text>
    </Frame>
  )
}

function NetworkFamily({ kind }: { kind: VisualKind }) {
  if (kind === 'dos' || kind === 'ddos') {
    const many = kind === 'ddos'
    return (
      <Frame caption={many ? 'Many sources flood one target until it cannot serve real users.' : 'A flood of requests overwhelms a single service.'}>
        {many ? (
          <>
            <Node x={80} y={70} label="Bot" tone="rose" />
            <Node x={80} y={150} label="Bot" tone="rose" />
            <Node x={80} y={230} label="Bot" tone="rose" />
          </>
        ) : (
          <Node x={100} y={150} label="Source" tone="rose" pulse />
        )}
        <rect x={360} y={90} width={140} height={120} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
        <text x={430} y={155} textAnchor="middle" fill="var(--schematic-text)" fontSize="14" fontFamily="var(--font-body)">
          Service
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
      <Frame caption="A poisoned name lookup sends users to the wrong address.">
        <Node x={100} y={150} label="User" tone="teal" />
        <Node x={280} y={80} label="DNS" tone="amber" pulse />
        <Node x={280} y={220} label="Fake site" tone="rose" />
        <Node x={460} y={150} label="Real site" tone="muted" />
        <PathLine d="M120 140 C180 100 220 85 255 85" tone="amber" dashed />
        <PathLine d="M280 105 V195" tone="rose" dashed />
        <PathLine d="M305 220 C360 200 400 170 435 155" tone="muted" dashed />
      </Frame>
    )
  }

  if (kind === 'arp' || kind === 'ip-spoof') {
    return (
      <Frame caption={kind === 'arp' ? 'Local devices are tricked about who owns an address.' : 'Packets claim a forged return address.'}>
        <Node x={120} y={150} label="Sender" tone="teal" />
        <Node x={280} y={80} label="True dest" tone="muted" />
        <Node x={280} y={220} label="Attacker" tone="rose" pulse />
        <Node x={440} y={150} label="Network" tone="amber" />
        <PathLine d="M145 140 C200 100 230 90 255 90" tone="muted" dashed />
        <PathLine d="M145 160 C200 200 230 210 255 210" tone="rose" dashed />
      </Frame>
    )
  }

  // mitm
  return (
    <Frame caption="Traffic between you and a service is observed or altered in the middle.">
      <Node x={90} y={150} label="You" tone="teal" />
      <Node x={280} y={150} label="Middle" tone="rose" pulse />
      <Node x={470} y={150} label="Service" tone="amber" />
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

function VulnFamily({ kind }: { kind: VisualKind }) {
  const captions: Partial<Record<VisualKind, string>> = {
    sqli: 'Untrusted input changes what the database is asked to do.',
    xss: 'Injected script runs in another user’s browser as if it were the site.',
    csrf: 'A logged-in browser is nudged into an unwanted action.',
    clickjack: 'Invisible layers steal the meaning of a click.',
    session: 'A stolen session token becomes a stolen identity.',
    zeroday: 'A flaw is abused before defenders have a patch.',
  }

  if (kind === 'clickjack') {
    return (
      <Frame caption={captions.clickjack!}>
        <rect x={120} y={70} width={320} height={160} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
        <text x={280} y={130} textAnchor="middle" fill="var(--schematic-text)" fontSize="14" fontFamily="var(--font-body)">
          What you think you click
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
          Hidden control
        </text>
      </Frame>
    )
  }

  if (kind === 'zeroday') {
    return (
      <Frame caption={captions.zeroday!}>
        <rect x={80} y={80} width={200} height={140} rx="16" fill="var(--schematic-panel)" stroke="var(--schematic-muted)" strokeWidth="2" strokeDasharray="6 6" />
        <text x={180} y={155} textAnchor="middle" fill="var(--schematic-muted)" fontSize="13" fontFamily="var(--font-body)">
          Unknown flaw
        </text>
        <Node x={400} y={150} label="Exploit window" tone="rose" pulse />
        <PathLine d="M290 150 H375" tone="rose" dashed />
        <text x={280} y={260} textAnchor="middle" fill="var(--accent-amber)" fontSize="12" fontFamily="var(--font-body)">
          Zero days of patch time
        </text>
      </Frame>
    )
  }

  return (
    <Frame caption={captions[kind as VisualKind] ?? 'A software weakness is turned into an unintended action.'}>
      <Node x={110} y={150} label="Input" tone="amber" />
      <Node x={280} y={150} label={kind === 'sqli' ? 'Database' : kind === 'session' ? 'Session' : 'App'} tone="teal" pulse />
      <Node x={450} y={150} label="Impact" tone="rose" />
      <PathLine d="M135 150 H255" tone="amber" dashed />
      <PathLine d="M305 150 H425" tone="rose" dashed />
    </Frame>
  )
}

function OtherFamily({ kind }: { kind: VisualKind }) {
  if (kind === 'bruteforce' || kind === 'spray' || kind === 'stuffing') {
    const label =
      kind === 'spray' ? 'Many accounts × few passwords' : kind === 'stuffing' ? 'Reused breach pairs' : 'Many guesses × one account'
    return (
      <Frame caption={label}>
        <Node x={120} y={150} label="Attacker" tone="rose" pulse />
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
            ? 'A trusted vendor or update becomes the delivery path.'
            : 'A site the community already trusts is poisoned.'
        }
      >
        <Node x={100} y={150} label={kind === 'supply' ? 'Vendor' : 'Popular site'} tone="amber" pulse />
        <Node x={280} y={150} label="Trust path" tone="rose" />
        <Node x={460} y={150} label="Victims" tone="teal" />
        <PathLine d="M125 150 H255" tone="amber" dashed />
        <PathLine d="M305 150 H435" tone="rose" dashed />
      </Frame>
    )
  }

  if (kind === 'insider') {
    return (
      <Frame caption="Authorized access is misused — on purpose or by accident.">
        <rect x={80} y={60} width={400} height={180} rx="18" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
        <text x={280} y={100} textAnchor="middle" fill="var(--schematic-muted)" fontSize="13" fontFamily="var(--font-body)">
          Inside the perimeter
        </text>
        <Node x={200} y={170} label="Trusted user" tone="amber" />
        <Node x={360} y={170} label="Sensitive data" tone="rose" pulse />
        <PathLine d="M225 170 H335" tone="amber" dashed />
      </Frame>
    )
  }

  if (kind === 'breach') {
    return (
      <Frame caption="Sensitive data leaves its intended boundary — often via several techniques combined.">
        <Node x={120} y={100} label="Systems" tone="teal" />
        <Node x={120} y={200} label="People" tone="amber" />
        <Node x={300} y={150} label="Boundary" tone="muted" />
        <Node x={460} y={150} label="Exposure" tone="rose" pulse />
        <PathLine d="M145 110 C220 120 250 140 275 145" tone="teal" dashed />
        <PathLine d="M145 190 C220 180 250 160 275 155" tone="amber" dashed />
        <PathLine d="M325 150 H435" tone="rose" dashed />
      </Frame>
    )
  }

  // backdoor / espionage
  return (
    <Frame
      caption={
        kind === 'espionage'
          ? 'Quiet, patient theft of secrets for strategic gain.'
          : 'A hidden entrance bypasses normal authentication.'
      }
    >
      <rect x={160} y={70} width={240} height={160} rx="16" fill="var(--schematic-panel)" stroke="var(--accent-teal)" strokeWidth="2" />
      <text x={280} y={120} textAnchor="middle" fill="var(--schematic-text)" fontSize="14" fontFamily="var(--font-body)">
        Front door
      </text>
      <Node x={100} y={220} label="Hidden path" tone="rose" pulse />
      <Node x={460} y={150} label={kind === 'espionage' ? 'Secrets' : 'Control'} tone="amber" />
      <PathLine d="M125 210 C180 210 200 180 220 160" tone="rose" dashed />
      <PathLine d="M400 150 H435" tone="amber" dashed />
    </Frame>
  )
}

export function Schematic({ kind, title, focus = 'overview', variant = 'course' }: Props) {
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

  let body: React.ReactNode
  if (malware.includes(kind)) body = <MalwareFamily kind={kind} />
  else if (social.includes(kind)) body = <SocialFamily kind={kind} />
  else if (network.includes(kind)) body = <NetworkFamily kind={kind} />
  else if (vuln.includes(kind)) body = <VulnFamily kind={kind} />
  else body = <OtherFamily kind={kind} />

  return (
    <motion.div
      key={title + kind + focus + variant}
      className={`schematic-wrap schematic-${variant} schematic-focus-${focus}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {body}
    </motion.div>
  )
}
