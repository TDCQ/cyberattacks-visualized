export type VisualKind =
  | 'virus'
  | 'ransomware'
  | 'trojan'
  | 'spyware'
  | 'adware'
  | 'infostealer'
  | 'botnet'
  | 'worm'
  | 'keylogger'
  | 'rootkit'
  | 'phishing'
  | 'spear'
  | 'whaling'
  | 'baiting'
  | 'pretext'
  | 'dos'
  | 'ddos'
  | 'mitm'
  | 'ip-spoof'
  | 'arp'
  | 'dns'
  | 'sqli'
  | 'xss'
  | 'csrf'
  | 'clickjack'
  | 'session'
  | 'zeroday'
  | 'bruteforce'
  | 'spray'
  | 'stuffing'
  | 'backdoor'
  | 'espionage'
  | 'insider'
  | 'breach'
  | 'watering'
  | 'supply'

export type Attack = {
  id: string
  number: number
  title: string
  tagline: string
  mechanism: string
  impact: string
  defenderTip: string
  visual: VisualKind
}

export type Chapter = {
  id: string
  title: string
  subtitle: string
  metaphor: string
  accent: 'teal' | 'amber' | 'rose'
  attacks: Attack[]
}

export const intro = {
  brand: 'Attack Patterns',
  headline: 'See how common cyberattacks work — without the recipes.',
  support:
    'A step-through field guide to the mechanisms and impacts behind Huntress’s most common cyberattacks, framed for defenders and learners.',
  sourceLabel: 'Content informed by Huntress',
  sourceUrl: 'https://www.huntress.com/blog/most-common-cyberattacks',
}

export const pillars = [
  {
    id: 'malware',
    title: 'Malware-based',
    blurb: 'Unwanted programs that steal, lock, hide, or disrupt once they land on a device.',
  },
  {
    id: 'social',
    title: 'Phishing & social engineering',
    blurb: 'Attacks that trick people into trusting a fake story, link, or request.',
  },
  {
    id: 'network',
    title: 'Network attacks',
    blurb: 'Disrupt or hijack the paths between computers so services fail or traffic is watched.',
  },
  {
    id: 'vuln',
    title: 'Vulnerability exploitation',
    blurb: 'Misuse software weaknesses so apps or browsers do something they were never meant to.',
  },
  {
    id: 'other',
    title: 'Other patterns',
    blurb: 'Credential abuse, insiders, breaches, watering holes, and supply-chain trust failures.',
  },
]

export const chapters: Chapter[] = [
  {
    id: 'malware',
    title: 'Malware-based attacks',
    subtitle: 'Hostile software that runs where it was never invited.',
    metaphor: 'A gremlin inside the machine',
    accent: 'rose',
    attacks: [
      {
        id: 'viruses',
        number: 1,
        title: 'Viruses',
        tagline: 'Malicious code that hitchhikes on files you trust.',
        mechanism:
          'A virus attaches to a legitimate file or program. When that host is opened or run, the virus activates and tries to copy itself onward.',
        impact:
          'Corrupted files, stolen data, disrupted systems, and infection that spreads through shared documents and downloads.',
        defenderTip:
          'Treat unexpected attachments and “must-run” downloads as untrusted until scanned and verified from a known source.',
        visual: 'virus',
      },
      {
        id: 'ransomware',
        number: 2,
        title: 'Ransomware',
        tagline: 'Locks your data and demands payment to unlock it.',
        mechanism:
          'After landing on a system, ransomware encrypts files (and may lock devices), then presents a payment demand — often with threats to leak data.',
        impact:
          'Business downtime, data loss, extortion pressure, and costly recovery even when backups exist.',
        defenderTip:
          'Prioritize offline/immutable backups and practice restores; paying does not guarantee recovery or silence.',
        visual: 'ransomware',
      },
      {
        id: 'trojans',
        number: 3,
        title: 'Trojans',
        tagline: 'Looks useful — hides harmful intent.',
        mechanism:
          'Disguised as legitimate software, a trojan persuades someone to install it. Unlike viruses, it typically does not self-replicate.',
        impact:
          'Stolen data, remote control, backdoors for more malware, and long-lived footholds on endpoints.',
        defenderTip:
          'Prefer signed software from official channels; “free crack” and fake updater installers are classic bait.',
        visual: 'trojan',
      },
      {
        id: 'spyware',
        number: 4,
        title: 'Spyware',
        tagline: 'Quiet surveillance of what you do on a device.',
        mechanism:
          'Spyware monitors activity — browsing, messages, keystrokes, sometimes sensors — and ships observations to an attacker.',
        impact:
          'Credential theft, privacy loss, identity fraud, and reconnaissance for follow-on attacks.',
        defenderTip:
          'Watch for unexpected permission grants and unexplained performance or battery drain on endpoints.',
        visual: 'spyware',
      },
      {
        id: 'adware',
        number: 5,
        title: 'Adware',
        tagline: 'Unwanted ads — and sometimes a gateway to worse.',
        mechanism:
          'Often bundled with free downloads or shady extensions, adware injects ads, toolbars, or redirects into the browsing experience.',
        impact:
          'Slower devices, disruptive UX, tracking, and elevated risk of landing on malicious pages.',
        defenderTip:
          'Audit browser extensions and installer “optional offers”; remove unknown toolbars promptly.',
        visual: 'adware',
      },
      {
        id: 'infostealers',
        number: 6,
        title: 'Infostealers',
        tagline: 'Digital pickpockets for credentials and valuables.',
        mechanism:
          'Once installed, an infostealer quietly harvests logins, cookies, wallets, files, and browser-stored secrets in the background.',
        impact:
          'Account takeovers, financial fraud, and rapid reuse of stolen sessions across many services.',
        defenderTip:
          'Prefer hardware-backed MFA and password managers; monitor for mass credential-stuffing after breach dumps.',
        visual: 'infostealer',
      },
      {
        id: 'bots',
        number: 7,
        title: 'Bots & botnets',
        tagline: 'Hijacked devices that follow remote orders at scale.',
        mechanism:
          'Malware turns many machines into remotely controlled bots. Together they form a botnet used for spam, flooding, or credential guessing.',
        impact:
          'Amplified attacks against others, plus compromised devices that burn CPU, bandwidth, and trust.',
        defenderTip:
          'Keep internet-facing devices patched and isolate IoT; sudden outbound spikes can signal bot activity.',
        visual: 'botnet',
      },
      {
        id: 'worms',
        number: 8,
        title: 'Worms',
        tagline: 'Self-spreading contagions that need little user help.',
        mechanism:
          'Worms are standalone programs that crawl networks by exploiting weak spots, copying themselves without waiting for someone to open a file.',
        impact:
          'Rapid lateral spread, congestion, outages, and follow-on actions that steal or destroy data along the way.',
        defenderTip:
          'Segment networks and patch exposed services quickly — worms reward flat, unpatched environments.',
        visual: 'worm',
      },
      {
        id: 'keyloggers',
        number: 9,
        title: 'Keyloggers',
        tagline: 'Records every keystroke, including secrets.',
        mechanism:
          'Software (or rare hardware) captures typed input — passwords, messages, card numbers — and relays it to an attacker.',
        impact:
          'Direct credential theft and identity fraud with little visible disruption on the victim machine.',
        defenderTip:
          'Use on-screen or hardware MFA where possible; investigate unexplained input lag or unknown USB devices.',
        visual: 'keylogger',
      },
      {
        id: 'rootkits',
        number: 10,
        title: 'Rootkits',
        tagline: 'Camouflage that hides other malware from view.',
        mechanism:
          'Rootkits alter system visibility so malicious files, processes, and connections appear normal or invisible to tools and admins.',
        impact:
          'Persistent, hard-to-detect control that lets attackers steal data and disable defenses over long periods.',
        defenderTip:
          'Rely on layered detection (EDR + integrity monitoring); unexplained missing processes or disabled agents are red flags.',
        visual: 'rootkit',
      },
    ],
  },
  {
    id: 'social',
    title: 'Phishing & social engineering',
    subtitle: 'Attacks aimed at trust, urgency, and human judgment.',
    metaphor: 'A con artist online',
    accent: 'amber',
    attacks: [
      {
        id: 'phishing',
        number: 11,
        title: 'Phishing',
        tagline: 'Impersonation at scale to harvest secrets or clicks.',
        mechanism:
          'Attackers pose as trusted brands or people via email, messages, or lookalike sites, pushing urgency so victims reveal credentials or open traps.',
        impact:
          'Stolen accounts, malware installs, wire fraud, and a foothold for deeper intrusion.',
        defenderTip:
          'Verify unexpected requests out-of-band; hover and inspect domains; report suspicious mail instead of forwarding it raw.',
        visual: 'phishing',
      },
      {
        id: 'spear-phishing',
        number: 12,
        title: 'Spear phishing',
        tagline: 'Personalized lures built from public research.',
        mechanism:
          'Instead of a wide net, the attacker crafts a message aimed at one person or team, weaving in real names, roles, and context.',
        impact:
          'Higher success rates, targeted malware delivery, and credential theft against high-value individuals.',
        defenderTip:
          'Train teams that personalization ≠ authenticity; sensitive actions still need a second channel.',
        visual: 'spear',
      },
      {
        id: 'whaling',
        number: 13,
        title: 'Whaling',
        tagline: 'Executive-focused social engineering for big payoffs.',
        mechanism:
          'Highly tailored messages target CEOs, CFOs, and other leaders with urgent financial, legal, or “from the top” scenarios.',
        impact:
          'Fraudulent transfers, confidential leaks, and privileged access abuse with outsized organizational harm.',
        defenderTip:
          'Enforce dual-control for money movement and privileged changes — no single urgent email should unlock them.',
        visual: 'whaling',
      },
      {
        id: 'baiting',
        number: 14,
        title: 'Baiting',
        tagline: 'A tempting reward that carries a hidden cost.',
        mechanism:
          'Curiosity or greed is the hook: “free” media, infected USB left in public, or exclusive downloads that deliver malware or phishing.',
        impact:
          'Endpoint compromise and credential theft after someone takes the bait.',
        defenderTip:
          'Never plug found media into work devices; block autorun and restrict removable storage where policy allows.',
        visual: 'baiting',
      },
      {
        id: 'pretexting',
        number: 15,
        title: 'Pretexting',
        tagline: 'A fabricated story that earns misplaced trust.',
        mechanism:
          'The attacker invents a believable scenario — IT support, bank alert, law enforcement — and pressures the victim to act or share data.',
        impact:
          'Socially engineered access, password resets, and disclosure of confidential information.',
        defenderTip:
          'Establish verification scripts for support calls; staff should never share passwords with “IT” who cold-contact them.',
        visual: 'pretext',
      },
    ],
  },
  {
    id: 'network',
    title: 'Network attacks',
    subtitle: 'When the pipes between systems are the target.',
    metaphor: 'A digital traffic jam — or a wiretap',
    accent: 'teal',
    attacks: [
      {
        id: 'dos',
        number: 16,
        title: 'Denial-of-service (DoS)',
        tagline: 'Overwhelm a service until legitimate users cannot get in.',
        mechanism:
          'A flood of requests or crafted traffic saturates a target’s capacity so it slows or crashes for everyone.',
        impact:
          'Downtime, lost revenue, reputational damage, and distraction during other incidents.',
        defenderTip:
          'Plan capacity, rate limits, and failovers; know your provider’s abuse and mitigation paths before you need them.',
        visual: 'dos',
      },
      {
        id: 'ddos',
        number: 17,
        title: 'Distributed denial-of-service (DDoS)',
        tagline: 'Many compromised sources, one overwhelmed target.',
        mechanism:
          'A botnet (or rented flood) hits the target from many places at once, making simple IP blocks less effective.',
        impact:
          'Harder-to-stop outages used for extortion, activism, or cover for other attacks.',
        defenderTip:
          'Use CDN/DDoS protection upstream; monitor for sudden geographic traffic anomalies.',
        visual: 'ddos',
      },
      {
        id: 'aitm',
        number: 18,
        title: 'Adversary-in-the-middle',
        tagline: 'Someone sits between you and the real service.',
        mechanism:
          'By controlling a path (e.g., rogue Wi‑Fi), the attacker can observe or alter traffic as it passes both ways.',
        impact:
          'Stolen credentials and session data, tampered transactions, and silent eavesdropping.',
        defenderTip:
          'Prefer trusted networks and VPN on public Wi‑Fi; watch for certificate warnings and unexpected login prompts.',
        visual: 'mitm',
      },
      {
        id: 'ip-spoofing',
        number: 19,
        title: 'IP spoofing',
        tagline: 'Forging a packet’s “return address.”',
        mechanism:
          'Attackers falsify source IP information to hide origin, bypass weak filters, or make abuse look trusted.',
        impact:
          'Harder attribution, abuse of trust relationships, and amplified network attacks.',
        defenderTip:
          'Enforce ingress/egress filtering; never rely on source IP alone for authentication.',
        visual: 'ip-spoof',
      },
      {
        id: 'arp-spoofing',
        number: 20,
        title: 'ARP spoofing',
        tagline: 'Lying about who owns an IP on the local network.',
        mechanism:
          'Forged ARP messages map a victim’s IP to the attacker’s MAC, so local traffic is steered through the attacker.',
        impact:
          'Local interception, modification, or blocking of traffic — often enabling middle-person attacks.',
        defenderTip:
          'Use network segmentation, dynamic ARP inspection where available, and avoid sensitive work on untrusted LANs.',
        visual: 'arp',
      },
      {
        id: 'dns-spoofing',
        number: 21,
        title: 'DNS spoofing',
        tagline: 'Poisoning the phone book of the internet.',
        mechanism:
          'False DNS answers (or poisoned caches) make a trusted name resolve to an attacker-controlled address.',
        impact:
          'Victims land on lookalike sites that steal credentials or deliver malware.',
        defenderTip:
          'Use DNSSEC-aware resolvers where possible; teach users to verify HTTPS identity, not just the name in the bar.',
        visual: 'dns',
      },
    ],
  },
  {
    id: 'vuln',
    title: 'Vulnerability exploitation',
    subtitle: 'Software weak spots turned into unauthorized actions.',
    metaphor: 'An unlocked back door',
    accent: 'teal',
    attacks: [
      {
        id: 'sql-injection',
        number: 22,
        title: 'SQL injection',
        tagline: 'Tricking a database through unsanitized input.',
        mechanism:
          'When apps blend user input into database queries unsafely, attackers can change what the database is asked to do.',
        impact:
          'Data theft, data alteration, authentication bypass, and sometimes broader server compromise.',
        defenderTip:
          'Use parameterized queries and least-privilege DB accounts; treat all input as hostile.',
        visual: 'sqli',
      },
      {
        id: 'xss',
        number: 23,
        title: 'Cross-site scripting (XSS)',
        tagline: 'Injected script that runs in another user’s browser.',
        mechanism:
          'Untrusted content is reflected as if it belonged to the site, so a victim’s browser executes attacker-controlled script in that site’s context.',
        impact:
          'Stolen sessions/cookies, defacement, and redirects to malicious destinations.',
        defenderTip:
          'Encode output, sanitize rich content, and use Content Security Policy as a safety net.',
        visual: 'xss',
      },
      {
        id: 'csrf',
        number: 24,
        title: 'Cross-site request forgery (CSRF)',
        tagline: 'Hijacking a logged-in browser’s trust.',
        mechanism:
          'A victim’s browser is nudged to send a state-changing request to a site where they are already authenticated, without intending to.',
        impact:
          'Unwanted actions — password changes, transfers, settings edits — under the victim’s identity.',
        defenderTip:
          'Use anti-CSRF tokens and SameSite cookies; require re-auth for sensitive changes.',
        visual: 'csrf',
      },
      {
        id: 'clickjacking',
        number: 25,
        title: 'Clickjacking',
        tagline: 'Invisible UI layers that steal your click.',
        mechanism:
          'Transparent overlays or framed pages sit over real controls so a click does something other than what the user sees.',
        impact:
          'Unintended likes, follows, purchases, or destructive actions performed unknowingly.',
        defenderTip:
          'Set framing protections (e.g., frame-ancestors) and avoid rendering sensitive UI in unexpected embeds.',
        visual: 'clickjack',
      },
      {
        id: 'session-hijacking',
        number: 26,
        title: 'Session hijacking',
        tagline: 'Stealing the token that says “I’m already logged in.”',
        mechanism:
          'Session cookies or tokens are obtained via XSS, network interception, or malware, then replayed to impersonate the user.',
        impact:
          'Account takeover without needing the password itself.',
        defenderTip:
          'Rotate sessions on privilege change, bind tokens tightly, and prefer short-lived tokens with secure cookie flags.',
        visual: 'session',
      },
      {
        id: 'zero-day',
        number: 27,
        title: 'Zero-day exploit',
        tagline: 'Abuse of a flaw before a fix exists.',
        mechanism:
          'Attackers use a vulnerability that vendors and defenders do not yet know about — “zero days” of patch time available.',
        impact:
          'High-impact compromises that bypass signature-based defenses until patches and detections catch up.',
        defenderTip:
          'Defense in depth: least privilege, isolation, behavior detection, and fast patch pipelines once a CVE lands.',
        visual: 'zeroday',
      },
    ],
  },
  {
    id: 'other',
    title: 'Other common patterns',
    subtitle: 'Credential abuse, persistence, insiders, and trust chains.',
    metaphor: 'Threats that cut across neat categories',
    accent: 'amber',
    attacks: [
      {
        id: 'brute-force',
        number: 28,
        title: 'Brute force',
        tagline: 'Guess until something works.',
        mechanism:
          'Automated trial-and-error tries many password or key combinations against a single target until one succeeds.',
        impact:
          'Account takeover on weak or reused secrets; noisy logs that can also hide other activity.',
        defenderTip:
          'Rate-limit and lock out sensibly; require MFA; ban common passwords.',
        visual: 'bruteforce',
      },
      {
        id: 'password-spraying',
        number: 29,
        title: 'Password spraying',
        tagline: 'Few common passwords, many accounts.',
        mechanism:
          'Instead of hammering one mailbox, attackers try a small set of popular passwords across a large user population to dodge lockouts.',
        impact:
          'Quiet compromise of accounts that share weak passwords.',
        defenderTip:
          'Monitor low-and-slow failures across many users; enforce MFA org-wide.',
        visual: 'spray',
      },
      {
        id: 'credential-stuffing',
        number: 30,
        title: 'Credential stuffing',
        tagline: 'Replaying breach dumps against other sites.',
        mechanism:
          'Stolen username/password pairs from one breach are tested elsewhere, exploiting password reuse.',
        impact:
          'Mass account takeovers with little attacker effort when users recycle credentials.',
        defenderTip:
          'Unique passwords + MFA; detect impossible travel and stuffing traffic patterns.',
        visual: 'stuffing',
      },
      {
        id: 'backdoor',
        number: 31,
        title: 'Backdoor attack',
        tagline: 'A hidden entrance that skips the front door.',
        mechanism:
          'Attackers create or plant a covert access path — via malware or misconfiguration — that bypasses normal authentication.',
        impact:
          'Persistent remote access for theft, further implants, and long dwell time.',
        defenderTip:
          'Hunt for unexpected listeners, unusual admin tools, and configuration drift on critical systems.',
        visual: 'backdoor',
      },
      {
        id: 'cyber-espionage',
        number: 32,
        title: 'Cyber espionage',
        tagline: 'Quiet theft of secrets for strategic advantage.',
        mechanism:
          'Often patient campaigns combining phishing, malware, and unknown flaws to reach intellectual property or classified data.',
        impact:
          'Loss of competitive, political, or military advantage with little immediate disruption.',
        defenderTip:
          'Protect crown-jewel data with least privilege, monitoring, and strong identity controls for high-value roles.',
        visual: 'espionage',
      },
      {
        id: 'insider-threats',
        number: 33,
        title: 'Insider threats',
        tagline: 'Risk from people who already have access.',
        mechanism:
          'Employees, contractors, or partners misuse access — maliciously or accidentally — or are coached by outsiders.',
        impact:
          'Data theft, sabotage, or accidental exposure that perimeter tools alone cannot stop.',
        defenderTip:
          'Apply least privilege, just-in-time access, and egress monitoring; train for accidental mishandling too.',
        visual: 'insider',
      },
      {
        id: 'data-breach',
        number: 34,
        title: 'Data breach',
        tagline: 'Unauthorized access or disclosure of sensitive data.',
        mechanism:
          'A breach is an outcome: malware, phishing, injection, weak access, and more can combine until protected data leaves its boundary.',
        impact:
          'Identity theft risk, regulatory fallout, reputational harm, and secondary attacks on victims.',
        defenderTip:
          'Inventory sensitive data, encrypt at rest/in transit, and rehearse incident response + notification paths.',
        visual: 'breach',
      },
      {
        id: 'watering-hole',
        number: 35,
        title: 'Watering hole',
        tagline: 'Compromise the places your targets already trust.',
        mechanism:
          'Attackers infect a site frequented by a target group so visitors pick up malware or redirects without a direct phishing email.',
        impact:
          'Efficient compromise of multiple victims who share a community or industry site.',
        defenderTip:
          'Keep browsers patched; use isolation for high-risk browsing; monitor unusual third-party script behavior.',
        visual: 'watering',
      },
      {
        id: 'supply-chain',
        number: 36,
        title: 'Supply chain attack',
        tagline: 'Breach the vendor to reach the customer.',
        mechanism:
          'Instead of attacking you directly, adversaries compromise software, updates, libraries, or hardware you trust and install.',
        impact:
          'Wide blast radius through trusted channels that are hard for any one customer to fully vet.',
        defenderTip:
          'Vendor risk reviews, signed updates, SBOM awareness, and rapid response when upstream advisories drop.',
        visual: 'supply',
      },
    ],
  },
]

export const defenseTips = [
  {
    title: 'People',
    body: 'Regular awareness training on phishing and social engineering reduces the most common entry points.',
  },
  {
    title: 'Identity',
    body: 'Unique passwords, a password manager, and multi-factor authentication raise the cost of credential attacks.',
  },
  {
    title: 'Patching',
    body: 'Keeping OS, apps, and firmware current closes many vulnerability-driven doors.',
  },
  {
    title: 'Visibility',
    body: 'Firewalls, EDR, and intrusion detection help spot unusual behavior after prevention fails.',
  },
  {
    title: 'Resilience',
    body: 'Tested backups and a recovery plan blunt ransomware and destructive incidents.',
  },
]

export function getChapter(id: string) {
  return chapters.find((c) => c.id === id)
}

export function allAttackCount() {
  return chapters.reduce((n, c) => n + c.attacks.length, 0)
}
