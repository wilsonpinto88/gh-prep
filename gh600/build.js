// GH-600 question builder, shared by the questions-d*.js files.
// Questions are original, written from the official study guide, Microsoft Learn and GitHub Docs
// (checked 2026-11-26). Entry format: [stem, correct options, wrong options, explanation, ref].
// Option order is shuffled deterministically at load time, so explanations must not cite letters.
(() => {
  "use strict";
  const D = "https://docs.github.com/en/copilot/";
  const REF = {
    agents: D + "reference/custom-agents-configuration",
    mcp: D + "how-tos/use-copilot-agents/cloud-agent/extend-cloud-agent-with-mcp",
    ghmcp: D + "how-tos/provide-context/use-mcp/set-up-the-github-mcp-server",
    toolsets: D + "how-tos/provide-context/use-mcp/configure-toolsets",
    mgmt: D + "concepts/enterprise/mcp-management",
    allow: D + "how-tos/administer-copilot/manage-mcp-usage/configure-enterprise-allowlist",
    registry: D + "reference/enterprise-administrators/mcp-private-registry-enforcement",
    learnMcp: "https://learn.microsoft.com/en-us/training/modules/agent-tooling-mcp-execution-environments/3-model-context-protocol-servers-registries-allow-lists",
    learnCtx: "https://learn.microsoft.com/en-us/training/modules/agent-tooling-mcp-execution-environments/4-execution-context-boundaries",
    learnSafe: "https://learn.microsoft.com/en-us/training/modules/agent-tooling-mcp-execution-environments/5-agent-execution-limits-protections",
    env: D + "how-tos/use-copilot-agents/cloud-agent/customize-the-agent-environment",
    firewall: D + "how-tos/use-copilot-agents/cloud-agent/customize-the-agent-firewall",
    risks: D + "concepts/agents/cloud-agent/risks-and-mitigations",
    hooks: D + "reference/hooks-configuration",
    cliTools: D + "how-tos/copilot-cli/use-copilot-cli/allowing-tools",
    cliActions: D + "how-tos/copilot-cli/automate-copilot-cli/automate-with-actions",
    sessions: D + "how-tos/use-copilot-agents/cloud-agent/track-copilot-sessions",
    aw: "https://github.blog/changelog/2026-10-28-github-agentic-workflows-generally-available/",
    memory: D + "concepts/prompting-and-context/copilot-memory",
    lLifecycle: "https://learn.microsoft.com/en-us/training/modules/foundations-agentic-ai/3-explain-agent-lifecycle-plan-act-evaluate",
    lRecord: "https://learn.microsoft.com/en-us/training/modules/foundations-agentic-ai/4-describe-github-system-record-control-plane",
    lRisks: "https://learn.microsoft.com/en-us/training/modules/foundations-agentic-ai/5-identify-risks-traceability",
    lRoles: "https://learn.microsoft.com/en-us/training/modules/design-agent-architecture-integration/2-agent-responsibilities",
    lContract: "https://learn.microsoft.com/en-us/training/modules/design-agent-architecture-integration/3-inputs-outputs-success-criteria",
    lPlan: "https://learn.microsoft.com/en-us/training/modules/design-agent-architecture-integration/4-plan-reason-execution",
    lPr: "https://learn.microsoft.com/en-us/training/modules/design-agent-architecture-integration/5-pull-request-governance-controls",
    lFlows: "https://learn.microsoft.com/en-us/training/modules/design-agent-architecture-integration/6-reliable-workflows",
    lOps: "https://learn.microsoft.com/en-us/training/modules/design-agent-architecture-integration/7-agent-operations-controls",
    lMemory: "https://learn.microsoft.com/en-us/training/modules/memory-state-evaluation/2-agent-memory-strategies",
    lState: "https://learn.microsoft.com/en-us/training/modules/memory-state-evaluation/3-agent-state-context-drift",
    lContinuity: "https://learn.microsoft.com/en-us/training/modules/memory-state-evaluation/4-memory-state-continuity",
    lEval: "https://learn.microsoft.com/en-us/training/modules/memory-state-evaluation/5-evaluation-signals-quality-gates",
    lFail: "https://learn.microsoft.com/en-us/training/modules/memory-state-evaluation/6-agent-failures-behavior-improvement",
    lMulti: "https://learn.microsoft.com/en-us/training/modules/multi-agent-systems-orchestration/2-multi-agent-responsibilities",
    lOrch: "https://learn.microsoft.com/en-us/training/modules/multi-agent-systems-orchestration/3-agent-orchestration-github-workflows",
    lIso: "https://learn.microsoft.com/en-us/training/modules/multi-agent-systems-orchestration/4-execution-isolation-permissions-concurrency",
    lConflict: "https://learn.microsoft.com/en-us/training/modules/multi-agent-systems-orchestration/5-conflict-resolution-github-arbitration",
    lObserve: "https://learn.microsoft.com/en-us/training/modules/multi-agent-systems-orchestration/6-system-observability-evidence-workflows",
    lRecover: "https://learn.microsoft.com/en-us/training/modules/multi-agent-systems-orchestration/7-scale-failure-recovery",
    lRisk: "https://learn.microsoft.com/en-us/training/modules/governance-guardrails-operations/2-define-risk-based-autonomy",
    lEnforce: "https://learn.microsoft.com/en-us/training/modules/governance-guardrails-operations/3-enforce-governance-github-controls",
    lHitl: "https://learn.microsoft.com/en-us/training/modules/governance-guardrails-operations/4-design-human-workflows",
    lLeast: "https://learn.microsoft.com/en-us/training/modules/governance-guardrails-operations/5-control-agent-capabilities",
    lAudit: "https://learn.microsoft.com/en-us/training/modules/governance-guardrails-operations/6-make-actions-observable-traceable-auditable",
    lMaintain: "https://learn.microsoft.com/en-us/training/modules/governance-guardrails-operations/7-maintain-governance-operational-reliability",
  };

  REF.oidc = "https://docs.github.com/en/actions/concepts/security/openid-connect";
  REF.revert = "https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/reverting-a-pull-request";

  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const build = (rows) => rows.map(([stem, right, wrong, explanation, ref], i) => {
    const mixed = [...right.map((text) => [text, true]), ...wrong.map((text) => [text, false])]
      .sort((a, b) => hash(stem + a[0]) - hash(stem + b[0]));
    return {
      id: String(i + 1).padStart(3, "0"),
      stem,
      correct: mixed.flatMap(([, ok], j) => (ok ? ["ABCDEF"[j]] : [])),
      explanation,
      ref: REF[ref],
      options: mixed.map(([text], j) => ({ key: "ABCDEF"[j], text })),
    };
  });
  window.GH600_TESTS = [];
  // Test numbers are fixed per domain, so saved progress stays stable.
  window.gh600Test = (test, rows, context) => window.GH600_TESTS.push({ test, questions: build(rows).map((q) => (context ? { ...q, context } : q)) });
})();
