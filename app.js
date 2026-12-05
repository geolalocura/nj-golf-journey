(function () {
  const STORAGE_KEY = "nj_golf_tracker_v3";
  const PROTO = "https:" + "//";
  const L_CSS = PROTO + "https://unpkg.com";
  const L_JS = PROTO + "https://unpkg.com";
  const TILE_URL = PROTO + "tile.openstreetmap.org/{z}/{x}/{y}.png";
  const MAPS_URL = PROTO + "https://google.com";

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
    return raw.filter(c => c && c.name && !isNaN(c.id) && !String(c.name).includes("..."));
  }

  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const p = JSON.parse(saved);
        if (p && Array.isArray(p.courses) && p.courses.length > 0) { state = p; return; }
      } catch (e) {}
    }
    state.courses = JSON.parse(JSON.stringify(cleanCourses()));
    saveState();
  }

  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function buildUI() {
    const root = document.getElementById("app");
    root.innerHTML = "";
    const hdr = el("header");
    const hw = el("div", { className: "wrap htop" });
    const tb = el("div");
    tb.appendChild(el("h1", null, "⛳ NJ Public Golf Tracker"));
    tb.appendChild(el("p", null, "New Jersey public, county, municipal & daily-fee courses"));

    const ab = el("div", { className: "acts" });
    ab.appendChild(el("button", { className: "btn btn-l", onclick: exportCSV }, "📊 Export CSV"));
    ab.appendChild(el("button", { className: "btn btn-l", onclick: exportBackup }, "💾 Backup JSON"));
    const fi = el("input", { type: "file", accept: ".json", style: "display:none", onchange: importBackup });
    ab.appendChild(el("button", { className: "btn btn-l", onclick: () => fi.click() }, "⬆ Restore"));
    ab.appendChild(fi);
    hw.appendChild(tb); hw.appendChild(ab); hdr.appendChild(hw); root.appendChild(hdr);

    const main = el("main", { className: "wrap" });
    const sg = el("section", { className: "sgrid" });
    sg.innerHTML = `
      <div class="card"><div class="slbl">Courses Played</div><div class="sval" id="stPlayed">0 / 0</div><div class="ssub" id="stPct">0% completed</div><div class="bar"><div class="fill" id="stFill"></div></div></div>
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
    flds.appendChild(fg1); flds.appendChild(fg2);
    const mb = el("div", { className: "acts" });
    mb.appendChild(el("button", { className: "btn btn-o btn-sm", onclick: resetFriendMode }, "👥 Friend Mode: Start at 0"));
    mb.appendChild(el("button", { className: "btn btn-o btn-sm", onclick: restoreOriginal }, "↺ Restore Original"));
    pc.appendChild(flds); pc.appendChild(mb); main.appendChild(pc);
    const mw = el("section", { className: "card", style: "margin-bottom:16px;" });
    const lg = el("div", { className: "leg" });
    lg.innerHTML = `<strong>Interactive NJ Map:</strong><span><i class="dot" style="background:#2e7d32;"></i>Played Course</span><span><i class="dot" style="background:#78909c;"></i>Unplayed Course</span>`;
    mw.appendChild(lg); mw.appendChild(el("div", { id: "njMap" })); main.appendChild(mw);

    const fc = el("section", { className: "card flts" });
    fc.appendChild(el("input", { type: "text", id: "fSearch", placeholder: "Search course, city, or address...", oninput: refreshAll }));
    const rSel = el("select", { id: "fRegion", onchange: refreshAll });
    new Array("ALL|All Regions", "Northern NJ|Northern NJ", "Central NJ|Central NJ", "Southern & Shore NJ|Southern & Shore NJ").forEach(x => {
      const p = x.split("|"); rSel.appendChild(el("option", { value: p.at(0) }, p.at(1)));
    });
    fc.appendChild(rSel);

    const cSel = el("select", { id: "fCounty", onchange: refreshAll });
    cSel.appendChild(el("option", { value: "ALL" }, "All Counties"));
    Array.from(new Set(state.courses.map(c => c.county))).sort().forEach(c => cSel.appendChild(el("option", { value: c }, c + " County")));
    fc.appendChild(cSel);

    const tSel = el("select", { id: "fType", onchange: refreshAll });
    new Array("ALL|All Facility Types", "County|County", "Municipal|Municipal", "Daily-Fee|Daily-Fee", "State|State").forEach(x => {
      const p = x.split("|"); tSel.appendChild(el("option", { value: p.at(0) }, p.at(1)));
    });
    fc.appendChild(tSel);

    const sSel = el("select", { id: "fStatus", onchange: refreshAll });
    new Array("ALL|All Courses", "PLAYED|Played Only", "UNPLAYED|Unplayed Only").forEach(x => {
      const p = x.split("|"); sSel.appendChild(el("option", { value: p.at(0) }, p.at(1)));
    });
    fc.appendChild(sSel);
    main.appendChild(fc);

    main.appendChild(el("div", { id: "resMeta", style: "font-size:0.85rem;color:var(--m);margin-bottom:10px;" }));
    main.appendChild(el("section", { className: "clist", id: "courseList" }));
    root.appendChild(main);
    buildModal(root);
  }
  function buildModal(root) {
    const bd = el("div", { className: "bd", id: "rModal", onclick: e => { if (e.target === bd) closeModal(); } });
    const mdl = el("div", { className: "mdl" });
    const hd = el("div", { className: "mhd" });
    const hi = el("div");
    hi.appendChild(el("h2", { id: "mTitle" }, "Course Name"));
    hi.appendChild(el("div", { id: "mSub", style: "font-size:0.82rem;color:var(--m);" }));
    hd.appendChild(hi);
    hd.appendChild(el("button", { className: "btn btn-o btn-sm", onclick: closeModal }, "✕"));
    mdl.appendChild(hd);

    const gr = el("div", { className: "rgrd" });
    const d1 = el("div", { className: "fg" }); d1.appendChild(el("label", null, "Date Played")); d1.appendChild(el("input", { type: "date", id: "rDate" }));
    const d2 = el("div", { className: "fg" }); d2.appendChild(el("label", null, "Score (Optional)")); d2.appendChild(el("input", { type: "number", id: "rScore", placeholder: "e.g., 86" }));
    const d3 = el("div", { className: "fg" }); d3.appendChild(el("label", null, "Course Par")); d3.appendChild(el("input", { type: "number", id: "rPar", value: "72" }));
    const d4 = el("div", { className: "fg full" }); d4.appendChild(el("label", null, "Notes")); d4.appendChild(el("input", { type: "text", id: "rNotes", placeholder: "Weather, companions, highlights..." }));
    const d5 = el("div", { className: "full", style: "text-align:right;" }); d5.appendChild(el("button", { className: "btn btn-p", onclick: addRound }, "+ Save Round"));
    gr.appendChild(d1); gr.appendChild(d2); gr.appendChild(d3); gr.appendChild(d4); gr.appendChild(d5);
    mdl.appendChild(gr);
    mdl.appendChild(el("h3", { id: "mCount", style: "font-size:0.95rem;margin-bottom:8px;" }, "Logged Rounds"));
    mdl.appendChild(el("div", { id: "mList" }));
    bd.appendChild(mdl); root.appendChild(bd);
  }

  function initMap() {
    if (!window.L) return;
    map = L.map("njMap").setView(L.latLng(40.15, -74.55), 8);
    L.tileLayer(TILE_URL, { attribution: "© OpenStreetMap" }).addTo(map);
    markersLayer = L.layerGroup().addTo(map);
    updateMapMarkers(getFiltered());
  }

  function updateMapMarkers(list) {
    if (!map || !markersLayer || !window.L) return;
    markersLayer.clearLayers();
    list.forEach(c => {
      if (!c.lat || !c.lng) return;
      const m = L.circleMarker(L.latLng(c.lat, c.lng), {
        radius: c.played ? 7 : 5, fillColor: c.played ? "#2e7d32" : "#78909c", color: "#fff", weight: 1.5, fillOpacity: 0.9
      });
      m.bindPopup(`<strong>${c.name}</strong><br>${c.county} County • ${c.type}<br>Status: <b>${c.played ? "Played ✓" : "Unplayed"}</b>`);
      m.addTo(markersLayer);
    });
  }
  function getFiltered() {
    const q = (document.getElementById("fSearch")?.value || "").trim().toLowerCase();
    const reg = document.getElementById("fRegion")?.value || "ALL";
    const cty = document.getElementById("fCounty")?.value || "ALL";
    const typ = document.getElementById("fType")?.value || "ALL";
    const st = document.getElementById("fStatus")?.value || "ALL";
    return state.courses.filter(c => {
      if (reg !== "ALL" && c.region !== reg) return false;
      if (cty !== "ALL" && c.county !== cty) return false;
      if (typ !== "ALL" && c.type !== typ) return false;
      if (st === "PLAYED" && !c.played) return false;
      if (st === "UNPLAYED" && c.played) return false;
      if (q && !`${c.name} ${c.county} ${c.address}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function updateDashboard() {
    const tot = state.courses.length;
    const ply = state.courses.filter(c => c.played).length;
    const pct = tot ? ((ply / tot) * 100).toFixed(1) : "0.0";
    document.getElementById("stPlayed").textContent = `${ply} / ${tot}`;
    document.getElementById("stPct").textContent = `${pct}% of New Jersey completed`;
    document.getElementById("stFill").style.width = `${pct}%`;

    const sc = new Array();
    state.courses.forEach(c => (c.rounds || new Array()).forEach(r => {
      if (r.score !== null && r.score !== "" && !isNaN(Number(r.score))) {
        sc.push({ date: r.date || "1970-01-01", score: Number(r.score), diff: Number(r.score) - (Number(r.par) || 72) });
      }
    }));
    sc.sort((a, b) => a.date.localeCompare(b.date));
    const man = state.profile.manualStartHcp !== "" && !isNaN(Number(state.profile.manualStartHcp)) ? Number(state.profile.manualStartHcp) : null;
    if (sc.length === 0) {
      document.getElementById("stHcp").textContent = man !== null ? man.toFixed(1) : "—";
      document.getElementById("stBasis").textContent = manual !== null ? "Using manual baseline" : "Log scored rounds or set baseline";
      document.getElementById("stTrend").textContent = "—";
      document.getElementById("stStart").textContent = man !== null ? `Starting: ${man.toFixed(1)}` : "Starting: Not set";
      document.getElementById("stBest").textContent = "—";
      document.getElementById("stRounds").textContent = "0 scored rounds logged";
      return;
    }
    const rec = sc.slice(-20);
    const diffs = rec.map(r => r.diff).sort((a, b) => a - b);
    const take = Math.max(1, Math.min(8, Math.ceil(rec.length * 0.4)));
    const cur = Number((diffs.slice(0, take).reduce((s, d) => s + d, 0) / take).toFixed(1));
    const start = man !== null ? man : Number(sc.at(0).diff.toFixed(1));
    const dlt = Number((cur - start).toFixed(1));
    document.getElementById("stHcp").textContent = cur > 0 ? `+${cur.toFixed(1)}` : cur.toFixed(1);
    document.getElementById("stBasis").textContent = `Best ${take} of last ${rec.length} round(s) vs Par`;
    document.getElementById("stTrend").textContent = dlt < 0 ? `${dlt.toFixed(1)} (Improving)` : (dlt > 0 ? `+${dlt.toFixed(1)}` : "0.0 (Even)");
    document.getElementById("stStart").textContent = `Starting: ${start > 0 ? "+" + start.toFixed(1) : start.toFixed(1)}`;
    document.getElementById("stBest").textContent = Math.min.apply(null, sc.map(r => r.score));
    document.getElementById("stRounds").textContent = `${sc.length} scored round(s) logged`;
  }
  function renderCourses(list) {
    document.getElementById("resMeta").textContent = `Showing ${list.length} of ${state.courses.length} courses`;
    const box = document.getElementById("courseList");
    box.innerHTML = "";
    list.forEach(c => {
      const card = el("article", { className: "ccard" + (c.played ? " played" : "") });
      const main = el("div", { className: "cmain" });
      const chk = el("button", { className: "chk", onclick: () => { c.played = !c.played; saveState(); refreshAll(); } }, c.played ? "✓" : "");
      const info = el("div");
      info.appendChild(el("h3", null, c.name));
      const bdgs = el("div", { className: "bdgs" });
      bdgs.appendChild(el("span", { className: "bdg" }, c.county + " County"));
      bdgs.appendChild(el("span", { className: "bdg b-reg" }, c.region));
      bdgs.appendChild(el("span", { className: "bdg b-typ" }, c.type));
      if (c.played) bdgs.appendChild(el("span", { className: "bdg b-ply" }, "Played"));
      info.appendChild(bdgs);
      const addr = el("div", { className: "addr" });
      addr.appendChild(document.createTextNode(c.address + " • "));
      addr.appendChild(el("a", { href: MAPS_URL + encodeURIComponent(c.name + " " + c.address), target: "_blank", rel: "noopener" }, "Directions ↗"));
      info.appendChild(addr);
      const rds = c.rounds || new Array();
      if (rds.length > 0) {
        const last = rds.at(rds.length - 1);
        const sc = last.score ? ` • Score: ${last.score} (Par ${last.par || 72})` : "";
        info.appendChild(el("div", { className: "rsum" }, `📅 ${last.date || "Played"}${sc} (${rds.length} round${rds.length > 1 ? "s" : ""})`));
      }
      main.appendChild(chk); main.appendChild(info);
      const act = el("div");
      act.appendChild(el("button", { className: "btn btn-o btn-sm", onclick: () => openModal(c.id) }, `📝 Rounds (${rds.length})`));
      card.appendChild(main); card.appendChild(act); box.appendChild(card);
    });
  }

  function refreshAll() { const f = getFiltered(); updateDashboard(); renderCourses(f); updateMapMarkers(f); }
  function saveProfile() { state.profile.name = document.getElementById("gName").value; state.profile.manualStartHcp = document.getElementById("gHcp").value; saveState(); updateDashboard(); }
  function openModal(id) {
    activeCourseId = id;
    const c = state.courses.find(x => x.id === id);
    if (!c) return;
    document.getElementById("mTitle").textContent = c.name;
    document.getElementById("mSub").textContent = `${c.county} County • ${c.address}`;
    document.getElementById("rDate").value = new Date().toISOString().split("T").at(0);
    document.getElementById("rScore").value = "";
    document.getElementById("rPar").value = c.name.includes("Par 3") ? "27" : "72";
    document.getElementById("rNotes").value = "";
    renderModalRounds();
    document.getElementById("rModal").classList.add("open");
  }
  function closeModal() { document.getElementById("rModal").classList.remove("open"); activeCourseId = null; }
  function addRound() {
    const c = state.courses.find(x => x.id === activeCourseId);
    if (!c) return;
    if (!c.rounds) c.rounds = new Array();
    const sc = document.getElementById("rScore").value;
    c.rounds.push({ date: document.getElementById("rDate").value || "", score: sc !== "" ? Number(sc) : null, par: Number(document.getElementById("rPar").value) || 72, notes: document.getElementById("rNotes").value.trim() });
    c.played = true; saveState(); refreshAll(); renderModalRounds();
    document.getElementById("rScore").value = ""; document.getElementById("rNotes").value = "";
  }
  function renderModalRounds() {
    const c = state.courses.find(x => x.id === activeCourseId);
    const rds = c?.rounds || new Array();
    document.getElementById("mCount").textContent = `Logged Rounds (${rds.length})`;
    const box = document.getElementById("mList"); box.innerHTML = "";
    rds.forEach((r, idx) => {
      const row = el("div", { className: "ritm" });
      const txt = el("div");
      const sc = r.score !== null ? `Score: ${r.score} (Par ${r.par || 72})` : "Played (No score)";
      txt.appendChild(el("div", { style: "font-weight:600;" }, `📅 ${r.date || "No date"} • ${sc}`));
      if (r.notes) txt.appendChild(el("div", null, "📝 " + r.notes));
      row.appendChild(txt);
      row.appendChild(el("button", { className: "btn btn-d btn-sm", onclick: () => { c.rounds.splice(idx, 1); saveState(); refreshAll(); renderModalRounds(); } }, "Delete"));
      box.appendChild(row);
    });
  }
  function resetFriendMode() {
    if (!confirm("Start fresh at 0 played courses?")) return;
    state.profile = { name: "", manualStartHcp: "" };
    state.courses = JSON.parse(JSON.stringify(cleanCourses())).map(c => ({ ...c, played: false, rounds: new Array() }));
    document.getElementById("gName").value = ""; document.getElementById("gHcp").value = "";
    saveState(); refreshAll();
  }
  function restoreOriginal() {
    if (!confirm("Restore original played courses?")) return;
    state.courses = JSON.parse(JSON.stringify(cleanCourses()));
    saveState(); refreshAll();
  }
  function exportCSV() {
    const rows = new Array("Course,County,Region,Type,Played,Date,Score,Par,Notes");
    state.courses.forEach(c => {
      const rds = c.rounds || new Array();
      if (rds.length === 0) rows.push(`"${c.name}","${c.county}","${c.region}","${c.type}",${c.played ? "Yes" : "No"},,,,`);
      else rds.forEach(r => rows.push(`"${c.name}","${c.county}","${c.region}","${c.type}",Yes,"${r.date || ""}",${r.score ?? ""},${r.par || 72},"${(r.notes || "").replace(/"/g, '""')}"`));
    });
    dl(rows.join("\n"), "nj-golf-tracker.csv", "text/csv");
  }
  function exportBackup() { dl(JSON.stringify(state, null, 2), "nj-golf-backup.json", "application/json"); }
  function importBackup(e) {
    const f = e.target.files.item(0); if (!f) return;
    const rd = new FileReader();
    rd.onload = ev => {
      try {
        const p = JSON.parse(ev.target.result);
        if (p && Array.isArray(p.courses)) { state = p; document.getElementById("gName").value = state.profile?.name || ""; document.getElementById("gHcp").value = state.profile?.manualStartHcp || ""; saveState(); refreshAll(); alert("Backup restored!"); }
      } catch (err) { alert("Invalid backup file."); }
    };
    rd.readAsText(f);
  }
  function dl(content, name, mime) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(new Array(content), { type: mime })); a.download = name; a.click(); }
  injectStyles(); loadState(); buildUI(); refreshAll(); loadLeaflet(initMap);
})();
