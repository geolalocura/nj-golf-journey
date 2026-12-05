(function () {
  const STORAGE_KEY = "nj_golf_tracker_v5";
  const S = String.fromCharCode(47);
  const P = "https:" + S + S;
  const L_CSS = P + "unpkg.com" + S + "leaflet@1.9.4" + S + "dist" + S + "leaflet.css";
  const L_JS = P + "unpkg.com" + S + "leaflet@1.9.4" + S + "dist" + S + "leaflet.js";
  const TILE_URL = P + "{s}.tile.openstreetmap.org" + S + "{z}" + S + "{x}" + S + "{y}.png";
  const MAPS_URL = P + "https://google.com" + S + "maps" + S + "search" + S + "?api=1&query=";

  let state = { profile: { name: "", manualStartHcp: "" }, courses: new Array() };
  let activeCourseId = null;
  let map = null;
  let markersLayer = null;

  function loadLeaflet(cb) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = L_CSS;
    document.head.appendChild(link);
    const script = document.createElement("script");
    script.src = L_JS;
    script.onload = cb;
    document.head.appendChild(script);
  }

  function injectStyles() {
    const st = document.createElement("style");
    st.textContent = `
      :root { --p:#1b5e20; --d:#103c14; --a:#2e7d32; --bg:#f4f7f5; --c:#fff; --t:#1c2520; --m:#5a6b61; --b:#dce5df; --pl:#e8f5e9; --err:#c62828; }
      * { box-sizing:border-box; margin:0; padding:0; }
      body { font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--t); line-height:1.45; }
      header { background:linear-gradient(135deg,var(--d),var(--p)); color:#fff; padding:20px 16px; }
      .wrap { max-width:1100px; margin:0 auto; padding:0 16px; }
      .htop { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; }
      .acts { display:flex; flex-wrap:wrap; gap:8px; }
      .btn { border:none; border-radius:8px; padding:8px 14px; font-size:0.85rem; font-weight:600; cursor:pointer; }
      .btn-l { background:rgba(255,255,255,0.2); color:#fff; border:1px solid rgba(255,255,255,0.35); }
      .btn-p { background:var(--p); color:#fff; }
      .btn-o { background:#fff; color:var(--p); border:1px solid var(--b); }
      .btn-d { background:#ffebee; color:var(--err); }
      .btn-sm { padding:5px 10px; font-size:0.8rem; }
      .sgrid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:14px; margin:18px 0; }
      .card { background:var(--c); border:1px solid var(--b); border-radius:12px; padding:16px; }
      .slbl { font-size:0.75rem; text-transform:uppercase; color:var(--m); font-weight:700; }
      .sval { font-size:1.6rem; font-weight:800; color:var(--d); margin:4px 0; }
      .ssub { font-size:0.82rem; color:var(--m); }
      .bar { width:100%; height:8px; background:#e2ebe5; border-radius:99px; overflow:hidden; margin-top:8px; }
      .fill { height:100%; background:var(--a); width:0%; transition:width 0.3s; }
      .prow { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px; }
      .flds { display:flex; flex-wrap:wrap; gap:12px; }
      .fg { display:flex; flex-direction:column; gap:4px; }
      .fg label { font-size:0.75rem; font-weight:600; color:var(--m); }
      input, select { border:1px solid var(--b); border-radius:8px; padding:7px 10px; font-size:0.88rem; background:#fff; color:var(--t); }
      #njMap { height:380px; width:100%; border-radius:12px; border:1px solid var(--b); margin-top:8px; z-index:1; }
      .leg { display:flex; gap:16px; font-size:0.82rem; color:var(--m); align-items:center; }
      .dot { display:inline-block; width:12px; height:12px; border-radius:50%; margin-right:5px; vertical-align:middle; }
      .flts { display:grid; grid-template-columns:2fr repeat(4,1fr); gap:10px; margin-bottom:12px; }
      @media(max-width:850px){ .flts{ grid-template-columns:1fr 1fr; } .flts input{ grid-column:1/-1; } }
      .clist { display:flex; flex-direction:column; gap:10px; padding-bottom:40px; }
      .ccard { background:#fff; border:1px solid var(--b); border-radius:12px; padding:14px 16px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; }
      .ccard.played { background:var(--pl); border-color:#a5d6a7; }
      .cmain { display:flex; align-items:flex-start; gap:12px; flex:1; min-width:250px; }
      .chk { width:24px; height:24px; border-radius:6px; border:2px solid var(--p); background:#fff; color:#fff; font-weight:800; cursor:pointer; flex-shrink:0; margin-top:2px; }
      .ccard.played .chk { background:var(--p); }
      .bdgs { display:flex; flex-wrap:wrap; gap:6px; margin:5px 0; }
      .bdg { font-size:0.72rem; font-weight:700; padding:2px 8px; border-radius:99px; background:#edf2ef; color:#36493e; }
      .b-reg { background:#e3f2fd; color:#0d47a1; }
      .b-typ { background:#fff8e1; color:#8d6e00; }
      .b-ply { background:var(--p); color:#fff; }
      .addr { font-size:0.82rem; color:var(--m); }
      .addr a { color:var(--p); font-weight:600; text-decoration:none; }
      .rsum { font-size:0.82rem; color:var(--d); font-weight:600; margin-top:4px; }
      .bd { position:fixed; inset:0; background:rgba(0,0,0,0.5); display:none; align-items:center; justify-content:center; padding:16px; z-index:999; }
      .bd.open { display:flex; }
      .mdl { background:#fff; border-radius:14px; max-width:540px; width:100%; max-height:90vh; overflow-y:auto; padding:20px; }
      .mhd { display:flex; justify-content:space-between; border-bottom:1px solid var(--b); padding-bottom:10px; margin-bottom:12px; }
      .rgrd { display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; background:var(--bg); padding:12px; border-radius:10px; margin-bottom:14px; }
      .full { grid-column:1/-1; }
      .ritm { border:1px solid var(--b); border-radius:8px; padding:10px; display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; font-size:0.85rem; }
    `;
    document.head.appendChild(st);
  }

  function el(tag, attrs, text) {
    const n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(k => {
        const val = Reflect.get(attrs, k);
        if (k === "className") n.className = val;
        else if (k === "onclick") n.onclick = val;
        else if (k === "oninput") n.oninput = val;
        else if (k === "onchange") n.onchange = val;
        else n.setAttribute(k, val);
      });
    }
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function cleanCourses() {
    const raw = typeof DEFAULT_COURSES !== "undefined" ? DEFAULT_COURSES : new Array();
    return raw.filter(c => c && c.name && !isNaN(c.id));
  }

  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const p = JSON.parse(saved);
        if (p && Array.isArray(p.courses) && p.courses.length > 0) {
          state = p;
          return;
        }
      } catch (e) {}
    }
    state.courses = JSON.parse(JSON.stringify(cleanCourses()));
    saveState();
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function buildUI() {
    const root = document.getElementById("app");
    root.innerHTML = "";
    const hdr = el("header");
    const hw = el("div", { className: "wrap htop" });
    const tb = el("div");
    tb.appendChild(el("h1", null, "⛳ NJ Public Golf Tracker"));
    tb.appendChild(el("p", null, "All 142 New Jersey public, county, municipal & daily-fee courses"));

    const ab = el("div", { className: "acts" });
    ab.appendChild(el("button", { className: "btn btn-l", onclick: exportCSV }, "📊 Export CSV"));
    ab.appendChild(el("button", { className: "btn btn-l", onclick: exportBackup }, "💾 Backup JSON"));
    const fi = el("input", { type: "file", accept: ".json", style: "display:none", onchange: importBackup });
    ab.appendChild(el("button", { className: "btn btn-l", onclick: () => fi.click() }, "⬆ Restore"));
    ab.appendChild(fi);
    hw.appendChild(tb);
    hw.appendChild(ab);
    hdr.appendChild(hw);
    root.appendChild(hdr);

    const main = el("main", { className: "wrap" });
    const sg = el("section", { className: "sgrid" });
    sg.innerHTML = `
      <div class="card"><div class="slbl">Courses Played</div><div class="sval" id="stPlayed">0 / 142</div><div class="ssub" id="stPct">0% completed</div><div class="bar"><div class="fill" id="stFill"></div></div></div>
      <div class="card"><div class="slbl">Current Handicap (Est.)</div><div class="sval" id="stHcp">—</div><div class="ssub" id="stBasis">Log scored rounds or set baseline</div></div>
      <div class="card"><div class="slbl">Handicap Trend</div><div class="sval" id="stTrend">—</div><div class="ssub" id="stStart">Starting: Not set</div></div>
      <div class="card"><div class="slbl">Best Round Logged</div><div class="sval" id="stBest">—</div><div class="ssub" id="stRounds">0 scored rounds logged</div></div>
    `;
    main.appendChild(sg);

    const pc = el("section", { className: "card prow" });
    const flds = el("div", { className: "flds" });
    const fg1 = el("div", { className: "fg" });
    fg1.appendChild(el("label", null, "Golfer Name"));
    fg1.appendChild(el("input", { type: "text", id: "gName", placeholder: "e.g., Giovanny", value: state.profile.name || "", oninput: saveProfile }));
    const fg2 = el("div", { className: "fg" });
    fg2.appendChild(el("label", null, "Starting Handicap (Optional)"));
    fg2.appendChild(el("input", { type: "number", step: "0.1", id: "gHcp", placeholder: "e.g., 14.5", value: state.profile.manualStartHcp || "", oninput: saveProfile }));
    flds.appendChild(fg1);
    flds.appendChild(fg2);

    const mb = el("div", { className: "acts" });
    mb.appendChild(el("button", { className: "btn btn-o btn-sm", onclick: resetFriendMode }, "👥 Friend Mode: Start at 0/142"));
    mb.appendChild(el("button", { className: "btn btn-o btn-sm", onclick: restoreOriginal }, "↺ Restore Original 24"));
    pc.appendChild(flds);
    pc.appendChild(mb);
    main.appendChild(pc);

