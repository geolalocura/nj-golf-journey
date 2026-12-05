(function () {
  if (typeof COURSES === "undefined" || typeof map === "undefined") return;

  var KP = "nj_golf_played_v3", KR = "nj_golf_rounds_v3";
  var SVG_NS = ["http:/", "/www.", "w3", ".org/2000/svg"].join("");
  if (typeof playedIds === "undefined") window.playedIds = new Set();
  if (typeof rounds === "undefined") window.rounds = [];

  try {
    var sp = JSON.parse(localStorage.getItem(KP) || "null");
    if (Array.isArray(sp)) playedIds = new Set(sp);
    var sr = JSON.parse(localStorage.getItem(KR) || "null");
    if (Array.isArray(sr)) rounds = sr;
  } catch (e) {}

  window.jumpToCard = function (id) {
    var card = document.querySelector('.course-card[data-cid="' + id + '"]');
    if (!card) return;
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.style.outline = "3px solid #16a34a";
    setTimeout(function () { card.style.outline = ""; }, 1800);
  };

  function drawChart() {
    var host = document.getElementById("njHcpChartWrap");
    if (!host) {
      var rf = document.getElementById("roundCourse");
      var panel = rf ? rf.closest(".panel") : null;
      if (!panel) return;
      host = document.createElement("div");
      host.id = "njHcpChartWrap";
      host.style.cssText = "background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:1rem;margin-bottom:1rem;";
      panel.insertBefore(host, panel.firstChild);
    }
    var list = rounds;
    try {
      var sr = JSON.parse(localStorage.getItem(KR) || "null");
      if (Array.isArray(sr)) list = sr;
    } catch (e) {}

    host.innerHTML = '<div style="font-weight:700;font-size:0.95rem;margin-bottom:0.35rem;">Handicap Index Improvement Trend</div>';
    var valid = list.filter(function (r) { return r.diff !== null && !isNaN(r.diff); }).slice().reverse();
    if (!valid.length) {
      host.innerHTML += '<div style="font-size:0.82rem;color:#64748b;">Log rounds to plot your USGA Handicap Index trend line.</div>';
      return;
    }

    var pts = [], run = [];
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
      var item = document.createElement("div");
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
      var pop = document.createElement("div");
      pop.innerHTML = "<strong>" + c.name + "</strong><br>" + c.city + "<br><em>" + (pl ? "Played ✓" : "Not played yet") + "</em><br>";
      var a = document.createElement("a");
      a.href = "#"; a.textContent = "View Scorecard ->"; a.style.cssText = "display:inline-block;margin-top:5px;color:#15803d;font-weight:700;text-decoration:none;";
      a.onclick = function (e) { e.preventDefault(); window.jumpToCard(c.id); };
      pop.appendChild(a);
      L.circleMarker(L.latLng(c.lat, c.lng), { radius: 7, fillColor: pl ? "#16a34a" : "#94a3b8", color: "#fff", weight: 2, fillOpacity: 0.95 }).bindPopup(pop).addTo(markerLayer);
    });
  }

  function refreshAll() {
    if (typeof renderCourses === "function") renderCourses();
    var listEl = document.getElementById("courseList");
    if (!listEl) return;
    var items = [];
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
        localStorage.setItem(KP, JSON.stringify(Array.from(playedIds)));
        refreshAll();
      };
      oldBtn.parentNode.replaceChild(btn, oldBtn);
      items.push({ card: card, c: c, pl: pl });
    });
    items.sort(function (a, b) { return (b.pl ? 1 : 0) - (a.pl ? 1 : 0) || a.c.name.localeCompare(b.c.name); });
    items.forEach(function (x) { listEl.appendChild(x.card); });

    var tot = COURSES.length, cnt = playedIds.size, pct = Math.round((cnt / tot) * 100);
    if (document.getElementById("statPlayed")) document.getElementById("statPlayed").textContent = cnt + " / " + tot;
    if (document.getElementById("statRemaining")) document.getElementById("statRemaining").textContent = (tot - cnt) + " remaining";
    if (document.getElementById("statPct")) document.getElementById("statPct").textContent = pct + "%";
    if (document.getElementById("progressLabel")) document.getElementById("progressLabel").textContent = "Overall NJ Progress: " + cnt + " of " + tot + " Courses (" + pct + "%)";
    if (document.getElementById("progressFill")) document.getElementById("progressFill").style.width = pct + "%";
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
