# Attack Patterns Visualized · 攻击模式可视化

Interactive course shell inspired by OS Visualized’s multi-pane layout: top nav, course sidebar, schematic center, step panel, and bottom stepper.

Content covers the cyberattack categories in [Huntress — The 36 Most Common Cyberattacks](https://www.huntress.com/blog/most-common-cyberattacks).

High-level mechanisms and impacts only — defensive framing. No exploit recipes, payloads, commands, or actionable attack procedures.

Each attack lesson also carries job-skill blocks: applied prerequisites (TCP/IP, DNS, TLS, OS process/memory, identity), analyst triage of sanitized logs, detect → contain → eradicate → recover, a defender lab, SOC / IR / AppSec role mapping, and interview prompts with expected depth. This course still does not replace network/OS coursework, SIEM lab time, authorized ranges, or internships.

## Run locally

```bash
# From this app root (Origin: cyberattacks-visualized/; GitHub: repo root)
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

```bash
npm test
npm run build
npm run preview
```

## Shell regions

| Region | Role |
| --- | --- |
| Top nav | Brand, mode tabs（教程/练习场/练习/参考）, search, language, theme |
| Left sidebar | Nested chapters, lesson progress, overall 进度 |
| Center | Lesson title, definition, animated schematic |
| Right panel | Step copy, 洞见 callout, 你将学到 checklist |
| Bottom bar | 课时 meta, numbered step pills, 上一步/下一步 |

## Course tree

| Chapter | Lessons |
| --- | --- |
| 01 基础 | What is a cyberattack? |
| 02 恶意软件 | Viruses → rootkits (10) |
| 03 社会工程 | Phishing → pretexting (5) |
| 04 网络攻击 | DoS → DNS spoofing (6) |
| 05 漏洞利用 | SQLi → zero-day (6) |
| 06 其他模式 | Brute force → supply chain (9) |
| 07 防御习惯 | Defense stack |

Keyboard: `←` `→` and `Space` to step; `Ctrl/Cmd+K` focuses search.
