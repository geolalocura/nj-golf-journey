(function () {
  if (typeof COURSES === "undefined" || typeof map === "undefined") return;
  var KP = "nj_golf_played_v3", KR = "nj_golf_rounds_v3", openReg = new Set();
  var SVG_NS = ["http:/", "/www.", "w3", ".org/2000/svg"].join("");
  if (typeof playedIds === "undefined") window.playedIds = new Set();
  if (typeof rounds === "undefined") window.rounds = new Array();
  try {
    var sp = JSON.parse(localStorage.getItem(KP) || "null"), sr = JSON.parse(localStorage.getItem(KR) || "null");
    if (Array.isArray(sp)) playedIds = new Set(sp);
    if (Array.isArray(sr)) rounds = sr;
  } catch (e) {}

  function save() { localStorage.setItem(KP, JSON.stringify(Array.from(playedIds))); localStorage.setItem(KR, JSON.stringify(rounds)); }
  function el(t, s, tx) { var n = document.createElement(t); if (s) n.style.cssText = s; if (tx != null) n.textContent = tx; return n; }

  function drawChart() {
    var host = document.getElementById("njHcpChartWrap");
    if (!host) {
      var rf = document.getElementById("roundCourse"), p = rf ? rf.closest(".panel") : null; if (!p) return;
      host = el("div", "background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:1rem;margin-bottom:1rem;");
      host.id = "njHcpChartWrap"; p.insertBefore(host, p.firstChild);
    }
    host.innerHTML = '<div style="font-weight:700;font-size:0.95rem;margin-bottom:0.35rem;">Handicap Index Improvement Trend</div>';
    var valid = rounds.filter(function (r) { return r.diff !== null && !isNaN(r.diff); }).slice().reverse();
    if (!valid.length) { host.innerHTML += '<div style="font-size:0.82rem;color:#64748b;">Log rounds to plot your USGA Handicap trend line.</div>'; return; }
    var pts = new Array(), run = new Array();
    valid.forEach(function (r, i) {
      run.push(Number(r.diff));
      var s = run.slice().sort(function (a, b) { return a - b; }).slice(0, Math.min(8, run.length));
      pts.push({ l: (r.date || "R" + (i + 1)).slice(5), v: +(s.reduce(function (a, b) { return a + b; }, 0) / s.length * 0.96).toFixed(1) });
    });
    var W = 560, H = 140, P = 26, vs = pts.map(function (p) { return p.v; }), mn = Math.min.apply(null, vs) - 1, mx = Math.max.apply(null, vs) + 1;
    var svg = document.createElementNS(SVG_NS, "svg"); svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.style.cssText = "width:100%;max-height:155px;display:block;";
    var cs = pts.map(function (p, i) { return { x: pts.length === 1 ? W / 2 : P + (i * (W - P * 2)) / (pts.length - 1), y: H - P - ((p.v - mn) * (H - P * 2)) / (mx - mn || 1), p: p }; });
    var poly = document.createElementNS(SVG_NS, "polyline"); poly.setAttribute("fill", "none"); poly.setAttribute("stroke", "#16a34a"); poly.setAttribute("stroke-width", "3");
    poly.setAttribute("points", cs.map(function (c) { return c.x + "," + c.y; }).join(" ")); svg.appendChild(poly);
    cs.forEach(function (c) {
      var d = document.createElementNS(SVG_NS, "circle"); d.setAttribute("cx", c.x); d.setAttribute("cy", c.y); d.setAttribute("r", "4.5"); d.setAttribute("fill", "#16a34a");
      var tv = document.createElementNS(SVG_NS, "text"); tv.setAttribute("x", c.x); tv.setAttribute("y", c.y - 8); tv.setAttribute("text-anchor", "middle"); tv.setAttribute("font-size", "10"); tv.setAttribute("font-weight", "700"); tv.textContent = c.p.v;
      var tl = document.createElementNS(SVG_NS, "text"); tl.setAttribute("x", c.x); tl.setAttribute("y", H - 6); tl.setAttribute("text-anchor", "middle"); tl.setAttribute("font-size", "9"); tl.setAttribute("fill", "#64748b"); tl.textContent = c.p.l;
      svg.append(d, tv, tl);
    });
    host.appendChild(svg);
  }
  function buildCounties() {
    var grid = document.getElementById("countyGrid"); if (!grid) return;
    var cf = document.getElementById("countyFilter"), act = cf ? cf.value : "ALL", mc = {};
    COURSES.forEach(function (c) { if (!mc[c.county]) mc[c.county] = { t: 0, d: 0 }; mc[c.county].t++; if (playedIds.has(c.id)) mc[c.county].d++; });
    grid.innerHTML = "";
    Object.keys(mc).sort().forEach(function (ct) {
      var inf = mc[ct], pct = Math.round((inf.d / inf.t) * 100), item = el("div");
      item.className = "county-item" + (act === ct ? " active" : "");
      item.innerHTML = '<div class="county-item-top"><span>' + ct + '</span><span>' + inf.d + '/' + inf.t + ' (' + pct + '%)</span></div><div class="county-mini-bar"><div class="county-mini-fill" style="width:' + pct + '%"></div></div>';
      item.onclick = function () { if (cf) cf.value = (cf.value === ct) ? "ALL" : ct; refresh(); };
      grid.appendChild(item);
    });
  }

  function addLogger(card, c) {
    var act = card.querySelector(".card-actions"); if (!act || act.querySelector(".nj-log-btn")) return;
    var tog = el("button", "background:#f1f5f9;color:#0f172a;border-color:#cbd5e1;", "+ Log ▼");
    tog.className = "btn nj-log-btn"; tog.type = "button"; act.appendChild(tog);
    var box = el("div", "display:none;flex-wrap:wrap;gap:0.4rem;margin-top:0.5rem;padding:0.5rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;");
    var ic = "padding:0.3rem 0.45rem;font-size:0.78rem;border:1px solid #cbd5e1;border-radius:6px;background:#fff;", td = new Date().toISOString().slice(0, 10);
    var hS = el("select", ic); new Array("18 Holes", "9 Holes").forEach(function (v) { var o = el("option", "", v); if ((c.holes === 9 && v === "9 Holes") || (c.holes !== 9 && v === "18 Holes")) o.selected = true; hS.appendChild(o); });
    var dI = el("input", ic + "width:118px;"); dI.type = "date"; dI.value = td;
    var sI = el("input", ic + "width:68px;"); sI.type = "number"; sI.placeholder = "Score*";
    var tS = el("select", ic); new Array("White Tees", "Blue Tees", "Gold Tees", "Red Tees", "Black / Tips", "Combo").forEach(function (v) { tS.appendChild(el("option", "", v)); });
    var yI = el("input", ic + "width:74px;"); yI.type = "number"; yI.placeholder = "Yards";
    var rI = el("input", ic + "width:80px;"); rI.type = "number"; rI.step = "0.1"; rI.placeholder = "Rating 72";
    var slI = el("input", ic + "width:78px;"); slI.type = "number"; slI.placeholder = "Slope 113";
    var wS = el("select", ic); new Array("Sunny / Clear", "Partly Cloudy", "Windy", "Hot / Humid", "Cool / Crisp", "Wet / Rain").forEach(function (v) { wS.appendChild(el("option", "", v)); });
    var nI = el("input", ic + "width:100%;"); nI.type = "text"; nI.placeholder = "Notes (optional)";
    var sv = el("button", "background:#16a34a;color:#fff;border-color:#16a34a;", "Save Round"); sv.className = "btn"; sv.type = "button";
    box.append(hS, dI, sI, tS, yI, rI, slI, wS, nI, sv);
    tog.onclick = function (e) { e.stopPropagation(); var o = box.style.display === "flex"; box.style.display = o ? "none" : "flex"; tog.textContent = o ? "+ Log ▼" : "Close ▲"; };
    sv.onclick = function (e) {
      e.stopPropagation(); var sc = Number(sI.value); if (!sc) return alert("Enter a valid score.");
      var is9 = hS.value === "9 Holes", rt = parseFloat(rI.value) || (is9 ? 36.0 : 72.0), sl = parseInt(slI.value, 10) || 113;
      rounds.unshift({ courseId: c.id, courseName: c.name, holes: hS.value, date: dI.value || td, score: sc, tees: tS.value, yards: yI.value.trim(), rating: rt, slope: sl, weather: wS.value, notes: nI.value.trim(), diff: +(((sc - rt) * 113) / sl).toFixed(1) });
      playedIds.add(c.id); save(); refresh();
    };
    card.appendChild(box);
  }
  var REG_MAP = { North: "North Jersey", Central: "Central Jersey", South: "South Jersey", Shore: "Jersey Shore" };
  function regLabel(r) { return REG_MAP[r] || r || "New Jersey"; }

  function refresh() {
    if (typeof renderCourses === "function") renderCourses();
    markerLayer.clearLayers();
    var sf = document.getElementById("statusFilter"), rf = document.getElementById("regionFilter"), cf = document.getElementById("countyFilter"), si = document.getElementById("searchInput");
    var st = sf ? sf.value : "ALL", rg = rf ? rf.value : "ALL", ct = cf ? cf.value : "ALL", q = si ? si.value.trim().toLowerCase() : "";
    COURSES.forEach(function (c) {
      var pl = playedIds.has(c.id);
      if ((rg !== "ALL" && c.region !== rg) || (ct !== "ALL" && c.county !== ct) || (st === "PLAYED" && !pl) || (st === "UNPLAYED" && pl) || (q && (c.name + " " + c.city + " " + c.county).toLowerCase().indexOf(q) === -1) || !c.lat || !c.lng) return;
      L.circleMarker(L.latLng(c.lat, c.lng), { radius: 7, fillColor: pl ? "#16a34a" : "#94a3b8", color: "#fff", weight: 2, fillOpacity: 0.95 })
        .bindPopup("<strong>" + c.name + "</strong><br>" + c.city + "<br><em>" + (pl ? "Played ✓" : "Not played yet") + "</em>").addTo(markerLayer);
    });

    var listEl = document.getElementById("courseList"); if (!listEl) return;
    var items = new Array();
    Array.from(listEl.querySelectorAll(".course-card")).forEach(function (card) {
      var tEl = card.querySelector(".course-title"), oldBtn = card.querySelector("button[data-toggle]") || card.querySelector("button"); if (!oldBtn) return;
      var id = Number(oldBtn.getAttribute("data-toggle")), c = COURSES.find(function (x) { return x.id === id || (tEl && x.name === tEl.textContent.trim()); }); if (!c) return;
      var pl = playedIds.has(c.id); card.classList.toggle("played", pl);
      card.style.borderLeft = pl ? "4px solid #16a34a" : ""; card.style.backgroundColor = pl ? "#f0fdf4" : "";
      var btn = oldBtn.cloneNode(true); btn.textContent = pl ? "Played ✓" : "Mark Played";
      btn.style.backgroundColor = pl ? "#16a34a" : ""; btn.style.color = pl ? "#fff" : ""; btn.style.borderColor = pl ? "#16a34a" : "";
      btn.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (playedIds.has(c.id)) playedIds.delete(c.id); else playedIds.add(c.id); save(); refresh(); };
      oldBtn.parentNode.replaceChild(btn, oldBtn); addLogger(card, c); items.push({ card: card, c: c, pl: pl, reg: regLabel(c.region) });
    });

    var order = new Array("North Jersey", "Central Jersey", "South Jersey", "Jersey Shore");
    var regs = Array.from(new Set(items.map(function (x) { return x.reg; }))).sort(function (a, b) {
      var ia = order.indexOf(a), ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    if (!openReg.size && regs.length) openReg.add(regs[0]);

    listEl.innerHTML = "";
    regs.forEach(function (reg) {
      var grp = items.filter(function (x) { return x.reg === reg; }); if (!grp.length) return;
      grp.sort(function (a, b) { return (b.pl ? 1 : 0) - (a.pl ? 1 : 0) || a.c.name.localeCompare(b.c.name); });
      var isOpen = openReg.has(reg) || q.length > 0, pCnt = grp.filter(function (x) { return x.pl; }).length;
      var hdr = el("div", "grid-column:1/-1;padding:0.75rem 1rem;background:#fff;border:1px solid #cbd5e1;border-radius:10px;font-weight:700;display:flex;justify-content:space-between;align-items:center;cursor:pointer;");
      var rgt = el("div", "display:flex;align-items:center;gap:0.5rem;");
      var bdg = el("span", "font-size:0.78rem;font-weight:600;background:#dcfce7;color:#15803d;padding:0.15rem 0.6rem;border-radius:999px;", pCnt + " played / " + grp.length);
      var hnt = el("span", "font-size:0.75rem;font-weight:600;color:#475569;background:#e2e8f0;padding:0.15rem 0.55rem;border-radius:6px;", isOpen ? "Hide ▲" : "Show ▼");
      rgt.append(bdg, hnt); hdr.append(el("span", "", reg), rgt);
      hdr.onclick = function () { var o = openReg.has(reg); if (o) openReg.delete(reg); else openReg.add(reg); hnt.textContent = !o ? "Hide ▲" : "Show ▼"; grp.forEach(function (x) { x.card.style.display = !o ? "" : "none"; }); };
      listEl.appendChild(hdr);
      grp.forEach(function (x) { x.card.style.display = isOpen ? "" : "none"; listEl.appendChild(x.card); });
    });

    var tot = COURSES.length, cnt = playedIds.size, pct = Math.round((cnt / tot) * 100);
    if (document.getElementById("statPlayed")) document.getElementById("statPlayed").textContent = cnt + " / " + tot;
    if (document.getElementById("statRemaining")) document.getElementById("statRemaining").textContent = (tot - cnt) + " remaining";
    if (document.getElementById("statPct")) document.getElementById("statPct").textContent = pct + "%";
    if (document.getElementById("progressLabel")) document.getElementById("progressLabel").textContent = "Overall NJ Progress: " + cnt + " of " + tot + " Courses (" + pct + "%)";
    if (document.getElementById("progressFill")) document.getElementById("progressFill").style.width = pct + "%";
    if (document.getElementById("statRounds")) document.getElementById("statRounds").textContent = rounds.length;
    if (document.getElementById("statAvgScore")) document.getElementById("statAvgScore").textContent = rounds.length ? "Avg Score: " + (rounds.reduce(function (s, r) { return s + Number(r.score || 0); }, 0) / rounds.length).toFixed(1) : "Avg Score: —";
    if (document.getElementById("statHcp")) {
      var diffs = rounds.filter(function (r) { return r.diff !== null && !isNaN(r.diff); }).map(function (r) { return Number(r.diff); }).sort(function (a, b) { return a - b; });
      document.getElementById("statHcp").textContent = diffs.length ? (diffs.slice(0, Math.min(8, diffs.length)).reduce(function (s, d) { return s + d; }, 0) / Math.min(8, diffs.length) * 0.96).toFixed(1) : "—";
    }
    buildCounties(); drawChart();
  }

  var cBtn = Array.from(document.querySelectorAll("button")).find(function (b) { return /county breakdown/i.test(b.textContent); }), cGrid = document.getElementById("countyGrid");
  if (cBtn && cGrid) cBtn.onclick = function (e) { e.preventDefault(); buildCounties(); var o = cGrid.style.display === "grid"; cGrid.style.display = o ? "none" : "grid"; cBtn.textContent = o ? "Show County Breakdown (21)" : "Hide County Breakdown (21)"; };
  document.addEventListener("click", function (e) { if (e.target.closest(".tab-btn")) setTimeout(drawChart, 50); });
  setTimeout(function () { map.invalidateSize(); refresh(); }, 250);
  new Array("statusFilter", "regionFilter", "countyFilter").forEach(function (id) { var el = document.getElementById(id); if (el) el.addEventListener("change", function () { setTimeout(refresh, 30); }); });
  var si = document.getElementById("searchInput"); if (si) si.addEventListener("input", function () { setTimeout(refresh, 30); });
})();
