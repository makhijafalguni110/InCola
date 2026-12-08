(() => {
  const M = window.MISSION, G = window.GIT || { repos: [] };
  const $ = (s) => document.querySelector(s);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const agentName = (id) => (M.agents.find((a) => a.id === id) || { name: id }).name;
  const fmt = (ts) => {
    if (!ts) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(ts)) return new Date(ts + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + " · time not recorded";
    return new Date(ts).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " IST";
  };
  const sorted = [...M.events].sort((a, b) => (b.ts > a.ts ? 1 : -1));
  const count = (t) => M.events.filter((e) => e.type === t).length;
  const openIssues = M.events.filter((e) => e.type === "issue" && e.status !== "resolved");
  const commits = G.repos.reduce((s, r) => s + r.commits.length, 0);
  const current = M.phases.filter((p) => p.status === "in_progress").map((p) => p.id).join(" + ") || "—";

  $("#meta").textContent = `Current: ${current} · Log updated ${fmt(M.project.updated)}`;

  const tags = (e) => `<span class="pill t-${e.type}">${e.type}</span><span class="pill">${esc(e.phase)}</span><span class="pill">${esc(agentName(e.agent))}</span>${e.status ? `<span class="pill">${esc(e.status)}</span>` : ""}`;
  const lens = (e) => (e.business || e.psychology) ? `<div class="lens"><div><b>Business lens</b>${esc(e.business)}</div><div><b>Psychology lens</b>${esc(e.psychology)}</div></div>` : "";
  const alts = (e) => e.alternatives?.length ? `<ul class="alts">${e.alternatives.map((a) => `<li>Rejected: ${esc(a)}</li>`).join("")}</ul>` : "";
  const evRow = (e, full) => `<div class="ev"><div class="when">${fmt(e.ts)}</div><div>
    <div class="title">${esc(e.title)}</div><div class="tags">${tags(e)}</div>
    ${full ? lens(e) + alts(e) : ""}
    ${e.detail ? `<p class="small">${esc(e.detail)}</p>` : ""}${e.note ? `<p class="small muted">Note: ${esc(e.note)}</p>` : ""}
    ${e.files ? `<p class="small muted">Files: ${e.files.map((f) => `<code>${esc(f)}</code>`).join(" ")}</p>` : ""}</div></div>`;

  const views = {
    overview() {
      const byAgent = M.agents.map((a) => ({ a, n: M.events.filter((e) => e.agent === a.id).length })).filter((x) => x.n);
      const max = Math.max(...byAgent.map((x) => x.n), 1);
      const tile = (n, l) => `<div class="card stat"><div class="n">${n}</div><div class="l">${l}</div></div>`;
      return `<div class="grid g4">${tile(count("decision"), "Decisions logged")}${tile(count("action"), "Actions logged")}${tile(openIssues.length, "Open issues")}${tile(commits || "0", "Commits (from git)")}</div>
      ${openIssues.filter((e) => e.owner === "founder").length ? `<h2>Needs your attention</h2><div class="grid">${openIssues.filter((e) => e.owner === "founder").map((e) => `<div class="card attention"><b>${esc(e.title)}</b><p class="small">${esc(e.detail)}</p></div>`).join("")}</div>` : ""}
      <h2>Where we are</h2><div class="grid g2">${M.phases.filter((p) => p.status === "in_progress").map(phaseCard).join("")}</div>
      <div class="grid g2"><div><h2>Log entries by agent</h2><div class="card bars">${byAgent.map((x) =>
        `<div class="bar" data-tip="${esc(x.a.name)}: ${x.n} entries (${M.events.filter((e) => e.agent === x.a.id && e.type === "decision").length} decisions)"><span>${esc(x.a.name)}</span><div class="track"><div class="fill" style="width:${(x.n / max) * 100}%"></div></div><span class="v">${x.n}</span></div>`).join("")}</div></div>
      <div><h2>Latest</h2><div class="card">${sorted.slice(0, 5).map((e) => evRow(e)).join("")}</div></div></div>`;
    },
    timeline() {
      const opt = (arr) => arr.map((v) => `<option value="${esc(v[0])}">${esc(v[1])}</option>`).join("");
      setTimeout(() => {
        const run = () => {
          const a = $("#fA").value, t = $("#fT").value, p = $("#fP").value, q = $("#fQ").value.toLowerCase();
          const list = sorted.filter((e) => (!a || e.agent === a) && (!t || e.type === t) && (!p || e.phase === p) && (!q || JSON.stringify(e).toLowerCase().includes(q)));
          $("#tl").innerHTML = list.length ? list.map((e) => evRow(e, true)).join("") : `<div class="empty">Nothing matches these filters.</div>`;
        };
        ["#fA", "#fT", "#fP", "#fQ"].forEach((s) => $(s).addEventListener("input", run)); run();
      });
      const phases = [...new Set(M.events.map((e) => e.phase))];
      return `<div class="filters"><select id="fA" aria-label="Agent"><option value="">All agents</option>${opt(M.agents.map((a) => [a.id, a.name]))}</select>
        <select id="fT" aria-label="Type"><option value="">All types</option>${opt(["decision", "action", "milestone", "issue"].map((x) => [x, x]))}</select>
        <select id="fP" aria-label="Phase"><option value="">All phases</option>${opt(phases.map((x) => [x, x]))}</select>
        <input id="fQ" type="search" placeholder="Search the log…" aria-label="Search"></div><div class="card" id="tl"></div>`;
    },
    decisions() {
      return `<p class="muted">Every decision, judged through both lenses, with the options we turned down.</p><div class="grid g2">${sorted.filter((e) => e.type === "decision").map((e) =>
        `<div class="card"><div class="tags">${tags(e)}<span class="pill">confidence: ${esc(e.confidence || "—")}</span></div><h3 style="margin:8px 0 0;font-size:16px">${esc(e.title)}</h3>
        <p class="small muted" style="margin:2px 0">${fmt(e.ts)} · decided by ${esc(e.decidedBy || agentName(e.agent))}</p>${lens(e)}${alts(e)}
        ${e.note ? `<p class="small">⚠ ${esc(e.note)}</p>` : ""}<p class="small muted">Evidence: ${esc(e.evidence || "—")}</p></div>`).join("")}</div>`;
    },
    agents() {
      return `<div class="grid g2">${M.agents.map((a) => {
        const evs = sorted.filter((e) => e.agent === a.id);
        return `<div class="card"><b>${esc(a.name)}</b> <span class="pill">${esc(a.model)}</span><p class="small">${esc(a.role)}</p>
          <p class="small muted">${evs.length ? `${evs.length} log entries · last: ${esc(evs[0].title)}` : "Not used yet — no entries."}</p></div>`;
      }).join("")}</div>`;
    },
    code() {
      if (!commits) return `<div class="card empty">No commits found yet. Run <code>node scripts/collect-git.mjs ../NestIt .</code> after work is committed.</div>`;
      return `<p class="muted">Pulled from real git history (generated ${fmt(G.generatedAt)}) — an independent check on the log.</p>` + G.repos.map((r) => `<h2>${esc(r.name)} · ${r.commits.length} commits</h2><div class="card"><table>
        <tr><th>Commit</th><th>When</th><th>What</th><th>Files</th><th>+/−</th></tr>${r.commits.map((c) => `<tr><td><code>${esc(c.hash)}</code></td><td class="small">${fmt(c.date)}</td><td>${esc(c.subject)}</td><td>${c.files.length}</td><td class="small"><span style="color:var(--sage-ink)">+${c.insertions}</span> <span style="color:var(--crit)">−${c.deletions}</span></td></tr>`).join("")}</table></div>`).join("");
    },
    phases() { return `<div class="grid g2">${M.phases.map(phaseCard).join("")}</div>`; },
  };

  function phaseCard(p) {
    const d = p.deliverables, done = d.filter((x) => x.done).length;
    return `<div class="card"><div class="tags"><span class="pill">${esc(p.id)}</span><span class="pill s-${p.status}">${p.status.replace("_", " ")}</span></div>
      <h3 style="margin:8px 0 2px;font-size:16px">${esc(p.name)}</h3><p class="small muted" style="margin:0">${esc(p.goal)}</p>
      ${d.length ? `<div class="progress" aria-label="${done} of ${d.length} done"><i style="width:${(done / d.length) * 100}%"></i></div><span class="small muted">${done} of ${d.length} done</span>
      <ul class="check">${d.map((x) => `<li class="${x.done ? "done" : ""}">${esc(x.text)}</li>`).join("")}</ul>` : `<p class="small muted">Not started.</p>`}</div>`;
  }

  function route() {
    const name = (location.hash.slice(1) || "overview");
    const v = views[name] ? name : "overview";
    $("#view").innerHTML = views[v]();
    document.querySelectorAll("#tabs a").forEach((a) => a.getAttribute("href") === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  }
  window.addEventListener("hashchange", route); route();

  const tip = $("#tip");
  document.addEventListener("mousemove", (ev) => {
    const t = ev.target.closest("[data-tip]");
    if (!t) return (tip.hidden = true);
    tip.textContent = t.dataset.tip; tip.hidden = false;
    tip.style.left = Math.min(ev.clientX + 14, innerWidth - 270) + "px"; tip.style.top = ev.clientY + 14 + "px";
  });
})();
