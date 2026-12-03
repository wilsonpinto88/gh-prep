(() => {
  "use strict";
  const GH300_INFOGRAPHICS = [
    ["01-responsible-ai-ethics-and-safe-usage", "Responsible AI & Safe Usage"],
    ["02-github-copilot-fundamentals-plans-and-core-features", "Fundamentals, Plans & Core Features"],
    ["03-copilot-in-the-ide-suggestions-chat-inline-chat-and-edits", "Copilot in the IDE"],
    ["04-prompt-crafting-engineering-and-context-control", "Prompt Crafting & Context Control"],
    ["05-how-copilot-works-context-data-flow-and-limitations", "How Copilot Works"],
    ["06-privacy-public-code-matching-content-exclusions-and-safeguards", "Privacy, Public Code & Safeguards"],
    ["07-administration-policy-management-and-enterprise-governance", "Administration & Governance"],
    ["08-developer-productivity-sdlc-and-practical-use-cases", "Productivity, SDLC & Use Cases"],
    ["09-testing-with-github-copilot", "Testing with Copilot"],
    ["10-github-com-workflows-pull-requests-code-review-and-issues", "GitHub.com Workflows, PRs & Issues"],
    ["11-spaces-knowledge-bases-and-mcp-server", "Spaces, Knowledge Bases & MCP"],
    ["12-agents-cli-metrics-and-advanced-operational-capabilities", "Agents, CLI & Metrics"],
    ["13-customize-and-extend-copilot", "Customize & Extend: Instructions, Prompt Files, Sub-agents"],
    ["14-copilot-cli-and-organization-administration", "Copilot CLI & Org Admin: Policies, Audit Log, REST API"],
  ];
  const GH600_INFOGRAPHICS = [
    ["gh600/01-agents-in-the-sdlc", "Agents in the SDLC"],
    ["gh600/02-planning-boundaries-and-autonomy", "Planning Boundaries & Observability"],
    ["gh600/03-agent-tools-and-least-privilege", "Agent Tools & Least Privilege"],
    ["gh600/04-mcp-servers-registries-and-allow-lists", "MCP Servers, Registries & Allow Lists"],
    ["gh600/05-agent-execution-environments-and-ci", "Execution Environments & CI"],
    ["gh600/06-safe-execution-errors-and-traceability", "Safe Execution, Errors & Traceability"],
    ["gh600/07-agent-memory-strategies", "Agent Memory Strategies"],
    ["gh600/08-state-drift-and-continuity", "State, Drift & Continuity"],
    ["gh600/09-evaluation-signals-and-quality-gates", "Evaluation Signals & Quality Gates"],
    ["gh600/10-failure-analysis-and-tuning", "Failure Analysis & Tuning"],
    ["gh600/11-multi-agent-orchestration-and-isolation", "Orchestration & Isolation"],
    ["gh600/12-multi-agent-observability-recovery-lifecycle", "Multi-Agent Observability, Recovery & Lifecycle"],
    ["gh600/13-risk-based-autonomy", "Risk-Based Autonomy"],
    ["gh600/14-guardrails-least-privilege-and-accountability", "Guardrails & Accountability"],
  ];
  // Theme of each practice test, derived from its questions. Kept here (not in
  // the question data) so regenerating questions.js does not drop them.
  const GH300_TITLES = {
    1: "Responsible AI & Basics",
    2: "Plans & Administration",
    3: "Data, Privacy & Plans",
    4: "Chat, Prompts & Use Cases",
    5: "Prompt Engineering & Safeguards",
    6: "Plans, Surfaces & Productivity",
    7: "Testing & TDD",
    8: "Agent Mode",
    9: "Coding Agent Workflows",
    10: "Tests, PRs & Agent Safety",
    11: "Customization & Sub-agents",
    12: "Copilot CLI & Org Admin",
  };
  const GH600_TITLES = {
    1: "Agents in the SDLC",
    2: "Autonomy, Artifacts & Oversight",
    3: "Agent Tools & MCP Setup",
    4: "MCP Governance & Environments",
    5: "CI, Safe Execution & Traceability",
    6: "Memory Strategies",
    7: "State, Drift & Continuity",
    8: "Success Criteria & Signals",
    9: "Failure Analysis & Tuning",
    10: "Orchestration & Conflicts",
    11: "Observability, Recovery & Lifecycle",
    12: "Risk & Autonomy Levels",
    13: "Guardrails & Accountability",
    14: "Scenario: New Service to Release",
    15: "Scenario: Regulated Product at Scale",
  };

  // ---------- exams ----------
  const EXAMS = {
    gh300: { code: "GH-300", tests: window.GH300_TESTS, infographics: GH300_INFOGRAPHICS, titles: GH300_TITLES, note: "" },
    gh600: { code: "GH-600", tests: window.GH600_TESTS, infographics: GH600_INFOGRAPHICS, titles: GH600_TITLES, note: "" },
  };
  const EXAM_KEY = "exam:selected";
  // ?exam=gh600 (used by infographic links) wins over the saved choice.
  let asked = new URLSearchParams(location.search).get("exam");
  if (!Object.hasOwn(EXAMS, asked || "")) asked = null;
  let saved = null;
  try { saved = localStorage.getItem(EXAM_KEY); } catch { /* storage unavailable */ }
  const examId = asked || (Object.hasOwn(EXAMS, saved || "") ? saved : "gh300");
  const remember = (id) => { try { localStorage.setItem(EXAM_KEY, id); } catch { /* storage unavailable */ } };
  if (asked) { remember(asked); history.replaceState(null, "", location.pathname + location.hash); }
  const { code: CODE, tests: TESTS, infographics: INFOGRAPHICS, titles: TITLES, note: NOTE } = EXAMS[examId];
  // Each exam keeps its own progress. GH-300 keys are unchanged.
  const K = { progress: `${examId}:progress:v1`, session: `${examId}:session:v2`, flags: `${examId}:flags:v1` };
  const app = document.getElementById("app");
  const sr = document.getElementById("sr");

  // ---------- storage ----------
  const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };
  const rm = (k) => { try { localStorage.removeItem(k); } catch { /* storage unavailable */ } };

  // ---------- data ----------
  const pad = (n) => String(n).padStart(2, "0");
  const qid = (t, q) => `${pad(t)}-${q.id}`;
  const title = (n) => TITLES[n] || `Test ${pad(n)}`;
  const all = TESTS.flatMap((t) => t.questions.map((q) => ({ ...q, uid: qid(t.test, q), test: t.test })));
  const byId = new Map(all.map((q) => [q.uid, q]));

  // ---------- helpers ----------
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const fmt = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");
  const srcLink = (q) => (q.ref ? `<p><a href="${esc(q.ref)}" target="_blank" rel="noopener">Source</a></p>` : "");
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const announce = (m) => { sr.textContent = ""; setTimeout(() => { sr.textContent = m; }, 30); };
  const svg = (d, extra = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra}><path d="${d}"/></svg>`;
  const ICON = {
    check: svg("M5 12.5l4.5 4.5L19 7.5"),
    x: svg("M6 6l12 12M18 6L6 18"),
    flag: svg("M5 21V4m0 0h11l-2 4 2 4H5"),
    close: svg("M6 6l12 12M18 6L6 18"),
  };
  const ring = (pct, label, aria) => {
    const c = 2 * Math.PI * 44;
    return `<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="${esc(aria)}"><circle class="ring-bg" cx="50" cy="50" r="44"/><circle class="ring-fg" cx="50" cy="50" r="44" stroke-dasharray="${(c * pct / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="50">${esc(label)}</text></svg>`;
  };
  const stats = (p) => {
    const answered = all.filter((q) => p[q.uid]).length;
    const correct = all.filter((q) => p[q.uid] && p[q.uid].ok).length;
    return { answered, correct, acc: answered ? Math.round((correct / answered) * 100) : 0 };
  };

  let cleanup = () => {};

  // ---------- sessions ----------
  function startFrom(qs, label) {
    if (!qs.length) return;
    wr(K.session, { ids: qs.map((q) => q.uid), i: 0, correct: 0, missed: [], label, done: false });
    if (location.hash === "#/quiz") route(); else location.hash = "#/quiz";
  }
  function start(mode) {
    const p = rd(K.progress, {}), f = rd(K.flags, {});
    if (mode === "resume") { location.hash = "#/quiz"; return; }
    if (mode === "mixed") startFrom(shuffle(all).slice(0, 20), "Random 20");
    else if (mode === "wrong") startFrom(shuffle(all.filter((q) => p[q.uid] && !p[q.uid].ok)), "Wrong answers");
    else if (mode === "new") startFrom(shuffle(all.filter((q) => !p[q.uid])).slice(0, 20), "Unanswered");
    else if (mode === "flagged") startFrom(all.filter((q) => f[q.uid]), "Flagged");
    else if (mode.startsWith("t:")) startFrom(all.filter((q) => q.test === Number(mode.slice(2))), `Test ${pad(mode.slice(2))} · ${title(Number(mode.slice(2)))}`);
  }
  app.addEventListener("click", (e) => {
    const b = e.target.closest("[data-start]");
    if (b && !b.disabled) start(b.dataset.start);
  });

  // ---------- views ----------
  function home() {
    document.title = `Practice · ${CODE}`;
    const p = rd(K.progress, {}), f = rd(K.flags, {});
    const s = stats(p);
    const sess = rd(K.session, null);
    const resumable = sess && !sess.done && sess.ids.length;
    const wrong = all.filter((q) => p[q.uid] && !p[q.uid].ok).length;
    const fresh = all.length - s.answered;
    const flagged = Object.keys(f).filter((id) => byId.has(id)).length;
    const pct = (s.correct / all.length) * 100;
    app.innerHTML = `
      <h1 tabindex="-1" data-focus>Practice</h1>
      ${NOTE ? `<p class="muted">${esc(NOTE)}</p>` : ""}
      <section class="hero" aria-label="Overall progress">
        ${ring(pct, `${Math.round(pct)}%`, `${s.correct} of ${all.length} questions answered correctly`)}
        <div class="stats">
          <div class="stat"><b>${s.correct}<span class="muted"> / ${all.length}</span></b><span>answered correctly</span></div>
          <div class="stat"><b>${s.answered ? s.acc + "%" : "—"}</b><span>accuracy so far</span></div>
        </div>
      </section>
      ${resumable
        ? `<button class="btn" data-start="resume">Continue ${esc(sess.label)} <small>${sess.i}/${sess.ids.length}</small></button>`
        : `<button class="btn" data-start="mixed">Start random 20</button>`}
      <div class="chips">
        ${resumable ? `<button class="chip" data-start="mixed">New random 20</button>` : ""}
        <button class="chip" data-start="new" ${fresh ? "" : "disabled"}>Unanswered <b>${fresh}</b></button>
        <button class="chip" data-start="wrong" ${wrong ? "" : "disabled"}>Retry wrong <b>${wrong}</b></button>
        <button class="chip" data-start="flagged" ${flagged ? "" : "disabled"}>Flagged <b>${flagged}</b></button>
      </div>
      <h2>Practice tests</h2>
      <div class="grid">${TESTS.map((t) => {
        const done = t.questions.filter((q) => p[qid(t.test, q)]);
        const ok = done.filter((q) => p[qid(t.test, q)].ok).length;
        return `<button class="tile" data-start="t:${t.test}" aria-label="Test ${pad(t.test)}, ${esc(title(t.test))}, ${ok} of ${t.questions.length} correct">
          <span class="t">TEST ${pad(t.test)}</span><span class="n">${esc(title(t.test))}</span>
          <div class="bar" aria-hidden="true"><i style="width:${(ok / t.questions.length) * 100}%"></i></div>
          <span class="t">${ok}/${t.questions.length} correct</span></button>`;
      }).join("")}</div>`;
  }

  function study() {
    document.title = `Study · ${CODE}`;
    app.innerHTML = `
      <h1 tabindex="-1" data-focus>Study</h1>
      <p class="muted">${INFOGRAPHICS.length} infographics covering the exam domains.</p>
      ${NOTE ? `<p class="muted">${esc(NOTE)}</p>` : ""}
      <div class="rows">${INFOGRAPHICS.map(([f, n], i) => `<a class="row" href="infographics/${f}.infographic.html"><span class="no mono">${/\d\d(?=-)/.exec(f)[0]}</span><span class="grow">${esc(n)}</span><span class="end" aria-hidden="true">&rsaquo;</span></a>`).join("")}</div>`;
  }

  function progress() {
    document.title = `Progress · ${CODE}`;
    const p = rd(K.progress, {}), f = rd(K.flags, {});
    const s = stats(p);
    app.innerHTML = `
      <h1 tabindex="-1" data-focus>Progress</h1>
      <section class="hero" aria-label="Overall">
        ${ring((s.answered / all.length) * 100, `${Math.round((s.answered / all.length) * 100)}%`, `${s.answered} of ${all.length} questions seen`)}
        <div class="stats">
          <div class="stat"><b>${s.answered}<span class="muted"> / ${all.length}</span></b><span>questions seen</span></div>
          <div class="stat"><b>${s.answered ? s.acc + "%" : "—"}</b><span>accuracy (pass range ≥ 70%)</span></div>
        </div>
      </section>
      <h2>By test</h2>
      <div class="rows">${TESTS.map((t) => {
        const done = t.questions.filter((q) => p[qid(t.test, q)]);
        const ok = done.filter((q) => p[qid(t.test, q)].ok).length;
        const acc = done.length ? Math.round((ok / done.length) * 100) : null;
        return `<div class="row"><span class="no mono">${pad(t.test)}</span><div class="grow"><div>${esc(title(t.test))}</div><div class="bar" aria-hidden="true"><i style="width:${(done.length / t.questions.length) * 100}%"></i></div></div><span class="end">${done.length}/${t.questions.length} · ${acc == null ? "—" : acc + "%"}</span></div>`;
      }).join("")}</div>
      <h2>Data</h2>
      <button class="btn ghost" id="reset" ${s.answered || Object.keys(f).length ? "" : "disabled"}>Reset progress…</button>
      <dialog id="dlg" aria-labelledby="dlg-t">
        <form method="dialog">
          <h2 id="dlg-t">Delete ${CODE} progress?</h2>
          <p>This removes ${s.answered} answers, your flags and the current ${CODE} quiz from this device. It can't be undone.</p>
          <div class="stack">
            <button class="btn danger" value="ok">Delete progress</button>
            <button class="btn ghost" value="cancel">Keep progress</button>
          </div>
        </form>
      </dialog>`;
    const dlg = document.getElementById("dlg");
    document.getElementById("reset").onclick = () => dlg.showModal();
    dlg.addEventListener("close", () => {
      if (dlg.returnValue === "ok") { rm(K.progress); rm(K.flags); rm(K.session); announce("Progress deleted"); progress(); focusHeading(); }
    });
  }

  function quiz() {
    let s = rd(K.session, null);
    const qs = s ? s.ids.map((id) => byId.get(id)).filter(Boolean) : [];
    if (!s || !qs.length) { location.replace("#/"); return; }
    if (s.done) { results(s, qs); return; }
    s.i = Math.min(s.i, qs.length - 1);
    document.title = `${s.label} · ${CODE}`;

    const render = () => {
      const q = qs[s.i];
      const multi = q.correct.length > 1;
      const need = q.correct.length;
      const flags = rd(K.flags, {});
      let sel = new Set(), checked = false, lastOk = false;

      app.innerHTML = `
        <div class="quiz-head">
          <button class="icon-btn" id="exit" aria-label="Exit quiz (progress is saved)">${ICON.close}</button>
          <span class="meta" aria-hidden="true">${pad(s.i + 1)} / ${pad(qs.length)}</span>
          <button class="icon-btn" id="flag" aria-pressed="${!!flags[q.uid]}" aria-label="Flag for review">${ICON.flag}</button>
        </div>
        <div class="bar" id="bar" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${qs.length}" aria-valuenow="${s.i}"><i style="width:${(s.i / qs.length) * 100}%"></i></div>
        <article class="q">
          <p class="eyebrow">Question ${s.i + 1} of ${qs.length} · Test ${pad(q.test)} #${q.id}</p>
          ${q.context ? `<p class="scenario">${fmt(q.context)}</p>` : ""}
          <h1 class="stem" tabindex="-1" data-focus>${fmt(q.stem)}</h1>
          ${multi ? `<p class="hint" id="hint">Select ${need} answers · <span id="cnt">0</span>/${need}</p>` : ""}
          <div class="opts" role="group" aria-label="Answer options">${q.options.map((o) => `<button class="opt" data-k="${o.key}" aria-pressed="false"><span class="key mono">${o.key}</span><span class="txt">${fmt(o.text)}</span><span class="mark" aria-hidden="true"></span></button>`).join("")}</div>
          <div id="fb"></div>
        </article>
        <div class="actions"><button class="btn" id="go" ${multi ? "disabled" : "hidden"}>Check answer</button></div>`;

      const go = document.getElementById("go");
      const opts = [...app.querySelectorAll(".opt")];
      const paint = () => {
        opts.forEach((o) => { const on = sel.has(o.dataset.k); o.classList.toggle("sel", on); o.setAttribute("aria-pressed", on); });
        if (multi) { document.getElementById("cnt").textContent = sel.size; go.disabled = sel.size !== need; }
      };

      document.getElementById("exit").onclick = () => { location.hash = "#/"; };
      const flagBtn = document.getElementById("flag");
      flagBtn.onclick = () => {
        const fl = rd(K.flags, {});
        if (fl[q.uid]) delete fl[q.uid]; else fl[q.uid] = 1;
        wr(K.flags, fl);
        flagBtn.setAttribute("aria-pressed", !!fl[q.uid]);
        announce(fl[q.uid] ? "Flagged" : "Flag removed");
      };

      const check = () => {
        checked = true;
        lastOk = sel.size === need && q.correct.every((k) => sel.has(k));
        opts.forEach((o) => {
          const k = o.dataset.k, right = q.correct.includes(k), mine = sel.has(k);
          o.disabled = true; o.classList.remove("sel");
          if (right) o.classList.add("right"); else if (mine) o.classList.add("wrong"); else o.classList.add("dim");
          const mark = o.querySelector(".mark");
          if (right) mark.innerHTML = `${ICON.check}${mine ? "Correct" : "Answer"}`;
          else if (mine) mark.innerHTML = `${ICON.x}Your pick`;
        });
        const pr = rd(K.progress, {}); pr[q.uid] = { ok: lastOk }; wr(K.progress, pr);
        const answerText = q.correct.join(", ");
        document.getElementById("fb").innerHTML = `<div class="exp ${lastOk ? "ok" : "no"}" tabindex="-1" id="exp"><div class="verdict ${lastOk ? "ok" : "no"}">${lastOk ? ICON.check + "Correct" : ICON.x + "Incorrect — answer: " + esc(answerText)}</div><p class="exp-title">Why</p>${fmt(q.explanation)}${srcLink(q)}</div>`;
        const bar = document.getElementById("bar");
        bar.setAttribute("aria-valuenow", s.i + 1);
        bar.firstElementChild.style.width = `${((s.i + 1) / qs.length) * 100}%`;
        go.hidden = false; go.disabled = false;
        go.textContent = s.i + 1 < qs.length ? "Next question" : "See results";
        go.focus({ preventScroll: true });
        document.getElementById("exp").scrollIntoView({ block: "nearest", behavior: "smooth" });
        announce(lastOk ? "Correct" : `Incorrect. Correct answer: ${answerText}`);
      };

      const pick = (k) => {
        if (checked) return;
        if (!multi) { sel = new Set([k]); paint(); check(); return; }
        if (sel.has(k)) sel.delete(k); else if (sel.size < need) sel.add(k); else { announce(`Already ${need} selected. Deselect one first.`); return; }
        paint();
      };
      opts.forEach((o) => { o.onclick = () => pick(o.dataset.k); });

      go.onclick = () => {
        if (!checked) { if (sel.size === need) check(); return; }
        if (lastOk) s.correct++; else s.missed.push(q.uid);
        s.i++;
        if (s.i >= qs.length) s.done = true;
        wr(K.session, s);
        if (s.done) { results(s, qs); focusHeading(); } else { render(); window.scrollTo(0, 0); focusHeading(); }
      };

      const onKey = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
        const key = e.key.toUpperCase();
        const idx = /^[1-9]$/.test(key) ? Number(key) - 1 : -1;
        const opt = opts.find((o, i) => o.dataset.k === key || i === idx);
        if (opt && !e.target.closest("input,textarea")) { e.preventDefault(); pick(opt.dataset.k); }
        else if (e.key === "Enter" && !e.target.closest("button,a") && !go.hidden && !go.disabled) { e.preventDefault(); go.click(); }
      };
      document.addEventListener("keydown", onKey);
      cleanup = () => document.removeEventListener("keydown", onKey);
    };
    render();
  }

  function results(s, qs) {
    document.title = `Results · ${CODE}`;
    const pct = Math.round((s.correct / qs.length) * 100);
    const pass = pct >= 70;
    const missed = s.missed.map((id) => byId.get(id)).filter(Boolean);
    app.innerHTML = `
      <div class="result">
        ${ring(pct, `${pct}%`, `Score ${s.correct} of ${qs.length}`)}
        <h1 class="verdict-line" tabindex="-1" data-focus>${s.correct} / ${qs.length} correct</h1>
        <p class="muted">${pass ? "In the pass range (70%+). Nice work." : "Below the 70% pass line. Review the misses below, then retry."}</p>
      </div>
      ${missed.length ? `<h2>Missed (${missed.length})</h2><div class="review">${missed.map((q) => `
        <details><summary>${fmt(q.stem.length > 140 ? q.stem.slice(0, 140) + "…" : q.stem)}</summary>
        <div class="body">${q.context ? `<p class="scenario">${fmt(q.context)}</p>` : ""}<p>${fmt(q.stem)}</p><p><strong>Answer: ${q.correct.map((k) => `${k}. ${esc(q.options.find((o) => o.key === k)?.text || "")}`).join("; ")}</strong></p>${fmt(q.explanation)}${srcLink(q)}</div></details>`).join("")}</div>` : ""}
      <div class="stack">
        ${missed.length ? `<button class="btn" id="retry">Retry ${missed.length} missed</button>` : ""}
        <button class="btn ${missed.length ? "ghost" : ""}" data-start="mixed">New random 20</button>
        <a class="btn ghost" href="#/">Back to practice</a>
      </div>`;
    const r = document.getElementById("retry");
    if (r) r.onclick = () => startFrom(missed, "Retry missed");
  }

  // ---------- router ----------
  function focusHeading() {
    const h = app.querySelector("[data-focus]");
    if (h) h.focus({ preventScroll: true });
  }
  function route() {
    cleanup(); cleanup = () => {};
    const a = location.hash.split("/")[1] || "";
    document.body.classList.toggle("in-quiz", a === "quiz");
    document.querySelectorAll(".tabs a").forEach((t) => {
      const on = (t.dataset.tab === "home" && (a === "" || a === "quiz")) || t.dataset.tab === a;
      if (on) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
    if (a === "quiz") quiz();
    else if (a === "study") study();
    else if (a === "progress") progress();
    else home();
    focusHeading();
  }
  document.querySelectorAll("[data-exam]").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.exam === examId);
    b.onclick = () => {
      if (b.dataset.exam === examId) return;
      // A full reload rebuilds all per-exam data; start on the Practice tab.
      remember(b.dataset.exam);
      location.replace(`${location.pathname}?exam=${b.dataset.exam}#/`);
    };
  });
  window.addEventListener("hashchange", route);
  route();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
