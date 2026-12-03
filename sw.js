// Offline support. Bump VERSION when the precache list changes.
const VERSION = "ghprep-v14";
const INFOGRAPHICS = [
  "01-responsible-ai-ethics-and-safe-usage",
  "02-github-copilot-fundamentals-plans-and-core-features",
  "03-copilot-in-the-ide-suggestions-chat-inline-chat-and-edits",
  "04-prompt-crafting-engineering-and-context-control",
  "05-how-copilot-works-context-data-flow-and-limitations",
  "06-privacy-public-code-matching-content-exclusions-and-safeguards",
  "07-administration-policy-management-and-enterprise-governance",
  "08-developer-productivity-sdlc-and-practical-use-cases",
  "09-testing-with-github-copilot",
  "10-github-com-workflows-pull-requests-code-review-and-issues",
  "11-spaces-knowledge-bases-and-mcp-server",
  "12-agents-cli-metrics-and-advanced-operational-capabilities",
  "13-customize-and-extend-copilot",
  "14-copilot-cli-and-organization-administration",
  "gh600/01-agents-in-the-sdlc",
  "gh600/02-planning-boundaries-and-autonomy",
  "gh600/03-agent-tools-and-least-privilege",
  "gh600/04-mcp-servers-registries-and-allow-lists",
  "gh600/05-agent-execution-environments-and-ci",
  "gh600/06-safe-execution-errors-and-traceability",
  "gh600/07-agent-memory-strategies",
  "gh600/08-state-drift-and-continuity",
  "gh600/09-evaluation-signals-and-quality-gates",
  "gh600/10-failure-analysis-and-tuning",
  "gh600/11-multi-agent-orchestration-and-isolation",
  "gh600/12-multi-agent-observability-recovery-lifecycle",
  "gh600/13-risk-based-autonomy",
  "gh600/14-guardrails-least-privilege-and-accountability",
].map((n) => `infographics/${n}.infographic.html`);
const CORE = [
  "./", "index.html", "style.css", "app.js", "questions.js", "questions-extra.js", "gh600/build.js", "gh600/questions-d1.js", "gh600/questions-d2.js", "gh600/questions-d3.js", "gh600/questions-d4.js", "gh600/questions-d5.js", "gh600/questions-d6.js", "gh600/questions-scenarios.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png",
  "infographics/assets/scroll-fx.css", "infographics/assets/scroll-fx.js", "infographics/assets/visuals.css",
  ...INFOGRAPHICS,
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network-first: always try for fresh files, fall back to the cache offline.
// Cache-first could pin stale files: the Pages CDN may serve a new sw.js
// before the new app.js, and the install would then cache the old app.js.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const sameOrigin = new URL(e.request.url).origin === location.origin;
  e.respondWith(
    fetch(e.request, sameOrigin ? { cache: "no-cache" } : undefined).then((res) => {
      if (res.ok && sameOrigin) {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || Response.error()))
  );
});
