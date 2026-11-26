// Builds the GH-600 infographics. Styles are copied from a GH-300 infographic so both exams look the same.
// Usage: node scripts/build-gh600-infographics.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const base = readFileSync("infographics/13-customize-and-extend-copilot.infographic.html", "utf8");
const head = base
  .slice(0, base.indexOf("<body"))
  .replaceAll('href="assets/', 'href="../assets/');

// ---------- block helpers ----------
const md = (s) => s.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
const section = (icon, title, ...blocks) => `<section><h2><span>${icon}</span>${title}</h2>${blocks.join("\n")}</section>`;
const table = (cols, rows) => `<div class="tw"><table><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${md(c)}</td>`).join("")}</tr>`).join("")}</table></div>`;
const cards = (items) => `<div class="grid c4" style="margin-top:14px">${items.map(([ic, h, p], i) => `<div class="card ${["", "blue", "amber", "green"][i % 4]}"><div class="ic">${ic}</div><h4>${md(h)}</h4><p>${md(p)}</p></div>`).join("")}</div>`;
const flow = (steps) => `<div class="flow" style="margin-top:14px">${steps.map(([b, s], i) => `<div class="step"><span class="num">${i + 1}</span><b>${md(b)}</b><small>${md(s)}</small></div>`).join('<div class="arr">&rarr;</div>')}</div>`;
const versus = (a, b) => `<div class="vs" style="margin-top:14px">${[a, b].map(([h, li], i) => `<div class="col ${i ? "b" : "a"}"><h4>${h}</h4><ul>${li.map((x) => `<li>${md(x)}</li>`).join("")}</ul></div>`).join('<div class="vsb">VS</div>')}</div>`;
const code = (text, caption) => `<div class="visual"><figure><pre class="code">${text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre><figcaption>${caption}</figcaption></figure></div>`;
const callout = (kind, text) => `<div class="callout ${kind}"><span>${{ note: "💡", important: "&#10071;", caution: "⚠️" }[kind]}</span><div>${md(text)}</div></div>`;

const PAGES = [
  {
    file: "03-agent-tools-and-least-privilege", n: 3, short: "Agent Tools", icon: "🧰", colors: ["#064e3b", "#1d4ed8"],
    title: "Agent Tools &amp; Least Privilege",
    intro: "Pick the tools a task needs, grant only those, and enforce limits with settings rather than prompt wording.",
    stats: [["20–25%", "Domain 2 weight"], ["7", "tool aliases"], ["1", "required profile key"]],
    sources: "GitHub Docs: custom agents configuration; Copilot CLI allowing and denying tools",
    body: [
      section("🎯", "Choose tools from the task", flow([["List actions", "what must the agent read, change, run?"], ["Map to tools", "built-in aliases and MCP tools"], ["Grant the minimum", "read-only first"], ["Verify", "check session logs for what was really used"]]),
        callout("important", "Instructions **guide** behavior. Tool lists, deny rules, hooks and GitHub permissions **enforce** it.")),
      section("📄", "Custom agent profile (`.github/agents/*.agent.md`)".replace(/`([^`]+)`/g, "<code>$1</code>"),
        table(["Property", "What it does"], [["`description`", "**Required.** Purpose and capabilities"], ["`name`, `model`, `target`", "Optional. `target` is `vscode` or `github-copilot`; unset means both"], ["`tools`", "Unset or `[\"*\"]` = all. `[]` = none. List = only those"], ["`mcp-servers`", "Extra MCP servers for this agent. Not used by IDE custom agents"], ["`disable-model-invocation`", "`true` = never auto-selected; a person must pick it"], ["`user-invocable`", "`false` = people cannot select it; programmatic only"], ["`infer`", "**Retired.** Use the two properties above"]]),
        code(`---
description: Reviews code for security issues
tools: ["read", "search", "tickets/get_ticket"]
---
Report findings with file and line. Do not propose unrelated changes.`, "A read-only reviewer with exactly one MCP tool."),
        callout("note", "The Markdown body is the prompt (max 30,000 characters). Unknown tool names are **ignored**.")),
      section("🔤", "Tool aliases", table(["Alias", "Purpose"], [["`read`", "Read file contents"], ["`search`", "Search files and text"], ["`edit`", "Change files"], ["`execute` (`shell`, `Bash`)", "Run shell commands"], ["`agent`", "Invoke another custom agent"], ["`web`, `todo`", "Not applicable in cloud agent today"], ["`server/tool`, `server/*`", "One MCP tool, or all tools of a server"]])),
      section("⌨️", "Copilot CLI permissions",
        table(["Option", "Effect"], [["`--available-tools`", "Model only knows about these tools"], ["`--excluded-tools`", "Hides these tools. Ignored if `--available-tools` is also set"], ["`--allow-tool`", "Use without prompting"], ["`--deny-tool`", "Cannot be used at all"]]),
        code(`copilot -p "Prepare the release notes" \\
  --allow-tool='shell(git:*)' --allow-tool=write \\
  --deny-tool='shell(git push)'`, "All git commands and file writes allowed, push denied."),
        callout("caution", "**Deny always wins**, even over `--allow-all` and saved approvals.")),
    ],
    checks: ["Select tools from the actions a task needs", "Read and write a custom agent `tools` list", "Reference one MCP tool or a whole server", "Control manual and automatic agent selection", "Combine CLI allow and deny rules"],
  },
  {
    file: "04-mcp-servers-registries-and-allow-lists", n: 4, short: "MCP", icon: "🔌", colors: ["#4c1d95", "#1d4ed8"],
    title: "MCP Servers, Registries &amp; Allow Lists",
    intro: "Add tools through Model Context Protocol, then govern which servers may run.",
    stats: [["2", "default cloud servers"], ["3", "default GitHub toolsets"], ["GA", "managed-settings allow list"]],
    sources: "GitHub Docs: MCP for cloud agent, GitHub MCP server, MCP management and allow lists; Microsoft Learn module on tooling and MCP",
    body: [
      section("☁️", "MCP for Copilot cloud agent", flow([["Repo settings", "Copilot, then MCP servers"], ["JSON", "`mcpServers` object"], ["Secrets", "Agents secrets prefixed `COPILOT_MCP_`"], ["Save", "syntax is validated"]]),
        code(`{
  "mcpServers": {
    "tickets": {
      "type": "http",
      "url": "https://mcp.example.com/mcp",
      "headers": { "Authorization": "Bearer $COPILOT_MCP_TICKETS_KEY" },
      "tools": ["get_ticket"]
    }
  }
}`, "Required keys include `type` (local, stdio, http, sse) and `tools`.".replace(/`([^`]+)`/g, "<code>$1</code>")),
        cards([["🧩", "Built in", "**GitHub** (read-only tools by default, token scoped to the source repo) and **Playwright** (localhost only)"], ["🛠️", "Tools only", "No MCP resources or prompts"], ["🔑", "No OAuth remotes", "OAuth remote servers are not supported in repo or agent-profile config"], ["⚠️", "No approval prompt", "Configured tools are used autonomously, so list read-only tools"]]),
        callout("note", "The same repository config is shared with **Copilot code review**, which only uses tools marked `readOnlyHint: true`.")),
      section("🐙", "GitHub MCP server", table(["Topic", "Fact"], [["Remote URL", "`https://api.githubcopilot.com/mcp/`"], ["VS Code config", "`mcp.json` uses `servers` (cloud agent uses `mcpServers`)"], ["Sign-in", "OAuth by default for the remote server in IDEs; PAT optional"], ["Default toolsets", "`repos`, `issues`, `pull_requests`"], ["Keywords", "`all`, `default` (can add more: `default,stargazers`)"], ["Remote config", "URL path for one toolset, HTTP headers for several"], ["Local config", "Flags or environment variables (variables take precedence)"]])),
      section("🛡️", "Govern: two ways to restrict",
        versus(["Managed settings (recommended, GA)", ["`allowedMcpServers` / `deniedMcpServers` in `managed-settings.json`", "Matches name, URL or `stdio` command", "Denied wins over allowed", "Users cannot override"]], ["Custom registry (public preview)", ["Set MCP Registry URL, then **Registry only** or **Allow all**", "Matches name or ID only, can be bypassed", "Local servers must be listed with exact ID", "Not prioritized for development"]]),
        callout("caution", "Managed allow and deny lists do **not** cover servers declared in **repository custom agent profiles**. Block their domains with the agent firewall.")),
      section("📚", "Registry requirements (still examinable)",
        code(`GET /v0.1/servers
GET /v0.1/servers/{serverName}/versions/latest
GET /v0.1/servers/{serverName}/versions/{version}`, "MCP registry v0.1 endpoints over HTTPS, plus CORS headers."),
        cards([["🗂️", "Registry", "Catalog for **discovery**"], ["🚦", "Allow list", "Decides what may **run**"], ["☁️", "Azure API Center", "Enable anonymous access; enter the **base URL** only"], ["🏢", "Master switch", "**MCP servers in Copilot** policy must be enabled for any server to run"]])),
    ],
    checks: ["Write a cloud agent MCP configuration", "Pass secrets with the right prefix", "Configure the remote GitHub MCP server and its toolsets", "Compare managed settings with registry enforcement", "Name the registry requirements"],
  },
  {
    file: "05-agent-execution-environments-and-ci", n: 5, short: "Environments &amp; CI", icon: "🏗️", colors: ["#7c2d12", "#7c3aed"],
    title: "Execution Environments &amp; CI",
    intro: "Where the agent runs decides what it can see, reach and change.",
    stats: [["1", "branch it can push to"], ["59", "max setup minutes"], ["2", "supported runner OSes"]],
    sources: "GitHub Docs: agent environment, firewall, risks and mitigations, Copilot CLI in Actions; GitHub changelog (Agentic Workflows GA, 2026-10-28); Microsoft Learn",
    body: [
      section("🧭", "Execution context", cards([["📦", "Repository", "First boundary. Do not assume access to other repos"], ["🌿", "Branch", "Pick the base branch; agent works on its own branch"], ["⚙️", "Workflow", "Trigger, runner and steps"], ["🔐", "Permissions", "Explicit and minimal `GITHUB_TOKEN` scopes"]])),
      section("🤖", "Cloud agent autonomy and limits", table(["It can", "It cannot (by default)"], [["Be triggered by users with **write** access", "See comments from users without write access"], ["Push to one `copilot/` branch, or the PR branch when mentioned on it", "Push elsewhere or run `git push` directly"], ["Open draft pull requests", "Mark ready, approve or merge them"], ["Run workflows after **Approve and run workflows**", "Let the requester's approval count"]])),
      section("🧱", "<code>copilot-setup-steps.yml</code>",
        code(`# .github/workflows/copilot-setup-steps.yml  (must be on the default branch)
jobs:
  copilot-setup-steps:        # exact job name required
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v6
      - run: npm ci`, "Deterministic dependency setup before the agent starts."),
        cards([["✅", "Honored keys", "`steps`, `permissions`, `runs-on`, `services`, `snapshot`, `timeout-minutes` (max 59)"], ["⏭️", "Step fails", "Later setup steps are skipped; the agent **still starts**"], ["🖥️", "Runners", "Ubuntu x64 or Windows 64-bit. No macOS"], ["🏠", "Self-hosted", "Use ephemeral runners (for example ARC) and your own network controls"]]),
        callout("caution", "The integrated firewall is **not compatible with Windows**.")),
      section("🔥", "Agent firewall", table(["Topic", "Fact"], [["Covers", "Processes the agent starts through its Bash tool"], ["Does not cover", "Repo-configured MCP servers, setup-step processes"], ["Blocked request", "Warning on the pull request with address and command"], ["Fix", "Allow just the needed host; do not disable the firewall"], ["Domain rule", "Includes subdomains, not parents or siblings"], ["Org control", "Enable firewall (or let repos decide); allow or block repo custom rules"]])),
      section("🔁", "Run an agent in CI",
        code(`on:
  workflow_dispatch:
  schedule:
    - cron: '30 17 * * *'
permissions:
  contents: read
# ...
      - run: npm install -g @github/copilot
      - env:
          COPILOT_GITHUB_TOKEN: \${{ secrets.PERSONAL_ACCESS_TOKEN }}
        run: copilot -p "Summarize today's commits" --allow-tool='shell(git:*)' --no-ask-user`, "PAT example (needs the Copilot Requests permission). For organization repos the docs recommend GITHUB_TOKEN."),
        versus(["Copilot CLI in your workflow", ["You write the YAML and flags", "`-p` = non-interactive", "You design checks and publishing"]], ["GitHub Agentic Workflows (GA)", ["Markdown compiled to Actions YAML", "Read-only by default, sandbox + firewall", "**Safe outputs** and threat detection before writes", "Copilot or another coding agent"]])),
    ],
    checks: ["Describe repository, branch, workflow and permission scope", "Explain what cloud agent may and may not do", "Customize the agent environment", "Fix a firewall block safely", "Invoke an agent from CI"],
  },
  {
    file: "06-safe-execution-errors-and-traceability", n: 6, short: "Safe Execution", icon: "🛟", colors: ["#831843", "#1d4ed8"],
    title: "Safe Execution, Errors &amp; Traceability",
    intro: "Plan for failure: stop cleanly, retry safely, undo, escalate, and keep evidence.",
    stats: [["5", "safety patterns"], ["fail-closed", "command hook crash"], ["fail-open", "hook timeout"]],
    sources: "Microsoft Learn: agent execution limits and protections; GitHub Docs: hooks reference, risks and mitigations, agent sessions",
    body: [
      section("🧯", "Five patterns", table(["Pattern", "Do", "Avoid"], [["Error handling", "Fail fast, log clearly, publish only on success", "`continue-on-error: true`, `|| true`"], ["Retries", "Bounded, delayed, idempotent operations", "Endless loops, retrying policy denials"], ["Rollback", "Unmerged: close the PR. Merged: revert via PR", "Force-pushing history away"], ["Escalation", "Stop, record attempts, assign a person", "Guessing, or widening permissions"], ["Traceability", "Branches, PRs, clear commits, logs", "Out-of-band changes"]]),
        callout("important", "A retry is only safe if repeating it does not repeat side effects, such as creating a second issue.")),
      section("🪝", "Hooks (<code>.github/hooks/*.json</code>)",
        table(["Hook", "Use"], [["`preToolUse`", "Allow, deny or modify **before** a tool runs"], ["`postToolUse` / `postToolUseFailure`", "React to results; add context or recovery guidance"], ["`sessionStart` / `sessionEnd`", "Set up and record sessions"], ["`errorOccurred`", "Record errors"]]),
        cards([["💥", "Command hook crashes", "`preToolUse` **denies** the call (fail-closed)"], ["⏱️", "Hook times out", "**Fail-open**: normal permission flow continues"], ["🌐", "HTTP hook errors", "**Fail-open** on network error, timeout or non-2xx"], ["☁️", "In cloud agent", "`ask` is treated as `deny`; use `preToolUse` for decisions"]])),
      section("🚧", "Human gates in the delivery path", flow([["Agent branch", "isolated work"], ["Checks", "CI, CodeQL, secret scanning"], ["PR review", "human approval"], ["Environment", "required reviewers before deploy"]]),
        callout("note", "Most events created with `GITHUB_TOKEN` do not start new workflow runs. GitHub App tokens and PATs can, so guard against loops.")),
      section("🔎", "Evidence for every action", cards([["✍️", "Attribution", "Commits authored by Copilot, requester as co-author, signed (Verified)"], ["🔗", "Session link", "Commit message links to the session log"], ["📋", "Audit", "Session logs and audit log events for administrators"], ["🧪", "Built-in scans", "CodeQL, advisory database, secret scanning; no GHAS license needed"]]),
        callout("note", "You can steer a running session: the follow-up applies after the current tool call, and it uses AI credits.")),
    ],
    checks: ["Design error handling and bounded retries", "Choose the right rollback", "Define an escalation path", "Predict hook failure behavior", "Trace an agent change to its requester and session"],
  },
  {
    file: "01-agents-in-the-sdlc", n: 1, short: "Agents in SDLC", icon: "🔁", colors: ["#1e3a8a", "#7c3aed"],
    title: "Agents in the SDLC",
    intro: "Where agents fit, what a good task looks like, and which habits cause failures. GitHub records the work and enforces the policy.",
    stats: [["15–20%", "Domain 1 weight"], ["3", "lifecycle phases"], ["4", "SDLC stages"]],
    sources: "Microsoft Learn: foundations of agentic AI; designing agent architecture and SDLC integration",
    body: [
      section("🔁", "Plan, act, evaluate", flow([["Plan", "reviewable scope and steps"], ["Act", "branch, commits, pull request"], ["Evaluate", "checks, review, security signals"], ["Loop or hand off", "revise until criteria are met, or escalate"]]),
        cards([["🗃️", "System of record", "Issues, PRs, commits, runs, reviews hold intent and evidence"], ["🎛️", "Control plane", "Rulesets, checks, CODEOWNERS and environments enforce policy"], ["🧑‍⚖️", "Accountability", "Stays with people who define, permit, configure and approve"], ["🤝", "Boundary", "**Agents propose; people and policy accept**"]])),
      section("🗺️", "Map stages to artifacts", table(["Stage", "Agent does", "Reviewable artifact"], [["Planning", "Scope, steps, success criteria", "Issue, PR description"], ["Implementation", "Branch and change", "Commits, pull request"], ["Validation", "Run checks, iterate", "Workflow runs, artifacts"], ["Deployment", "Usually restricted", "Environments, approvals"]]),
        callout("note", "A safe first scope is **implementation and validation**.")),
      section("📝", "Task contract", cards([["📥", "Inputs", "Issue context, allowed paths, constraints"], ["📤", "Outputs", "Plan, bounded pull request, evidence"], ["✅", "Success criteria", "Verifiable and matched to intent"], ["🛑", "Not ready", "If it cannot be defined precisely, do not run it autonomously"]]),
        callout("caution", "\"CI passed\" is not the same as \"vulnerability resolved\".")),
      section("🚫", "Anti-patterns", table(["Anti-pattern", "Looks like", "Fix"], [["Planless execution", "Diff with no rationale", "PR plan section and review"], ["Over-permissioned", "Broad write and secrets", "Least privilege"], ["Hidden reasoning", "No decision trail", "Record plan, decisions, run links"], ["Blind trust", "\"Green, ship it\"", "Reviews and risk-based approval"]])),
    ],
    checks: ["Choose steps an agent should perform", "Spot and fix anti-patterns", "Define inputs, outputs and success criteria", "Explain record versus control plane"],
  },
  {
    file: "02-planning-boundaries-and-autonomy", n: 2, short: "Planning &amp; Autonomy", icon: "🧭", colors: ["#134e4a", "#4c1d95"],
    title: "Planning Boundaries &amp; Observability",
    intro: "Keep intent reviewable before impact, and let people step in without slowing delivery.",
    stats: [["2", "plan workflows"], ["2", "failures, then escalate"], ["5", "minimum evidence items"]],
    sources: "Microsoft Learn: designing agent architecture and SDLC integration",
    body: [
      section("✂️", "Plan-first or plan plus execution", versus(["Plan-first", ["Plan approved **before** code", "High-risk or hard to reverse", "Less early exposure"]], ["Plan + execution", ["Plan and commits in one PR", "Low risk, faster iteration", "Checks and reviews still block merge"]]),
        callout("important", "A planning agent with **read-only tools** cannot edit. A \"do not edit\" sentence is only guidance.")),
      section("📋", "A plan you can validate", code(`## Plan
- Goal:
- Scope (paths):
- Steps:
- Success criteria (verifiable):
- Risks and mitigations:
- Rollback / escalation:
## Evidence
- Workflow runs and scan results:`, "Pull request template sections."),
        cards([["🚧", "Plan gate", "A required check that the PR really contains a plan"], ["👥", "CODEOWNERS", "Routes sensitive paths; require owner review to enforce"], ["🔍", "Validate", "Plan matches criteria, bounded, testable"], ["📏", "Scope check", "Diff outside the plan: stop and re-review"]])),
      section("🔗", "Structured data between jobs", code(`jobs:
  plan:
    outputs:
      risk: \${{ steps.read.outputs.risk }}
  implement:
    needs: plan
    if: needs.plan.outputs.risk == 'low'`, "Step outputs stay in a job. Job outputs plus needs cross jobs."),
        callout("note", "Gate PR-only jobs with `if: github.event_name == 'pull_request'`.")),
      section("👀", "Observe and intervene", table(["Need", "Mechanism"], [["Minimum evidence", "Plan, PR and commits, check links, artifacts, review outcomes"], ["Intervene while running", "Read session log, steer with a follow-up"], ["Gate impact", "Merge, deploy, secret access"], ["Safe iteration", "Same check fails twice: escalate with what failed, tried, evidence, next step"]])),
    ],
    checks: ["Separate planning from execution", "Require and validate a structured plan", "Block action until approval", "Produce inspectable artifacts", "Place human gates without slowing delivery"],
  },
  {
    file: "07-agent-memory-strategies", n: 7, short: "Memory", icon: "🧠", colors: ["#4c1d95", "#0f766e"],
    title: "Agent Memory Strategies",
    intro: "Decide what to remember, where it lives, and when it must be forgotten.",
    stats: [["10–15%", "Domain 3 weight"], ["3", "memory types"], ["90", "default log retention days"]],
    sources: "Microsoft Learn: memory, state and evaluation; GitHub Docs: Copilot Memory",
    body: [
      section("🧠", "Three kinds", table(["Type", "Holds", "Lifetime"], [["Short-term", "Current task context", "Not preserved across sessions"], ["Long-term", "Curated reusable knowledge and decisions", "Stable, summarized"], ["External", "Issues, PRs, docs, run outputs", "Durable **source of truth**"]])),
      section("📍", "One home per fact", table(["Information", "Home"], [["Requirements", "Issue"], ["Plans and decisions", "Pull request or docs"], ["Validation rules, repeatable process", "Repository instructions or skills"], ["Results", "Workflow logs and artifacts"]]),
        callout("note", "Store only what changes the outcome. Skip intermediate noise and duplicates.")),
      section("🗂️", "Copilot Memory", versus(["Repository facts", ["Conventions, architecture, build commands", "Same repository only; not copied to forks", "Created by users with write access"]], ["User preferences", ["How **you** like to work", "Follow you across repositories", "Business/Enterprise: owned by billing entity, admins can export or delete"]]),
        cards([["🔎", "Checked", "Copilot checks citations against the current branch: a judgment, not a guarantee"], ["📌", "Must always apply", "Use custom instructions"], ["👍", "Upvote", "Validated memory has its expiry reset"], ["🗑️", "Remove", "Delete explicitly; hidden does not mean deleted"]])),
      section("⏳", "Expire, prune, reset", table(["Rule", "Detail"], [["Retention", "Logs and artifacts 90 days by default; public repos 1–90, private up to 400"], ["Prune", "Deleted artifacts cannot be restored"], ["Summarize", "Keep decisions plus links to commits and runs"], ["Reset", "Requirements changed, new approach, invalid assumptions"]])),
    ],
    checks: ["Choose short, long or external memory", "Scope memory to the task", "Explain Copilot Memory limits", "Define expiry, pruning and reset"],
  },
  {
    file: "08-state-drift-and-continuity", n: 8, short: "State &amp; Drift", icon: "🧷", colors: ["#7c2d12", "#1d4ed8"],
    title: "State, Drift &amp; Continuity",
    intro: "Resume without repeating work, notice drift early, and keep every tool looking at the same truth.",
    stats: [["1", "state anchor: the PR"], ["SHA", "exact code reference"], ["0", "critical facts only in chat"]],
    sources: "Microsoft Learn: memory, state and evaluation",
    body: [
      section("⚓", "Pull request as anchor", cards([["🎯", "Goal", "Task and acceptance criteria or issue link"], ["🗺️", "Plan", "Update it when decisions change"], ["🧱", "Progress", "Commits"], ["🧪", "Results", "Checks and run links"]])),
      section("▶️", "Resume safely", flow([["Open PR", "and linked issue"], ["Read commits", "what is done"], ["Check results", "what passes now"], ["Continue", "from latest state"]])),
      section("🧲", "Drift", table(["Detect", "Correct"], [["Diff misses acceptance criteria", "Re-read issue and PR"], ["Commits contradict decisions", "Compare and realign changes"], ["Checks failing or missing", "Update record, push or rerun checks"]]),
        callout("important", "If requirements really changed, **record the new direction before continuing**.")),
      section("🌐", "Continuity across tools", table(["Risk", "Prevention"], [["Lost context moving IDE, CLI, cloud", "Share PR number, branch, SHA, run links"], ["Conflicting context", "One source per fact; edit it, never copy it"], ["Stale context", "Update branch, read new commits, revalidate"], ["Stale green at merge", "Require up-to-date branches and status checks"]])),
    ],
    checks: ["Capture progress as durable artifacts", "Resume without duplication", "Detect and fix drift", "Prevent conflicting and stale context"],
  },
  {
    file: "09-evaluation-signals-and-quality-gates", n: 9, short: "Evaluation", icon: "📏", colors: ["#14532d", "#1d4ed8"],
    title: "Evaluation Signals &amp; Quality Gates",
    intro: "Judge agent work with evidence that matches intent, not with the agent's confidence.",
    stats: [["15–20%", "Domain 4 weight"], ["2", "signal families"], ["0", "extra licence for built-in scans"]],
    sources: "Microsoft Learn: memory, state and evaluation; GitHub Docs: risks and mitigations",
    body: [
      section("🎯", "Good criteria", cards([["🕐", "Early", "Written in the issue or PR before work"], ["🔬", "Verifiable", "Check, artifact or named review step"], ["🚧", "Constraints", "Allowed paths, unchanged public API"], ["🧭", "Intent", "A test that reproduces the bug now passes"]])),
      section("📊", "Signals", versus(["Quantitative", ["Failing tests", "New scan alerts", "First-run pass rate, reverts"]], ["Qualitative", ["Design fit", "Readability", "Reviewer feedback"]]),
        callout("caution", "An agent that deletes a failing test gets green checks. Protect intent.")),
      section("🛡️", "Automated scanning", table(["Tool", "Signal"], [["CodeQL code scanning", "Vulnerabilities in source"], ["Dependency checks / Advisory Database", "Risky or malicious packages"], ["Secret scanning", "Exposed credentials"], ["Push protection", "Stops supported secrets at push"]]),
        callout("note", "Cloud agent's built-in validation needs no GitHub Advanced Security license.")),
      section("🚦", "Make it a gate", flow([["Run on `pull_request`", "feedback at review"], ["Upload artifacts", "link under Evidence"], ["Require checks", "ruleset or branch protection"], ["Watch drift", "renamed checks break gates"]])),
    ],
    checks: ["Define outcomes and constraints", "Pick quantitative and qualitative signals", "Use scans as evaluation input", "Turn signals into required gates"],
  },
  {
    file: "10-failure-analysis-and-tuning", n: 10, short: "Failure &amp; Tuning", icon: "🔧", colors: ["#7f1d1d", "#6d28d9"],
    title: "Failure Analysis &amp; Tuning",
    intro: "Collect evidence, classify the cause, change the matching lever, and verify.",
    stats: [["3", "root-cause classes"], ["3", "tuning levers"], ["1", "change at a time, where practical"]],
    sources: "Microsoft Learn: memory, state and evaluation; GitHub Docs: agent environment and firewall",
    body: [
      section("🔎", "Evidence first", cards([["🧾", "Intent", "Issue and PR plan"], ["🧱", "Result", "Commits and diff"], ["📜", "Execution", "Session and job logs, tool calls"], ["📦", "Artifacts", "Reports, scans, firewall warnings"]])),
      section("🏷️", "Classify", table(["Class", "Clue", "Typical fix"], [["Reasoning error", "Correct info, wrong decision", "Clearer instructions and criteria"], ["Tool misuse", "Right plan, wrong command or call", "Narrow or gate tools, fix workflow"], ["Context issue", "Missing, stale, conflicting info", "Fix source of truth, prune memory"], ["Environment issue", "Missing dependency, permission, network block", "Setup steps, specific permission or host"]]),
        callout("note", "A failed setup step does not stop the session. Check setup logs before blaming reasoning.")),
      section("🎚️", "Tune", versus(["Guide", ["Instructions and prompts", "Acceptance criteria", "Memory content"]], ["Enforce", ["Tool lists", "Permissions and hooks", "Branch rules and checks"]])),
      section("🔄", "Loop", flow([["Run", "representative task"], ["Observe", "logs and artifacts"], ["Diagnose", "root cause"], ["Fix", "reviewed PR"], ["Re-run", "same signals"]]),
        callout("important", "Same check fails twice with the same error: stop iterating and escalate.")),
    ],
    checks: ["Find failures in logs, plans and outputs", "Classify root causes", "Tune instructions, memory and tools", "Verify fixes and keep them traceable"],
  },
  {
    file: "11-multi-agent-orchestration-and-isolation", n: 11, short: "Orchestration", icon: "🕸️", colors: ["#312e81", "#0e7490"],
    title: "Orchestration &amp; Isolation",
    intro: "Clear roles, visible handoffs, isolated execution and rules for conflicts.",
    stats: [["15–20%", "Domain 5 weight"], ["4", "conflict types"], ["1", "branch per task"]],
    sources: "Microsoft Learn: multi-agent systems and orchestration; GitHub Docs: custom agents configuration",
    body: [
      section("🧩", "Roles and patterns", cards([["🎭", "Responsibility", "Narrow role, allowed paths, completion signal"], ["➡️", "Sequential", "Next step needs prior output"], ["🔀", "Parallel", "Only when scopes cannot collide"], ["🪭", "Fan-out, fan-in", "Parallel jobs, merger uses `needs`"]]),
        code(`merger:
  needs: [analyzer, reviewer]
---
on:
  workflow_run:
    workflows: [CI]
    types: [completed]
# also check:
# if: github.event.workflow_run.conclusion == 'success'`, "completed fires for failed runs too.")),
      section("🔒", "Isolation", table(["Layer", "Practice"], [["Branch", "One per agent task"], ["Workflow or job", "Own triggers and permissions"], ["Token", "Minimum scopes"], ["Time", "Concurrency group"]]),
        code(`concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true`, "Without github.workflow, different workflows on a branch cancel each other.")),
      section("⚔️", "Conflicts", table(["Type", "Detect or resolve"], [["Textual", "Merge validation as required check"], ["Semantic", "Test against up-to-date base"], ["Policy", "CODEOWNERS routes to owners"], ["Duplicate effort", "Visible ownership on issue or PR"]]),
        callout("note", "Escalate when a PR conflicts twice after rebasing, or agents propose incompatible fixes.")),
      section("🤝", "Handoffs", cards([["📦", "Artifacts", "Structured, reviewable handoffs"], ["🤖", "`agent` tool", "Delegate to another custom agent"], ["🪟", "Subagent", "Own context, focused result"], ["👓", "Read-only roles", "Planner and reviewer need no edit tools"]])),
    ],
    checks: ["Apply an orchestration pattern", "Isolate parallel agents", "Detect and resolve conflicts", "Design visible handoffs"],
  },
  {
    file: "12-multi-agent-observability-recovery-lifecycle", n: 12, short: "Observe &amp; Recover", icon: "📡", colors: ["#164e63", "#7c2d12"],
    title: "Observability, Recovery &amp; Lifecycle",
    intro: "See what every agent did, recover from partial failure, and change the team of agents safely.",
    stats: [["4", "failure modes"], ["2", "repeat failures, escalate"], ["4", "lifecycle moves"]],
    sources: "Microsoft Learn: multi-agent systems and orchestration; governance, guardrails and operations",
    body: [
      section("📡", "Observe", cards([["🏷️", "Attribution", "Role in PR title, label, branch"], ["📝", "PR record", "Objective, plan, evidence, decisions, next owner, rollback"], ["📦", "Post-hoc", "Download run artifacts"], ["🧾", "Deleted evidence", "Audit log, for example `artifact.destroy`"]]),
        callout("note", "Live log from terminal: `gh agent-task view --log --follow`.")),
      section("🚨", "Failure modes", table(["Mode", "Sign", "Response"], [["Partial", "PR without validation", "Block aggregation, retry or escalate"], ["Stalled", "No progress, approval never arrives", "`timeout-minutes`, notify owner"], ["Conflicting", "PRs block each other", "Pause or serialize, fix scopes"], ["Flapping", "Reruns never converge", "Bounded retries, stop"]])),
      section("↩️", "Recover", flow([["Contain", "pause conflicting work"], ["Diagnose", "timeline, checks, artifacts"], ["Roll back", "revert small scoped PR"], ["Human decides", "when automation cannot"]]),
        callout("caution", "A policy block is not transient. Never route around it with another agent.")),
      section("♻️", "Lifecycle", table(["Move", "Safe way"], [["Add", "Define scope and permissions; start propose-only"], ["Update", "Reviewed PR to the profile; revertible"], ["Replace", "Keep handoff contract; drain or checkpoint, then switch"], ["Retire", "Remove triggers and credentials, update required checks, keep history"]])),
    ],
    checks: ["Produce audit-ready artifacts", "Analyze behavior after the fact", "Respond to stalled and partial runs", "Add, replace and retire agents safely"],
  },
  {
    file: "13-risk-based-autonomy", n: 13, short: "Autonomy Levels", icon: "⚖️", colors: ["#713f12", "#4338ca"],
    title: "Risk-Based Autonomy",
    intro: "Match human involvement to operational, security and compliance risk.",
    stats: [["10–15%", "Domain 6 weight"], ["4", "autonomy levels"], ["4", "risk tiers"]],
    sources: "Microsoft Learn: governance, guardrails and operations; GitHub Docs: risks and mitigations",
    body: [
      section("🪜", "Autonomy levels", table(["Level", "Agent may"], [["Read-only", "Inspect and recommend"], ["Propose-only", "Branch and PR; no merge or deploy"], ["Execute with guardrails", "Pre-approved tests, builds, staging within limits"], ["Human-authorized", "High-impact action after approval"]])),
      section("🌡️", "Risk tiers", table(["Risk", "Example", "Control"], [["Low", "Docs, formatting", "Automate"], ["Medium", "Dependencies, safe refactor", "PR and required checks"], ["High", "Infra, workflows", "CODEOWNERS, approvals, stronger checks"], ["Critical", "Production deploy or secrets", "Environment gate, reviewers, audit evidence"]]),
        callout("important", "Route on a **machine-readable** risk value, and never let the agent's self-rating be the only gate.")),
      section("📈", "Grow trust", flow([["PRs only", "no merge"], ["Low-risk merge", "after checks"], ["Staging", "automatic"], ["Production", "approval only"]])),
      section("⚡", "Keep velocity", cards([["🎯", "Gate decisions", "Merge, deploy, secrets"], ["🚫", "Skip noise", "No approvals for reads"], ["🔍", "Fast review", "Evidence, small PRs, code owners"], ["🧯", "High impact", "Rollback plan; explicit authorization if irreversible"]])),
    ],
    checks: ["Classify actions by risk", "Assign autonomy levels", "Pick actions needing human judgment", "Remove approvals that do not reduce risk"],
  },
  {
    file: "14-guardrails-least-privilege-and-accountability", n: 14, short: "Guardrails", icon: "🛡️", colors: ["#7f1d1d", "#1e3a8a"],
    title: "Guardrails &amp; Accountability",
    intro: "Enforce policy in the platform, keep permissions small, and keep proof.",
    stats: [["3", "enforcement layers"], ["+1", "approval for app-identity agent PRs"], ["0", "doc-only controls to rely on"]],
    sources: "Microsoft Learn: governance, guardrails and operations; GitHub Docs: risks and mitigations",
    body: [
      section("🏰", "Enforcement", table(["Control", "Enforces"], [["Rulesets / branch protection", "PR, approvals, checks, no force push"], ["CODEOWNERS + required owner review", "Right experts on sensitive paths"], ["Environments", "Required reviewers, protected secrets"], ["`preToolUse` hooks, deny rules", "Block before execution"], ["Required custom check", "Rules settings cannot express"]]),
        callout("caution", "If the platform does not enforce it, treat it as optional.")),
      section("🔑", "Least privilege", code(`permissions:
  contents: read          # workflow default
jobs:
  update:
    permissions:
      contents: write     # only this job
      pull-requests: write`, "Elevate per job."),
        cards([["🌍", "Secrets", "Environment secrets for production"], ["📌", "Actions", "Few, pinned; a full SHA is most stable"], ["🌐", "Network", "Firewall limits exfiltration, with limitations"], ["🕵️", "Injection", "Hidden characters filtered; least privilege limits damage"]])),
      section("🧾", "Audit trail", flow([["Goal", "issue"], ["Plan", "PR"], ["Changes", "commits"], ["Evidence", "runs, artifacts"], ["Judgment", "review, approval"], ["Outcome", "merge, revert, escalate"]]),
        callout("important", "Missing evidence = failure.")),
      section("🧭", "Governance drift", table(["Cadence (suggested)", "Review"], [["Weekly", "Failed runs, policy violations"], ["Monthly", "Workflow permissions, secret scopes"], ["Quarterly", "Rulesets, CODEOWNERS, environment reviewers, retention"]]),
        callout("note", "Retry transient errors only. Investigate security failures.")),
    ],
    checks: ["Block policy violations", "Scope permissions and contexts", "Require authorization for irreversible changes", "Prove who did and approved what", "Detect governance drift"],
  },
];
PAGES.sort((a, b) => a.n - b.n);

const link = (p, cls, small) => (p
  ? `<a class="${cls}" href="${p.file}.infographic.html"><small>${small(p)}</small><b>${p.short}</b></a>`
  : `<span></span>`);

mkdirSync("infographics/gh600", { recursive: true });
PAGES.forEach((p, i) => {
  const html = `${head.replace(/<title>.*?<\/title>/, `<title>${p.title} Infographic</title>`)}<body><header class="hero" style="--hero1:${p.colors[0]};--hero2:${p.colors[1]}"><div class="badge">GH-600 &middot; Module ${p.n}</div><h1><span class="big">${p.icon}</span> ${p.title}</h1><p>${p.intro}</p><div class="stats">${p.stats.map(([b, s]) => `<div class="stat"><b>${b}</b><small>${s}</small></div>`).join("")}</div></header><main>

${p.body.join("\n\n")}

<section class="sum"><h2><span>🎯</span>You should now be able to…</h2><ul class="chk">${p.checks.map((c) => `<li><span>&#9989;</span><span>${md(c)}</span></li>`).join("")}</ul></section>
</main><nav class="chap" aria-label="Chapters">${link(PAGES[i - 1], "prev", (x) => `&larr; ${x.n}`)}<a class="home" href="../../index.html?exam=gh600#/study"><small>All chapters</small><b>Study</b></a>${link(PAGES[i + 1], "next", (x) => `${x.n} &rarr;`)}</nav><footer>Sources: ${p.sources}, checked November 2026</footer><script src="../assets/scroll-fx.js"></script></body></html>
`;
  writeFileSync(`infographics/gh600/${p.file}.infographic.html`, html);
});
console.log(`Built ${PAGES.length} infographics`);
