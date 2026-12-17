---
cursor:
  subagentId: "bc-ae2aeaaa-af0a-5b91-b0fd-f0327c3f790c"
---

# GitHub mirror sync — Attack Patterns Visualized

## Repos

| Role | Location |
| --- | --- |
| Canonical (Origin monorepo) | `i-new-be-net/x-security-archive` → folder `cyberattacks-visualized/` |
| Confirmed branch (current) | `cursor/cyberattacks-visualized-0abc` |
| Origin PR | https://cursor.com/codebase/i-new-be-net/x-security-archive/pull/1 |
| GitHub mirror (standalone root) | https://github.com/TDCQ/cyberattacks-visualized |
| Target GitHub branch | `main` |
| Local Windows path (user) | `~/cursor/CommonAttack` |

**Strategy:** treat GitHub as a **standalone site repo**. Contents of Origin `cyberattacks-visualized/` are the GitHub **repo root** (not a nested folder). Prefer `git subtree` over copying the whole monorepo.

GitHub remote status when this note was written: **empty public repo** (no commits). First sync should create `main`.

## Auth blocker (Cloud Agent)

Push from this Cloud Agent failed:

- GitHub MCP write auth was **declined** (plugin credential expired / user declined reconnect).
- `gh` is not logged in (`gh auth login` required).
- HTTPS git push: no username/token (`could not read Username`).
- SSH: `Permission denied (publickey)`.

`cursor-github` can **read** as user `TDCQ` (admin on the empty repo) but cannot push.

### What the user must authorize (pick one)

1. **Preferred for agents:** In Cursor, approve the **GitHub MCP** reconnect for account `TDCQ` with write access to `TDCQ/cyberattacks-visualized`, then re-run the sync agent; **or**
2. **Local one-shot (Windows CommonAttack):** install/auth GitHub CLI, then run the commands below:

```powershell
gh auth login
# choose GitHub.com → HTTPS → login with browser; ensure access to TDCQ/cyberattacks-visualized
```

3. **PAT alternative:** create a classic PAT with `repo` scope for `TDCQ/cyberattacks-visualized`, then:

```powershell
$env:GIT_ASKPASS = "echo"
git -c credential.helper= push https://<TOKEN>@github.com/TDCQ/cyberattacks-visualized.git main
```

Do not paste PATs into chat; use local shell or Cursor App Secrets only.

## First push (empty GitHub → populate `main`)

From a machine that already has Origin + GitHub auth (Cloud Agent after MCP approve, or PC):

```bash
# 0) Origin checkout with the confirmed branch
cd /path/to/x-security-archive   # on PC: wherever CommonAttack clones Origin
git fetch origin cursor/cyberattacks-visualized-0abc
git checkout cursor/cyberattacks-visualized-0abc

# 1) Split folder history to a synthetic commit tip
SPLIT=$(git subtree split --prefix=cyberattacks-visualized cursor/cyberattacks-visualized-0abc)
echo "$SPLIT"
# Known tip from 2026-12-17 agent run: 998ef7baf7d878547c603af6cee2f0b7e8bbb37d

# 2) Build a throwaway standalone repo at GitHub root layout
rm -rf /tmp/cyberattacks-visualized-github
git init -b main /tmp/cyberattacks-visualized-github
cd /tmp/cyberattacks-visualized-github
git -C /path/to/x-security-archive archive "$SPLIT" | tar -x
git add -A
git -c user.name="TDCQ" -c user.email="i@new-be.net" commit -m "Sync Attack Patterns Visualized from Origin"

# Optional: README is already written for nested monorepo paths; drop the
# `cd cyberattacks-visualized` line when editing for standalone root.

# 3) Push to empty GitHub
git remote add origin https://github.com/TDCQ/cyberattacks-visualized.git
git push -u origin main
```

### Windows PowerShell (CommonAttack)

Assume Origin monorepo is cloned at `~/cursor/CommonAttack` **or** CommonAttack is only the Vite app. Use the matching block.

**If CommonAttack is / will be the GitHub clone (standalone):** after first push above, day-to-day:

```powershell
cd $HOME\cursor\CommonAttack
git remote -v
# expect origin → https://github.com/TDCQ/cyberattacks-visualized.git
git pull origin main
npm install
npm run dev
```

**If CommonAttack is still the Origin monorepo**, sync GitHub with:

```powershell
cd $HOME\cursor\CommonAttack
git fetch origin
$branch = "cursor/cyberattacks-visualized-0abc"   # update per confirmed release
git checkout $branch
$split = git subtree split --prefix=cyberattacks-visualized $branch
Remove-Item -Recurse -Force $env:TEMP\cyberattacks-visualized-github -ErrorAction SilentlyContinue
git init -b main "$env:TEMP\cyberattacks-visualized-github"
Set-Location "$env:TEMP\cyberattacks-visualized-github"
git -C $HOME\cursor\CommonAttack archive $split | tar -xf -
git add -A
git -c user.name="TDCQ" -c user.email="i@new-be.net" commit -m "Sync from Origin $branch"
git remote add origin https://github.com/TDCQ/cyberattacks-visualized.git
git push -u origin main
```

If GitHub `main` already exists and you are force-aligning to Origin:

```powershell
git push --force-with-lease origin main
```

Only force when intentionally replacing GitHub with a confirmed Origin release.

## Ongoing sync (after each confirmed / versioned release)

1. Land the confirmed version on Origin (`cyberattacks-visualized/` on the agreed branch or `main` after merge).
2. Re-run the **same subtree → archive → push `main`** flow (or `git subtree push` once a `github` remote is wired — see below).
3. Tag optionally on GitHub to match the Project version, e.g. `v0.1.0`.
4. Update this note’s “Confirmed branch (current)” row when the release branch name changes.

### Optional: persistent `github` remote + subtree push

After the first successful push, from the Origin monorepo:

```bash
git remote add github https://github.com/TDCQ/cyberattacks-visualized.git
# subsequent confirmed releases:
git subtree push --prefix=cyberattacks-visualized github main
```

Notes:

- `subtree push` rewrites/pushes only the prefix; first use can be slow.
- If histories diverge (manual GitHub edits), reconcile with a fresh archive commit + `--force-with-lease`, or merge GitHub changes back into Origin first.
- Do **not** push the entire x-security-archive tree to this GitHub repo.

## Reconcile if GitHub gains unrelated content

1. `git ls-remote https://github.com/TDCQ/cyberattacks-visualized.git`
2. If non-empty and unrelated: move that content to a branch `legacy-initial`, then push Origin split to `main`.
3. If it is an older mirror of this app: pull, diff against Origin `cyberattacks-visualized/`, then fast-forward or force-with-lease after confirmation.

## Verification

```bash
curl -s https://api.github.com/repos/TDCQ/cyberattacks-visualized | jq '.size, .default_branch, .pushed_at'
git ls-remote https://github.com/TDCQ/cyberattacks-visualized.git
# expect refs/heads/main after first sync
```

Local smoke:

```bash
npm install && npm test && npm run build
```

## Agent checklist (next run after write auth)

- [ ] GitHub MCP or `gh auth` works for push as `TDCQ`
- [ ] Confirm remote still empty or reconcile
- [ ] Subtree-split confirmed Origin branch prefix `cyberattacks-visualized`
- [ ] Push to `main` on https://github.com/TDCQ/cyberattacks-visualized.git
- [ ] Update this note with resulting commit SHA / tag
- [ ] No Origin PR required unless sync tooling is committed into the monorepo
