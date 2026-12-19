(() => {
  const M = window.MISSION, G = window.GIT || { repos: [] };
  const $ = (s) => document.querySelector(s);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const agentName = (id) => (M.agents.find((a) => a.id === id) || { name: id }).name;
  const dateOnly = (ts) => /^\d{4}-\d{2}-\d{2}$/.test(ts);
  const fmt = (ts) => {
    if (!ts) return "—";
    if (dateOnly(ts)) return new Date(ts + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) + " --:--";
    return new Date(ts).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).replace(",", "");
  };
  const events = [...M.events].sort((a, b) => (b.ts > a.ts ? 1 : -1));
  const of = (t) => events.filter((e) => e.type === t);
  const open = of("issue").filter((e) => e.status !== "resolved");
  const commits = G.repos.reduce((s, r) => s + r.commits.length, 0);

  const pages = [
    ["overview", "Overview", ""], ["log", "Activity log", events.length], ["decisions", "Decisions", of("decision").length],
    ["agents", "Agents", M.agents.length], ["code", "Code", commits], ["phases", "Phases", M.phases.length], ["quality", "Quality", (M.checks || []).length],
  ];
  $("#nav").innerHTML = pages.map(([id, label, n]) => `<a href="#${id}">${label}<span>${n}</span></a>`).join("");
  $("#foot").innerHTML = `Log updated<br><span class="mono">${fmt(M.project.updated)} IST</span>`;

  const head = (title, sub = "") => `<div class="head"><h1>${title}</h1><span class="muted">${sub}</span></div>`;
  const type = (t) => `<span class="type ${t}">${t}</span>`;

  // One expandable row per event; the body shows the reasoning.
  const COLS = "92px 84px 1fr 150px 46px";
  const rows = (list) => !list.length ? `<div class="empty">No entries.</div>` :
    `<div class="rows" style="--cols:${COLS}"><div class="hdr"><span>Time (IST)</span><span>Type</span><span>Event</span><span>Agent</span><span>Phase</span></div>${list.map((e) => {
      const body = [
        e.business && `<div><h4>Business lens</h4><p>${esc(e.business)}</p></div>`,
        e.psychology && `<div><h4>Psychology lens</h4><p>${esc(e.psychology)}</p></div>`,
        e.alternatives?.length && `<div><h4>Rejected</h4><ul>${e.alternatives.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></div>`,
        (e.decidedBy || e.confidence) && `<div><h4>Decided by · confidence</h4><p>${esc(e.decidedBy || "—")} · ${esc(e.confidence || "—")}</p></div>`,
        e.detail && `<div class="full"><h4>Detail</h4><p>${esc(e.detail)}</p></div>`,
        e.note && `<div class="full"><h4>Risk</h4><p>${esc(e.note)}</p></div>`,
        e.files && `<div class="full"><h4>Files</h4><p>${e.files.map((f) => `<code>${esc(f)}</code>`).join(" ")}</p></div>`,
        e.evidence && `<div class="full"><h4>Evidence</h4><p class="muted">${esc(e.evidence)}</p></div>`,
      ].filter(Boolean).join("");
      return `<details><summary><span class="mono muted">${fmt(e.ts)}</span>${type(e.type)}<span class="t">${esc(e.title)}${e.status ? ` <span class="muted">· ${esc(e.status)}</span>` : ""}</span><span class="muted">${esc(agentName(e.agent))}</span><span class="mono muted">${esc(e.phase)}</span></summary>${body ? `<div class="detail">${body}</div>` : ""}</details>`;
    }).join("")}</div>`;

  const phaseTable = (list) => `<table><thead><tr><th>ID</th><th>Phase</th><th>Status</th><th style="width:34%">Progress</th></tr></thead><tbody>${list.map((p) => {
    const d = p.deliverables, n = d.filter((x) => x.done).length;
    return `<tr><td class="mono">${p.id}</td><td>${esc(p.name)}<div class="muted">${esc(p.goal)}</div></td><td>${p.status.replace("_", " ")}</td>
      <td>${d.length ? `<div class="prog"><div class="bar"><i style="width:${(n / d.length) * 100}%"></i></div><span class="mono">${n}/${d.length}</span></div>` : `<span class="muted">—</span>`}</td></tr>`;
  }).join("")}</tbody></table>`;

  const views = {
    overview() {
      const byAgent = M.agents.map((a) => [a, events.filter((e) => e.agent === a.id).length]).filter((x) => x[1]);
      const max = Math.max(...byAgent.map((x) => x[1]), 1);
      return head("Overview", esc(M.project.tagline)) +
        `<div class="box kpis"><div><b>${of("decision").length}</b><span>Decisions</span></div><div><b>${of("action").length}</b><span>Actions</span></div><div><b>${open.length}</b><span>Open issues</span></div><div><b>${commits}</b><span>Commits (git)</span></div></div>` +
        (open.length ? `<h2>Action needed</h2><div class="box"><table><thead><tr><th>Issue</th><th>Owner</th></tr></thead><tbody>${open.map((e) => `<tr><td><span class="type issue"></span> ${esc(e.title)}<div class="muted">${esc(e.detail)}</div></td><td>${esc(e.owner || "—")}</td></tr>`).join("")}</tbody></table></div>` : "") +
        `<h2>Phases</h2><div class="box">${phaseTable(M.phases)}</div>` +
        `<h2>Entries by agent</h2><div class="box"><table><tbody>${byAgent.map(([a, n]) => `<tr data-tip="${esc(a.name)}: ${n} entries"><td style="width:160px">${esc(a.name)}</td><td><div class="prog"><div class="bar"><i style="width:${(n / max) * 100}%"></i></div><span class="mono">${n}</span></div></td></tr>`).join("")}</tbody></table></div>` +
        `<h2>Recent activity</h2><div class="box">${rows(events.slice(0, 6))}</div>`;
    },
    log() {
      setTimeout(() => {
        const run = () => {
          const a = $("#fA").value, t = $("#fT").value, q = $("#fQ").value.toLowerCase();
          $("#list").innerHTML = rows(events.filter((e) => (!a || e.agent === a) && (!t || e.type === t) && (!q || JSON.stringify(e).toLowerCase().includes(q))));
        };
        ["#fA", "#fT", "#fQ"].forEach((s) => $(s).addEventListener("input", run)); run();
      });
      return head("Activity log", "Click a row for the reasoning") +
        `<div class="filters"><select id="fA" aria-label="Agent"><option value="">All agents</option>${M.agents.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join("")}</select>
        <select id="fT" aria-label="Type"><option value="">All types</option>${["decision", "action", "milestone", "issue", "review"].map((x) => `<option>${x}</option>`).join("")}</select>
        <input id="fQ" type="search" placeholder="Search…" aria-label="Search"></div><div class="box" id="list"></div>`;
    },
    decisions() { return head("Decisions", "Each judged through the business and psychology lens") + `<div class="box">${rows(of("decision"))}</div>`; },
    agents() {
      return head("Agents") + `<div class="box"><table><thead><tr><th>Agent</th><th>Model</th><th class="hide-sm">Role</th><th>Entries</th><th>Last activity</th></tr></thead><tbody>${M.agents.map((a) => {
        const ev = events.filter((e) => e.agent === a.id);
        return `<tr><td>${esc(a.name)}</td><td class="mono">${esc(a.model)}</td><td class="muted hide-sm">${esc(a.role)}</td><td class="mono">${ev.length}</td><td class="muted">${ev[0] ? esc(ev[0].title) : "Not used yet"}</td></tr>`;
      }).join("")}</tbody></table></div>`;
    },
    code() {
      const sub = commits ? `From git history · generated ${fmt(G.generatedAt)} IST` : "";
      if (!commits) return head("Code") + `<div class="box empty">No commits yet. Run <code>node scripts/collect-git.mjs ../Incola .</code></div>`;
      return head("Code", sub) + G.repos.map((r) => `<h2>${esc(r.name)} <span class="muted">· ${r.commits.length} commits</span></h2><div class="box"><table><thead><tr><th>Commit</th><th>Time (IST)</th><th>Message</th><th>Files</th><th>Lines</th></tr></thead><tbody>${r.commits.map((c) =>
        `<tr><td class="mono">${esc(c.hash)}</td><td class="mono muted">${fmt(c.date)}</td><td>${esc(c.subject)}</td><td class="mono">${c.files.length}</td><td class="mono"><span style="color:var(--green)">+${c.insertions}</span> <span style="color:var(--accent)">−${c.deletions}</span></td></tr>`).join("")}</tbody></table></div>`).join("");
    },

    quality() {
      const c = [...(M.checks || [])].sort((a, b) => (b.ts > a.ts ? 1 : -1));
      if (!c.length) return head("Quality") + `<div class="box empty">No checks recorded yet.</div>`;
      const pass = c.filter((x) => x.result === "pass").length;
      return head("Quality", "Real results of builds, tests and reviews") +
        `<div class="box kpis"><div><b>${c.length}</b><span>Checks run</span></div><div><b>${pass}</b><span>Passed</span></div><div><b>${c.length - pass}</b><span>Failed / open</span></div><div><b>${esc(c[0].ts.slice(0, 10))}</b><span>Last run</span></div></div>
        <h2>All checks</h2><div class="box"><table><thead><tr><th>Time (IST)</th><th>Check</th><th>Result</th><th>Detail</th></tr></thead><tbody>${c.map((x) =>
        `<tr><td class="mono muted">${fmt(x.ts)}</td><td>${esc(x.name)}</td><td><span class="type ${x.result === "pass" ? "milestone" : "issue"}">${esc(x.result)}</span></td><td class="muted">${esc(x.detail || "")}</td></tr>`).join("")}</tbody></table></div>`;
    },
    phases() {
      return head("Phases") + `<div class="box">${phaseTable(M.phases)}</div>` + M.phases.filter((p) => p.deliverables.length).map((p) =>
        `<h2>${p.id} · ${esc(p.name)}</h2><div class="box"><ul class="checks">${p.deliverables.map((d) => `<li class="${d.done ? "done" : ""}">${esc(d.text)}</li>`).join("")}</ul></div>`).join("");
    },
  };

  function route() {
    const v = views[location.hash.slice(1)] ? location.hash.slice(1) : "overview";
    $("#view").innerHTML = views[v]();
    document.querySelectorAll("#nav a").forEach((a) => a.getAttribute("href") === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  }
  addEventListener("hashchange", route); route();

  const tip = $("#tip");
  document.addEventListener("mousemove", (ev) => {
    const t = ev.target.closest("[data-tip]");
    if (!t) return (tip.hidden = true);
    tip.textContent = t.dataset.tip; tip.hidden = false;
    tip.style.left = Math.min(ev.clientX + 12, innerWidth - 220) + "px"; tip.style.top = ev.clientY + 12 + "px";
  });
})();
