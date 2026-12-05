(function () {
  const KEY = "nj_golf_tracker_v6";
  const P = "https:" + "//";
  const L_CSS = P + "https://unpkg.com";
  const L_JS = P + "https://unpkg.com";
  const TILE = P + "{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  const GMAP = P + "https://google.com";

  let state = { profile: { name: "", hcp: "" }, courses: new Array() };
  let activeId = null, map = null, layer = null;

  function el(tag, props, txt) {
    const n = document.createElement(tag);
    if (props) Object.keys(props).forEach(k => {
      const v = Reflect.get(props, k);
      if (k === "cls") n.className = v;
      else if (k.startsWith("on")) Reflect.set(n, k, v);
      else n.setAttribute(k, v);
    });
    if (txt !== undefined) n.textContent = txt;
    return n;
  }

  function clean() {
    const raw = typeof DEFAULT_COURSES !== "undefined" ? DEFAULT_COURSES : new Array();
    return raw.filter(c => c && c.name && !isNaN(c.id));
  }

  function load() {
    try {
      const p = JSON.parse(localStorage.getItem(KEY) || "null");
      if (p && Array.isArray(p.courses) && p.courses.length) { state = p; return; }
    } catch (e) {}
    state.courses = JSON.parse(JSON.stringify(clean()));
    save();
  }

  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

  function style() {
    const s = document.createElement("style");
    s.textContent = `
      :root{--p:#1b5e20;--d:#103c14;--a:#2e7d32;--bg:#f4f7f5;--c:#fff;--t:#1c2520;--m:#5a6b61;--b:#dce5df;--pl:#e8f5e9;--er:#c62828}
      *{box-sizing:border-box;margin:0;padding:0}
      body{font-family:system-ui,-apple-system,sans-serif;background:var(--bg);color:var(--t);line-height:1.45}
      header{background:linear-gradient(135deg,var(--d),var(--p));color:#fff;padding:18px 16px}
      .wrap{max-width:1100px;margin:0 auto;padding:0 16px}
      .row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px}
      .btn{border:none;border-radius:8px;padding:8px 13px;font-size:.84rem;font-weight:600;cursor:pointer}
      .bl{background:rgba(255,255,255,.2);color:#fff;border:1px solid rgba(255,255,255,.35)}
      .bp{background:var(--p);color:#fff}.bo{background:#fff;color:var(--p);border:1px solid var(--b)}
      .bd{background:#ffebee;color:var(--er)}.sm{padding:5px 10px;font-size:.8rem}
      .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin:16px 0}
      .card{background:var(--c);border:1px solid var(--b);border-radius:12px;padding:14px}
      .lbl{font-size:.73rem;text-transform:uppercase;color:var(--m);font-weight:700}
      .val{font-size:1.55rem;font-weight:800;color:var(--d);margin:3px 0}
      .sub{font-size:.8rem;color:var(--m)}
      .bar{width:100%;height:8px;background:#e2ebe5;border-radius:99px;overflow:hidden;margin-top:6px}
      .fill{height:100%;background:var(--a);width:0%;transition:width .3s}
      .fg{display:flex;flex-direction:column;gap:3px}
      .fg label{font-size:.74rem;font-weight:600;color:var(--m)}
      input,select{border:1px solid var(--b);border-radius:8px;padding:7px 10px;font-size:.86rem;background:#fff}
      #njMap{height:360px;width:100%;border-radius:10px;border:1px solid var(--b);margin-top:8px;z-index:1}
      .dot{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:5px}
      .flts{display:grid;grid-template-columns:2fr repeat(4,1fr);gap:8px;margin-bottom:10px}
      @media(max-width:850px){.flts{grid-template-columns:1fr 1fr}.flts input{grid-column:1/-1}}
      .cc{background:#fff;border:1px solid var(--b);border-radius:12px;padding:13px 15px;margin-bottom:9px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px}
      .cc.pl{background:var(--pl);border-color:#a5d6a7}
      .cm{display:flex;align-items:flex-start;gap:11px;flex:1;min-width:240px}
      .chk{width:24px;height:24px;border-radius:6px;border:2px solid var(--p);background:#fff;color:#fff;font-weight:800;cursor:pointer;flex-shrink:0;margin-top:2px}
      .cc.pl .chk{background:var(--p)}
      .bdg{display:inline-block;font-size:.72rem;font-weight:700;padding:2px 8px;border-radius:99px;background:#edf2ef;color:#36493e;margin:4px 5px 4px 0}
      .b1{background:#e3f2fd;color:#0d47a1}.b2{background:#fff8e1;color:#8d6e00}.b3{background:var(--p);color:#fff}
      .adr{font-size:.81rem;color:var(--m)}.adr a{color:var(--p);font-weight:600;text-decoration:none}
      .bk{position:fixed;inset:0;background:rgba(0,0,0,.5);display:none;align-items:center;justify-content:center;padding:16px;z-index:999}
      .bk.open{display:flex}
      .md{background:#fff;border-radius:14px;max-width:520px;width:100%;max-height:90vh;overflow-y:auto;padding:18px}
      .rg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;background:var(--bg);padding:10px;border-radius:10px;margin:12px 0}
      .full{grid-column:1/-1}
      .ri{border:1px solid var(--b);border-radius:8px;padding:9px;display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;font-size:.84rem}
    `;
    document.head.appendChild(s);
  }

  function ui() {
    const root = document.getElementById("app");
    root.innerHTML = "";
    const hdr = el("header");
    const hw = el("div", { cls: "wrap row" });
    const tb = el("div");
    tb.appendChild(el("h1", null, "⛳ NJ Public Golf Tracker"));
    tb.appendChild(el("p", { style: "font-size:.88rem;opacity:.9" }, "All 142 New Jersey public, county, municipal & daily-fee courses"));
    const ab = el("div", { cls: "row" });
    ab.appendChild(el("button", { cls: "btn bl", onclick: csv }, "📊 Export CSV"));
    ab.appendChild(el("button", { cls: "btn bl", onclick: backup }, "💾 Backup JSON"));
    const fi = el("input", { type: "file", accept: ".json", style: "display:none", onchange: restore });
    ab.appendChild(el("button", { cls: "btn bl", onclick: () => fi.click() }, "⬆ Restore"));
    ab.appendChild(fi);
    hw.appendChild(tb); hw.appendChild(ab); hdr.appendChild(hw); root.appendChild(hdr);

    const main = el("main", { cls: "wrap" });
    const sg = el("section", { cls: "grid" });
    sg.innerHTML = `
      <div class="card"><div class="lbl">Courses Played</div><div class="val" id="stP">0 / 142</div><div class="sub" id="stPct">0% completed</div><div class="bar"><div class="fill" id="stF"></div></div></div>
      <div class="card"><div class="lbl">Current Handicap (Est.)</div><div class="val" id="stH">—</div><div class="sub" id="stB">Log scored rounds or set baseline</div></div>
      <div class="card"><div class="lbl">Handicap Trend</div><div class="val" id="stT">—</div><div class="sub" id="stS">Starting: Not set</div></div>
      <div class="card"><div class="lbl">Best Round Logged</div><div class="val" id="stBest">—</div><div class="sub" id="stR">0 scored rounds logged</div></div>`;
    main.appendChild(sg);

    const pc = el("section", { cls: "card row", style: "margin-bottom:14px" });
    const fl = el("div", { cls: "row" });
    const g1 = el("div", { cls: "fg" }); g1.appendChild(el("label", null, "Golfer Name"));
    g1.appendChild(el("input", { type: "text", id: "gN", placeholder: "e.g., Giovanny", value: state.profile.name || "", oninput: saveProf }));
    const g2 = el("div", { cls: "fg" }); g2.appendChild(el("label", null, "Starting Handicap (Optional)"));
    g2.appendChild(el("input", { type: "number", step: "0.1", id: "gH", placeholder: "e.g., 14.5", value: state.profile.hcp || "", oninput: saveProf }));
    fl.appendChild(g1); fl.appendChild(g2);
    const mb = el("div", { cls: "row" });
    mb.appendChild(el("button", { cls: "btn bo sm", onclick: friendMode }, "👥 Friend Mode: Start at 0/142"));
    mb.appendChild(el("button", { cls: "btn bo sm", onclick: restore24 }, "↺ Restore Original 24"));
    pc.appendChild(fl); pc.appendChild(mb); main.appendChild(pc);

    const mw = el("section", { cls: "card", style: "margin-bottom:14px" });
    const lg = el("div", { style: "font-size:.82rem;color:var(--m)" });
    lg.innerHTML = `<strong>Interactive NJ Map:</strong> &nbsp;<i class="dot" style="background:#2e7d32"></i>Played &nbsp;&nbsp;<i class="dot" style="background:#78909c"></i>Unplayed`;
    mw.appendChild(lg); mw.appendChild(el("div", { id: "njMap" })); main.appendChild(mw);

    const fc = el("section", { cls: "card flts" });
    fc.appendChild(el("input", { type: "text", id: "fQ", placeholder: "Search course, city, or address...", oninput: refresh }));
    const addSel = (id, opts) => {
      const s = el("select", { id, onchange: refresh });
      opts.forEach(o => { const p = o.split("|"); s.appendChild(el("option", { value: p.at(0) }, p.at(1))); });
      fc.appendChild(s);
    };
    addSel("fR", Array.of("ALL|All Regions", "Northern NJ|Northern NJ", "Central NJ|Central NJ", "Southern & Shore NJ|Southern & Shore NJ"));
    const ctys = Array.of("ALL|All Counties (21)").concat(Array.from(new Set(state.courses.map(c => c.county))).sort().map(c => c + "|" + c + " County"));
    addSel("fC", ctys);
    addSel("fT", Array.of("ALL|All Types", "County|County", "Municipal|Municipal", "Daily-Fee|Daily-Fee", "State|State"));
    addSel("fS", Array.of("ALL|All Courses", "PLAYED|Played Only", "UNPLAYED|Unplayed Only"));
    main.appendChild(fc);

    main.appendChild(el("div", { id: "meta", style: "font-size:.84rem;color:var(--m);margin-bottom:8px" }));
    main.appendChild(el("section", { id: "list", style: "padding-bottom:40px" }));
    root.appendChild(main);

    const bk = el("div", { cls: "bk", id: "mdl", onclick: e => { if (e.target === bk) closeMdl(); } });
    const md = el("div", { cls: "md" });
    const mh = el("div", { cls: "row", style: "border-bottom:1px solid var(--b);padding-bottom:8px" });
    const mi = el("div"); mi.appendChild(el("h2", { id: "mT", style: "font-size:1.1rem" })); mi.appendChild(el("div", { id: "mS", cls: "sub" }));
