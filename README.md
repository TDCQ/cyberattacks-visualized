# Attack Patterns Visualized

Interactive, educational walkthrough of the cyberattack categories covered in [Huntress — The 36 Most Common Cyberattacks](https://www.huntress.com/blog/most-common-cyberattacks).

High-level mechanisms and impacts only — defensive framing. No exploit recipes, payloads, commands, or actionable attack procedures.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

```bash
npm test
npm run build
npm run preview
```

## What’s covered

| Chapter | Patterns |
| --- | --- |
| Malware-based | Viruses, ransomware, trojans, spyware, adware, infostealers, bots/botnets, worms, keyloggers, rootkits |
| Phishing & social engineering | Phishing, spear phishing, whaling, baiting, pretexting |
| Network | DoS, DDoS, adversary-in-the-middle, IP spoofing, ARP spoofing, DNS spoofing |
| Vulnerability exploitation | SQL injection, XSS, CSRF, clickjacking, session hijacking, zero-day |
| Other patterns | Brute force, password spraying, credential stuffing, backdoors, cyber espionage, insider threats, data breaches, watering hole, supply chain |

Keyboard: `←` `→` and `Space` to step through a chapter.


## Source of truth & GitHub mirror

- **Origin (canonical development):** `i-new-be-net/x-security-archive` → `cyberattacks-visualized/` on branch `cursor/cyberattacks-visualized-0abc` (and later confirmed release branches).
- **GitHub (public/site mirror):** https://github.com/TDCQ/cyberattacks-visualized — this repository is the app **root** (not nested under a monorepo folder).
- After each confirmed/versioned release on Origin, sync into this repo's `main` (see Project sync note).
