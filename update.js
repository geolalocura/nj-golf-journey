(function () {
  if (typeof COURSES === "undefined" || typeof map === "undefined") return;

  var KEY_PLAYED = "nj_golf_played_v3";
  var KEY_ROUNDS = "nj_golf_rounds_v3";
  var SVG_NS = ["http:/", "/www.", "w3", ".org/2000/svg"].join("");

  if (typeof playedIds === "undefined") window.playedIds = new Set();
  if (typeof rounds === "undefined") window.rounds = [];

  try {
    var sp = JSON.parse(localStorage.getItem(KEY_PLAYED) || "null");
    if (Array.isArray(sp)) playedIds = new Set(sp);
    var sr = JSON.parse(localStorage.getItem(KEY_ROUNDS) || "null");
    if (Array.isArray(sr)) rounds = sr;
  } catch (e) {}

  function saveState() {
    localStorage.setItem(KEY_PLAYED, JSON.stringify(Array.from(playedIds)));
  }

  window.jumpToCard = function (id) {
    var card = document.querySelector('.course-card[data-cid="' + id + '"]');
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.style.outline = "3px solid #16a34a";
      setTimeout(function () { card.style.outline = ""; }, 1800);
    }
  };

  function renderHandicapChart() {
    var host = document.getElementById("njHcpChartWrap");
    if (!host) {
      host = document.createElement("div");
      host.id = "njHcpChartWrap";
      host.style.cssText = "background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:1rem;margin-bottom:1rem;";
      var roundForm = document.getElementById("roundCourse");
      var panel = roundForm ? roundForm.closest(".panel") : null;
      if (panel) panel.insertBefore(host, panel.firstChild);
    }
    if (!host) return;

    var latestRounds = rounds;
    try {
      var sr = JSON.parse(localStorage.getItem(KEY_ROUNDS) || "null");
      if (Array.isArray(sr)) latestRounds = sr;
    } catch (e) {}

    host.innerHTML = '<div style="font-weight:700;font-size:0.95rem;margin-bottom:0.35rem;">Handicap Index Improvement Trend</div>';
    var valid = latestRounds.filter(function (r) { return r.diff !== null && !isNaN(r.diff); }).slice().reverse();

    if (!valid.length) {
      host.innerHTML += '<div style="font-size:0.82rem;color:#64748b;">Log rounds to plot your USGA Handicap Index trend line.</div>';
      return;
    }

    var pts = [], running = [];
    valid.forEach(function (r, i) {
      running.push(Number(r.diff));
      var sorted = running.slice().sort(function (a, b) { return a - b; });
      var slice = sorted.slice(0, Math.min(8, sorted.length));
      var idx = +(slice.reduce(function (s, v) { return s + v; }, 0) / slice.length * 0.96).toFixed(1);
      pts.push({ label: (r.date || "R" + (i + 1)).slice(5), val: idx });
    });

    var W = 560, H = 150, P = 28;
    var vals = pts.map(function (p) { return p.val; });
    var min = Math.min.apply(null, vals) - 1;
    var max = Math.max.apply(null, vals) + 1;

    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.style.cssText = "width:100%;max-height:165px;display:block;";

    var coords = pts.map(function (p, i) {
      return {
        x: pts.length === 1 ? W / 2 : P + (i * (W - P * 2)) / (pts.length - 1),
        y: H - P - ((p.val - min) * (H - P * 2)) / (max - min || 1),
        p: p
      };
    });

    var poly = document.createElementNS(SVG_NS, "polyline");
    poly.setAttribute("fill", "none");
    poly.setAttribute("stroke", "#16a34a");
    poly.setAttribute("stroke-width", "3");
    poly.setAttribute("points", coords.map(function (c) { return c.x + "," + c.y; }).join(" "));
    svg.appendChild(poly);

    coords.forEach(function (c) {
      var dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("cx", c.x);
      dot.setAttribute("cy", c.y);
      dot.setAttribute("r", "4.5");
      dot.setAttribute("fill", "#16a34a");

      var tVal = document.createElementNS(SVG_NS, "text");
      tVal.setAttribute("x", c.x);
      tVal.setAttribute("y", c.y - 8);
      tVal.setAttribute("text-anchor", "middle");
      tVal.setAttribute("font-size", "10");
      tVal.setAttribute("font-weight", "700");
      tVal.textContent = c.p.val;

      var tLbl = document.createElementNS(SVG_NS, "text");
      tLbl.setAttribute("x", c.x);
      tLbl.setAttribute("y", H - 6);
      tLbl.setAttribute("text-anchor", "middle");
      tLbl.setAttribute("font-size", "9");
      tLbl.setAttribute("fill", "#64748b");
      tLbl.textContent = c.p.label;

      svg.append(dot, tVal, tLbl);
    });

    host.appendChild(svg);
  }

  function buildCountyBreakdown() {
    var grid = document.getElementById("countyGrid");
    if (!grid) return;
    var cf = document.getElementById("countyFilter");
    var activeCounty = cf ? cf.value : "ALL";

    var mapCounties = {};
    COURSES.forEach(function (c) {
      if (!mapCounties[c.county]) mapCounties[c.county] = { total: 0, done: 0 };
      mapCounties[c.county].total++;
      if (playedIds.has(c.id)) mapCounties[c.county].done++;
    });

    grid.innerHTML = "";
    Object.keys(mapCounties).sort().forEach(function (ct) {
      var info = mapCounties[ct];
      var pct = Math.round((info.done / info.total) * 100);
      var item = document.createElement("div");
      item.className = "county-item" + (activeCounty === ct ? " active" : "");
      item.innerHTML =
        '<div class="county-item-top"><span>' + ct + '</span><span>' + info.done + '/' + info.total + ' (' + pct + '%)</span></div>' +
        '<div class="county-mini-bar"><div class="county-mini-fill" style="width:' + pct + '%"></div></div>';
      item.onclick = function () {
        if (cf) cf.value = (cf.value === ct) ? "ALL" : ct;
        refreshAll();
      };
      grid.appendChild(item);
    });
  }

  function updateHeaderStats() {
    var total = COURSES.length;
    var count = playedIds.size;
    var pct = Math.round((count / total) * 100);
    var sp = document.getElementById("statPlayed");
    var sr = document.getElementById("statRemaining");
    var spc = document.getElementById("statPct");
    var pl = document.getElementById("progressLabel");
    var pf = document.getElementById("progressFill");
    if (sp) sp.textContent = count + " / " + total;
    if (sr) sr.textContent = (total - count) + " remaining";
    if (spc) spc.textContent = pct + "%";
    if (pl) pl.textContent = "Overall NJ Progress: " + count + " of " + total + " Courses (" + pct + "%)";
    if (pf) pf.style.width = pct + "%";
    buildCountyBreakdown();
    renderHandicapChart();
  }

  function drawAllPins() {
    markerLayer.clearLayers();
    var sf = document.getElementById("statusFilter");
    var rf = document.getElementById("regionFilter");
    var cf = document.getElementById("countyFilter");
    var si = document.getElementById("searchInput");
    var status = sf ? sf.value : "ALL";
    var region = rf ? rf.value : "ALL";
    var county = cf ? cf.value : "ALL";
    var q = si ? si.value.trim().toLowerCase() : "";

    COURSES.forEach(function (c) {
      var isPlayed = playedIds.has(c.id);
      if (region !== "ALL" && c.region !== region) return;
      if (county !== "ALL" && c.county !== county) return;
      if (status === "PLAYED" && !isPlayed) return;
      if (status === "UNPLAYED" && isPlayed) return;
      if (q && (c.name + " " + c.city + " " + c.county).toLowerCase().indexOf(q) === -1) return;
      if (!c.lat || !c.lng) return;

      var pop = document.createElement("div");
      pop.innerHTML = "<strong>" + c.name + "</strong><br>" + c.city + "<br><em>" + (isPlayed ? "Played ✓" : "Not played yet") + "</em><br>";
      var lnk = document.createElement("a");
      lnk.href = "#";
      lnk.textContent = "View Scorecard ->";
      lnk.style.cssText = "display:inline-block;margin-top:5px;color:#15803d;font-weight:700;text-decoration:none;";
      lnk.onclick = function (e) { e.preventDefault(); window.jumpToCard(c.id); };
      pop.appendChild(lnk);

      L.circleMarker(L.latLng(c.lat, c.lng), {
        radius: 7,
        fillColor: isPlayed ? "#16a34a" : "#94a3b8",
        color: "#ffffff",
        weight: 2,
        fillOpacity: 0.95
      }).bindPopup(pop).addTo(markerLayer);
    });
  }

  function refreshAll() {
    if (typeof renderCourses === "function") renderCourses();
    var listEl = document.getElementById("courseList");
    if (!listEl) return;

    var cards = Array.from(listEl.querySelectorAll(".course-card"));
    var items = [];

    cards.forEach(function (card) {
      var titleEl = card.querySelector(".course-title");
      var oldBtn = card.querySelector("button[data-toggle]") || card.querySelector("button");
      if (!oldBtn) return;
      var id = Number(oldBtn.getAttribute("data-toggle"));
      var course = COURSES.find(function (c) { return c.id === id || (titleEl && c.name === titleEl.textContent.trim()); });
      if (!course) return;

      var isPlayed = playedIds.has(course.id);
      card.dataset.cid = course.id;
      card.classList.toggle("played", isPlayed);
      card.style.borderLeft = isPlayed ? "4px solid #16a34a" : "";
      card.style.backgroundColor = isPlayed ? "#f0fdf4" : "";

      var btn = oldBtn.cloneNode(true);
      btn.textContent = isPlayed ? "Played ✓" : "Mark Played";
      btn.style.backgroundColor = isPlayed ? "#16a34a" : "";
      btn.style.color = isPlayed ? "#ffffff" : "";
      btn.style.borderColor = isPlayed ? "#16a34a" : "";
      btn.onclick = function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (playedIds.has(course.id)) playedIds.delete(course.id);
        else playedIds.add(course.id);
        saveState();
        refreshAll();
      };
      oldBtn.parentNode.replaceChild(btn, oldBtn);
      items.push({ card: card, course: course, isPlayed: isPlayed });
    });

    items.sort(function (a, b) {
      return (b.isPlayed ? 1 : 0) - (a.isPlayed ? 1 : 0) || a.course.name.localeCompare(b.course.name);
    });
    items.forEach(function (x) { listEl.appendChild(x.card); });

    updateHeaderStats();
    drawAllPins();
  }

