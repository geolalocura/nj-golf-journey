(function () {
  if (typeof COURSES === "undefined" || typeof map === "undefined") return;

  var KP = "nj_golf_played_v3", KR = "nj_golf_rounds_v3";
  var SVG_NS = ["http:/", "/www.", "w3", ".org/2000/svg"].join("");
  if (typeof playedIds === "undefined") window.playedIds = new Set();
  if (typeof rounds === "undefined") window.rounds = new Array();
  var openRegions = new Set(["North Jersey"]);

  try {
    var sp = JSON.parse(localStorage.getItem(KP) || "null");
    if (Array.isArray(sp)) playedIds = new Set(sp);
    var sr = JSON.parse(localStorage.getItem(KR) || "null");
    if (Array.isArray(sr)) rounds = sr;
  } catch (e) {}

  function saveAll() {
    localStorage.setItem(KP, JSON.stringify(Array.from(playedIds)));
    localStorage.setItem(KR, JSON.stringify(rounds));
  }

  function el(t, css, txt) {
    var n = document.createElement(t);
    if (css) n.style.cssText = css;
    if (txt !== undefined) n.textContent = txt;
    return n;
  }

  window.jumpToCard = function (id) {
    var c = COURSES.find(function (x) { return x.id === id; });
    if (!c) return;
    openRegions.add(c.region);
    refreshAll();
    setTimeout(function () {
      var card = document.querySelector('.course-card[data-cid="' + id + '"]');
      if (!card) return;
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.style.outline = "3px solid #16a34a";
      setTimeout(function () { card.style.outline = ""; }, 1800);
    }, 60);
  };

  function drawChart() {
    var host = document.getElementById("njHcpChartWrap");
    if (!host) {
      var rf = document.getElementById("roundCourse"), panel = rf ? rf.closest(".panel") : null;
      if (!panel) return;
      host = el("div", "background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:1rem;margin-bottom:1rem;");
      host.id = "njHcpChartWrap";
      panel.insertBefore(host, panel.firstChild);
    }
    host.innerHTML = '<div style="font-weight:700;font-size:0.95rem;margin-bottom:0.35rem;">Handicap Index Improvement Trend</div>';
    var valid = rounds.filter(function (r) { return r.diff !== null && !isNaN(r.diff); }).slice().reverse();
    if (!valid.length) {
      host.innerHTML += '<div style="font-size:0.82rem;color:#64748b;">Log rounds on any scorecard to plot your USGA Handicap Index trend line.</div>';
      return;
    }
    var pts = new Array(), run = new Array();
    valid.forEach(function (r, i) {
      run.push(Number(r.diff));
      var s = run.slice().sort(function (a, b) { return a - b; }).slice(0, Math.min(8, run.length));
      pts.push({ l: (r.date || "R" + (i + 1)).slice(5), v: +(s.reduce(function (a, b) { return a + b; }, 0) / s.length * 0.96).toFixed(1) });
    });
    var W = 560, H = 145, P = 26, vs = pts.map(function (p) { return p.v; });
    var mn = Math.min.apply(null, vs) - 1, mx = Math.max.apply(null, vs) + 1;
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.style.cssText = "width:100%;max-height:160px;display:block;";
    var cs = pts.map(function (p, i) {
      return { x: pts.length === 1 ? W / 2 : P + (i * (W - P * 2)) / (pts.length - 1), y: H - P - ((p.v - mn) * (H - P * 2)) / (mx - mn || 1), p: p };
    });
    var poly = document.createElementNS(SVG_NS, "polyline");
    poly.setAttribute("fill", "none"); poly.setAttribute("stroke", "#16a34a"); poly.setAttribute("stroke-width", "3");
    poly.setAttribute("points", cs.map(function (c) { return c.x + "," + c.y; }).join(" "));
    svg.appendChild(poly);
    cs.forEach(function (c) {
      var dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("cx", c.x); dot.setAttribute("cy", c.y); dot.setAttribute("r", "4.5"); dot.setAttribute("fill", "#16a34a");
      var tv = document.createElementNS(SVG_NS, "text");
      tv.setAttribute("x", c.x); tv.setAttribute("y", c.y - 8); tv.setAttribute("text-anchor", "middle"); tv.setAttribute("font-size", "10"); tv.setAttribute("font-weight", "700"); tv.textContent = c.p.v;
      var tl = document.createElementNS(SVG_NS, "text");
      tl.setAttribute("x", c.x); tl.setAttribute("y", H - 6); tl.setAttribute("text-anchor", "middle"); tl.setAttribute("font-size", "9"); tl.setAttribute("fill", "#64748b"); tl.textContent = c.p.l;
      svg.append(dot, tv, tl);
    });
    host.appendChild(svg);
  }
  function buildCounties() {
    var grid = document.getElementById("countyGrid");
    if (!grid) return;
    var cf = document.getElementById("countyFilter"), active = cf ? cf.value : "ALL", mapC = {};
    COURSES.forEach(function (c) {
      if (!mapC[c.county]) mapC[c.county] = { t: 0, d: 0 };
      mapC[c.county].t++;
      if (playedIds.has(c.id)) mapC[c.county].d++;
    });
    grid.innerHTML = "";
    Object.keys(mapC).sort().forEach(function (ct) {
      var inf = mapC[ct], pct = Math.round((inf.d / inf.t) * 100);
      var item = el("div");
      item.className = "county-item" + (active === ct ? " active" : "");
      item.innerHTML = '<div class="county-item-top"><span>' + ct + '</span><span>' + inf.d + '/' + inf.t + ' (' + pct + '%)</span></div><div class="county-mini-bar"><div class="county-mini-fill" style="width:' + pct + '%"></div></div>';
      item.onclick = function () { if (cf) cf.value = (cf.value === ct) ? "ALL" : ct; refreshAll(); };
      grid.appendChild(item);
    });
  }

  function drawPins() {
    markerLayer.clearLayers();
    var sf = document.getElementById("statusFilter"), rf = document.getElementById("regionFilter"), cf = document.getElementById("countyFilter"), si = document.getElementById("searchInput");
    var st = sf ? sf.value : "ALL", rg = rf ? rf.value : "ALL", ct = cf ? cf.value : "ALL", q = si ? si.value.trim().toLowerCase() : "";
    COURSES.forEach(function (c) {
      var pl = playedIds.has(c.id);
      if (rg !== "ALL" && c.region !== rg) return;
      if (ct !== "ALL" && c.county !== ct) return;
      if (st === "PLAYED" && !pl) return;
      if (st === "UNPLAYED" && pl) return;
      if (q && (c.name + " " + c.city + " " + c.county).toLowerCase().indexOf(q) === -1) return;
      if (!c.lat || !c.lng) return;
      var pop = el("div");
      pop.innerHTML = "<strong>" + c.name + "</strong><br>" + c.city + "<br><em>" + (pl ? "Played ✓" : "Not played yet") + "</em><br>";
      var a = el("a", "display:inline-block;margin-top:5px;color:#15803d;font-weight:700;text-decoration:none;", "View Scorecard ->");
      a.href = "#";
      a.onclick = function (e) { e.preventDefault(); window.jumpToCard(c.id); };
      pop.appendChild(a);
      L.circleMarker(L.latLng(c.lat, c.lng), { radius: 7, fillColor: pl ? "#16a34a" : "#94a3b8", color: "#fff", weight: 2, fillOpacity: 0.95 }).bindPopup(pop).addTo(markerLayer);
    });
  }

  function buildLogger(card, c) {
    var actions = card.querySelector(".card-actions");
    if (!actions) return;
    actions.style.flexWrap = "wrap";
    var tog = el("button", "background:#f1f5f9;color:#0f172a;border-color:#cbd5e1;", "+ Log Round ▼");
    tog.className = "btn"; tog.type = "button";
    actions.appendChild(tog);

    var box = el("div", "display:none;flex-wrap:wrap;gap:0.4rem;margin-top:0.5rem;padding:0.55rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;");
    var ic = "padding:0.32rem 0.45rem;font-size:0.78rem;border:1px solid #cbd5e1;border-radius:6px;background:#fff;";
    var td = new Date().toISOString().slice(0, 10);

    var hSel = el("select", ic);
    new Array("18 Holes", "9 Holes").forEach(function (v) {
      var o = el("option", "", v);
      if ((c.holes === 9 && v === "9 Holes") || (c.holes !== 9 && v === "18 Holes")) o.selected = true;
      hSel.appendChild(o);
    });
    var dIn = el("input", ic + "width:118px;"); dIn.type = "date"; dIn.value = td;
    var sIn = el("input", ic + "width:72px;"); sIn.type = "number"; sIn.placeholder = "Score *";
    var tSel = el("select", ic);
    new Array("White Tees", "Blue Tees", "Gold Tees", "Red Tees", "Black / Tips", "Combo").forEach(function (v) { tSel.appendChild(el("option", "", v)); });
    var yIn = el("input", ic + "width:78px;"); yIn.type = "number"; yIn.placeholder = "Yards";
    var rIn = el("input", ic + "width:84px;"); rIn.type = "number"; rIn.step = "0.1"; rIn.placeholder = "Rating 72";
    var slIn = el("input", ic + "width:82px;"); slIn.type = "number"; slIn.placeholder = "Slope 113";
    var wSel = el("select", ic);
    new Array("Sunny / Clear", "Partly Cloudy", "Windy", "Hot / Humid", "Cool / Crisp", "Wet / Rain").forEach(function (v) { wSel.appendChild(el("option", "", v)); });
    var nIn = el("input", ic + "width:100%;"); nIn.type = "text"; nIn.placeholder = "Notes (optional)";
    var sv = el("button", "background:#16a34a;color:#fff;border-color:#16a34a;", "Save Round");
    sv.className = "btn"; sv.type = "button";

    box.append(hSel, dIn, sIn, tSel, yIn, rIn, slIn, wSel, nIn, sv);
    tog.onclick = function (e) {
      e.stopPropagation();
      var open = box.style.display === "flex";
      box.style.display = open ? "none" : "flex";
      tog.textContent = open ? "+ Log Round ▼" : "Close Logger ▲";
    };

    sv.onclick = function (e) {
      e.stopPropagation();
      var sc = Number(sIn.value);
      if (!sc) { alert("Please enter a valid score."); return; }
      var is9 = hSel.value === "9 Holes";
      var rt = parseFloat(rIn.value) || (is9 ? 36.0 : 72.0);
      var sl = parseInt(slIn.value, 10) || 113;
      var diff = +(((sc - rt) * 113) / sl).toFixed(1);
      rounds.unshift({ courseId: c.id, courseName: c.name, holes: hSel.value, date: dIn.value || td, score: sc, tees: tSel.value, yards: yIn.value.trim(), rating: rt, slope: sl, weather: wSel.value, notes: nIn.value.trim(), diff: diff });
      playedIds.add(c.id);
      saveAll(); refreshAll();
    };
    card.appendChild(box);

    var cRounds = rounds.filter(function (r) { return Number(r.courseId) === c.id || (r.courseName || "").toLowerCase() === c.name.toLowerCase(); });
    if (cRounds.length) {
      var rList = el("div", "margin-top:0.45rem;font-size:0.76rem;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:0.35rem 0.55rem;");
      cRounds.forEach(function (r) {
        var row = el("div", "padding:0.25rem 0;border-bottom:1px solid #f1f5f9;");
        var meta = new Array(r.holes || "18H", r.tees || "White", r.yards ? r.yards + "y" : "", r.weather || "").filter(Boolean).join(" • ");
        row.appendChild(el("div", "font-weight:600;", r.score + " (" + meta + ") — Diff: " + (r.diff !== null ? r.diff : "—")));
        row.appendChild(el("div", "color:#64748b;font-size:0.7rem;", (r.date || "") + (r.rating ? " • R:" + r.rating + "/S:" + r.slope : "") + (r.notes ? " • " + r.notes : "")));
        rList.appendChild(row);
      });
      card.appendChild(rList);
    }
  }
  function refreshAll() {
    if (typeof renderCourses === "function") renderCourses();
    var listEl = document.getElementById("courseList");
    if (!listEl) return;
    listEl.style.display = "block";

    var items = new Array();
    Array.from(listEl.querySelectorAll(".course-card")).forEach(function (card) {
      var tEl = card.querySelector(".course-title"), oldBtn = card.querySelector("button[data-toggle]") || card.querySelector("button");
      if (!oldBtn) return;
      var id = Number(oldBtn.getAttribute("data-toggle"));
      var c = COURSES.find(function (x) { return x.id === id || (tEl && x.name === tEl.textContent.trim()); });
      if (!c) return;
      var pl = playedIds.has(c.id);
      card.dataset.cid = c.id;
      card.classList.toggle("played", pl);
      card.style.borderLeft = pl ? "4px solid #16a34a" : "";
      card.style.backgroundColor = pl ? "#f0fdf4" : "";

      var btn = oldBtn.cloneNode(true);
      btn.textContent = pl ? "Played ✓" : "Mark Played";
      btn.style.backgroundColor = pl ? "#16a34a" : "";
      btn.style.color = pl ? "#fff" : "";
      btn.style.borderColor = pl ? "#16a34a" : "";
      btn.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        if (playedIds.has(c.id)) playedIds.delete(c.id); else playedIds.add(c.id);
        saveAll(); refreshAll();
      };
      oldBtn.parentNode.replaceChild(btn, oldBtn);
      buildLogger(card, c);
      items.push({ card: card, c: c, pl: pl });
    });

    items.sort(function (a, b) { return (b.pl ? 1 : 0) - (a.pl ? 1 : 0) || a.c.name.localeCompare(b.c.name); });
    listEl.innerHTML = "";
    var REGIONS = new Array("North Jersey", "Central Jersey", "South Jersey", "Jersey Shore");
    var si = document.getElementById("searchInput"), searching = si && si.value.trim().length > 0;

    REGIONS.forEach(function (reg) {
      var grp = items.filter(function (x) { return x.c.region === reg; });
      if (!grp.length) return;
      var det = el("details", "border:1px solid #cbd5e1;border-radius:12px;background:#fff;margin-bottom:0.85rem;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.04);");
      if (openRegions.has(reg) || searching) det.open = true;

      var pCnt = grp.filter(function (x) { return x.pl; }).length;
      var sum = el("summary", "padding:0.85rem 1rem;font-weight:700;font-size:0.98rem;background:#f8fafc;cursor:pointer;display:flex;justify-content:space-between;align-items:center;user-select:none;");
      var right = el("div", "display:flex;align-items:center;gap:0.5rem;");
      var badge = el("span", "font-size:0.78rem;font-weight:600;background:#dcfce7;color:#15803d;padding:0.15rem 0.6rem;border-radius:999px;", pCnt + " played / " + grp.length);
      var hint = el("span", "font-size:0.75rem;font-weight:600;color:#475569;background:#e2e8f0;padding:0.15rem 0.55rem;border-radius:6px;", det.open ? "Hide ▲" : "Show ▼");
      right.append(badge, hint);
      sum.append(el("span", "", reg), right);

      det.ontoggle = function () {
        if (det.open) openRegions.add(reg); else openRegions.delete(reg);
        hint.textContent = det.open ? "Hide ▲" : "Show ▼";
      };

      var grid = el("div", "padding:0.85rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:0.85rem;");
      grp.forEach(function (x) { grid.appendChild(x.card); });
      det.append(sum, grid);
      listEl.appendChild(det);
    });

    var tot = COURSES.length, cnt = playedIds.size, pct = Math.round((cnt / tot) * 100);
    if (document.getElementById("statPlayed")) document.getElementById("statPlayed").textContent = cnt + " / " + tot;
    if (document.getElementById("statRemaining")) document.getElementById("statRemaining").textContent = (tot - cnt) + " remaining";
    if (document.getElementById("statPct")) document.getElementById("statPct").textContent = pct + "%";
    if (document.getElementById("progressLabel")) document.getElementById("progressLabel").textContent = "Overall NJ Progress: " + cnt + " of " + tot + " Courses (" + pct + "%)";
    if (document.getElementById("progressFill")) document.getElementById("progressFill").style.width = pct + "%";
    if (document.getElementById("statRounds")) document.getElementById("statRounds").textContent = rounds.length;
    if (document.getElementById("statAvgScore")) {
      document.getElementById("statAvgScore").textContent = rounds.length ? "Avg Score: " + (rounds.reduce(function (s, r) { return s + Number(r.score || 0); }, 0) / rounds.length).toFixed(1) : "Avg Score: —";
    }
    if (document.getElementById("statHcp")) {
      var diffs = rounds.filter(function (r) { return r.diff !== null && !isNaN(r.diff); }).map(function (r) { return Number(r.diff); }).sort(function (a, b) { return a - b; });
      document.getElementById("statHcp").textContent = diffs.length ? (diffs.slice(0, Math.min(8, diffs.length)).reduce(function (s, d) { return s + d; }, 0) / Math.min(8, diffs.length) * 0.96).toFixed(1) : "—";
    }

    buildCounties(); drawChart(); drawPins();
  }

  var cBtn = Array.from(document.querySelectorAll("button")).find(function (b) { return /county breakdown/i.test(b.textContent); });
  var cGrid = document.getElementById("countyGrid");
  if (cBtn && cGrid) {
    cBtn.onclick = function (e) {
      e.preventDefault(); buildCounties();
      var open = cGrid.style.display === "grid";
      cGrid.style.display = open ? "none" : "grid";
      cBtn.textContent = open ? "Show County Breakdown (21)" : "Hide County Breakdown (21)";
    };
  }

  document.addEventListener("click", function (e) { if (e.target.closest(".tab-btn")) setTimeout(drawChart, 50); });
  setTimeout(function () { map.invalidateSize(); refreshAll(); }, 250);
  new Array("statusFilter", "regionFilter", "countyFilter").forEach(function (id) { var el = document.getElementById(id); if (el) el.addEventListener("change", function () { setTimeout(refreshAll, 30); }); });
  var si = document.getElementById("searchInput");
  if (si) si.addEventListener("input", function () { setTimeout(refreshAll, 30); });
})();
