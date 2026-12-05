(function () {
  const STORAGE_KEY = "nj_golf_tracker_v2";
  const L_CSS = "https://" + "https://unpkg.com";
  const L_JS = "https://" + "https://unpkg.com";

  let state = {
    profile: { name: "", manualStartHcp: "" },
    courses: new Array()
  };
  let activeCourseId = null;
  let map = null;
  let markersLayer = null;

  function loadLeaflet(callback) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = L_CSS;
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = L_JS;
    script.onload = callback;
    document.head.appendChild(script);
  }

  function injectStyles() {
    const style = document.createElement("style");
    style.textContent = `
      :root { --primary:#1b5e20; --dark:#103c14; --accent:#2e7d32; --gold:#c68400; --bg:#f4f7f5; --card:#fff; --text:#1c2520; --muted:#5a6b61; --border:#dce5df; --played:#e8f5e9; --danger:#c62828; }
      * { box-sizing:border-box; margin:0; padding:0; }
      body { font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--text); line-height:1.45; }
      header { background:linear-gradient(135deg,var(--dark),var(--primary)); color:#fff; padding:20px 16px; box-shadow:0 2px 10px rgba(0,0,0,0.12); }
      .container { max-width:1100px; margin:0 auto; padding:0 16px; }
      .header-top { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; }
      .header-top h1 { font-size:1.5rem; font-weight:700; }
      .header-top p { font-size:0.9rem; opacity:0.9; margin-top:2px; }
      .actions { display:flex; flex-wrap:wrap; gap:8px; }
      .btn { border:none; border-radius:8px; padding:8px 14px; font-size:0.85rem; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:6px; }
      .btn-light { background:rgba(255,255,255,0.18); color:#fff; border:1px solid rgba(255,255,255,0.3); }
      .btn-primary { background:var(--primary); color:#fff; }
      .btn-outline { background:#fff; color:var(--primary); border:1px solid var(--border); }
      .btn-danger { background:#ffebee; color:var(--danger); }
      .btn-sm { padding:5px 10px; font-size:0.8rem; }
      .stats-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:14px; margin:18px 0; }
      .card { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:16px; box-shadow:0 1px 3px rgba(0,0,0,0.04); }
      .stat-label { font-size:0.75rem; text-transform:uppercase; letter-spacing:0.04em; color:var(--muted); font-weight:700; }
      .stat-val { font-size:1.6rem; font-weight:800; color:var(--dark); margin:4px 0; }
      .stat-sub { font-size:0.82rem; color:var(--muted); }
      .bar { width:100%; height:8px; background:#e2ebe5; border-radius:99px; overflow:hidden; margin-top:8px; }
      .fill { height:100%; background:var(--accent); width:0%; transition:width 0.3s; }
      .profile-row { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px; }
      .fields { display:flex; flex-wrap:wrap; gap:12px; }
      .fg { display:flex; flex-direction:column; gap:4px; }
      .fg label { font-size:0.75rem; font-weight:600; color:var(--muted); }
      input, select { border:1px solid var(--border); border-radius:8px; padding:7px 10px; font-size:0.88rem; background:#fff; color:var(--text); }
      #njMap { height:380px; width:100%; border-radius:12px; border:1px solid var(--border); margin-bottom:16px; z-index:1; }
      .map-legend { display:flex; gap:16px; font-size:0.82rem; color:var(--muted); margin-bottom:10px; align-items:center; }
      .dot { display:inline-block; width:12px; height:12px; border-radius:50%; margin-right:5px; vertical-align:middle; }
      .filters { display:grid; grid-template-columns:2fr repeat(4,1fr); gap:10px; margin-bottom:12px; }
      @media(max-width:850px){ .filters{ grid-template-columns:1fr 1fr; } .filters input{ grid-column:1/-1; } }
      .course-list { display:flex; flex-direction:column; gap:10px; padding-bottom:40px; }
      .course-card { background:#fff; border:1px solid var(--border); border-radius:12px; padding:14px 16px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; }
      .course-card.played { background:var(--played); border-color:#a5d6a7; }
      .course-main { display:flex; align-items:flex-start; gap:12px; flex:1; min-width:250px; }
      .chk { width:24px; height:24px; border-radius:6px; border:2px solid var(--primary); background:#fff; color:#fff; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0; margin-top:2px; }
      .course-card.played .chk { background:var(--primary); }
      .badges { display:flex; flex-wrap:wrap; gap:6px; margin:5px 0; }
      .badge { font-size:0.72rem; font-weight:700; padding:2px 8px; border-radius:99px; background:#edf2ef; color:#36493e; }
      .b-reg { background:#e3f2fd; color:#0d47a1; }
      .b-type { background:#fff8e1; color:#8d6e00; }
      .b-play { background:var(--primary); color:#fff; }
      .addr { font-size:0.82rem; color:var(--muted); }
      .addr a { color:var(--primary); font-weight:600; text-decoration:none; }
      .r-sum { font-size:0.82rem; color:var(--dark); font-weight:600; margin-top:4px; }
      .backdrop { position:fixed; inset:0; background:rgba(0,0,0,0.5); display:none; align-items:center; justify-content:center; padding:16px; z-index:999; }
      .backdrop.open { display:flex; }
      .modal { background:#fff; border-radius:14px; max-width:540px; width:100%; max-height:90vh; overflow-y:auto; padding:20px; }
      .m-head { display:flex; justify-content:space-between; border-bottom:1px solid var(--border); padding-bottom:10px; margin-bottom:12px; }
      .r-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; background:var(--bg); padding:12px; border-radius:10px; margin-bottom:14px; }
      .full { grid-column:1/-1; }
      .r-item { border:1px solid var(--border); border-radius:8px; padding:10px; display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; font-size:0.85rem; }
    `;
    document.head.appendChild(style);
  }

  function el(tag, attrs, text) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(k => {
        if (k === "className") node.className = attrs.className;
        else if (k === "onclick") node.onclick = attrs.onclick;
        else if (k === "oninput") node.oninput = attrs.oninput;
        else if (k === "onchange") node.onchange = attrs.onchange;
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        state = JSON.parse(saved);
        return;
      } catch (e) {}
    }
    state.courses = JSON.parse(JSON.stringify(DEFAULT_COURSES));
    saveState();
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function buildUI() {
    const root = document.getElementById("app");
    root.innerHTML = "";

    const header = el("header");
    const hWrap = el("div", { className: "container header-top" });
    const titleBox = el("div");
    titleBox.appendChild(el("h1", null, "⛳ NJ Public Golf Tracker"));
    titleBox.appendChild(el("p", null, "All 142 New Jersey public, county, municipal & daily-fee courses"));

    const actBox = el("div", { className: "actions" });
    actBox.appendChild(el("button", { className: "btn btn-light", onclick: exportCSV }, "📊 Export CSV"));
    actBox.appendChild(el("button", { className: "btn btn-light", onclick: exportBackup }, "💾 Backup JSON"));
    const fileInp = el("input", { type: "file", accept: ".json", style: "display:none", onchange: importBackup });
    actBox.appendChild(el("button", { className: "btn btn-light", onclick: () => fileInp.click() }, "⬆ Restore"));
    actBox.appendChild(fileInp);

    hWrap.appendChild(titleBox);
    hWrap.appendChild(actBox);
    header.appendChild(hWrap);
    root.appendChild(header);

    const main = el("main", { className: "container" });

    const statsGrid = el("section", { className: "stats-grid" });
    statsGrid.innerHTML = `
      <div class="card"><div class="stat-label">Courses Played</div><div class="stat-val" id="stPlayed">24 / 142</div><div class="stat-sub" id="stPct">16.9% completed</div><div class="bar"><div class="fill" id="stFill"></div></div></div>
      <div class="card"><div class="stat-label">Current Handicap (Est.)</div><div class="stat-val" id="stHcp">—</div><div class="stat-sub" id="stBasis">Log scored rounds or set baseline</div></div>
      <div class="card"><div class="stat-label">Handicap Trend</div><div class="stat-val" id="stTrend">—</div><div class="stat-sub" id="stStart">Starting: Not set</div></div>
      <div class="card"><div class="stat-label">Best Round Logged</div><div class="stat-val" id="stBest">—</div><div class="stat-sub" id="stRounds">0 scored rounds logged</div></div>
    `;
    main.appendChild(statsGrid);

    const profCard = el("section", { className: "card profile-row" });
    const fields = el("div", { className: "fields" });

    const fg1 = el("div", { className: "fg" });
    fg1.appendChild(el("label", null, "Golfer Name"));
    const nameInp = el("input", { type: "text", id: "gName", placeholder: "e.g., Giovanny", value: state.profile.name || "", oninput: saveProfile });
    fg1.appendChild(nameInp);

    const fg2 = el("div", { className: "fg" });
    fg2.appendChild(el("label", null, "Starting Handicap (Optional)"));
    const hcpInp = el("input", { type: "number", step: "0.1", id: "gHcp", placeholder: "e.g., 14.5", value: state.profile.manualStartHcp || "", oninput: saveProfile });
