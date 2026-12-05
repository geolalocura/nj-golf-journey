(function () {
  if (typeof COURSES === "undefined" || typeof map === "undefined") return;

  var KEY = "nj_golf_played_v3";
  if (typeof playedIds === "undefined") window.playedIds = new Set();
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (Array.isArray(saved)) playedIds = new Set(saved);
  } catch (e) {}

  var openRegions = new Set(["North Jersey"]);

  function saveState() {
    localStorage.setItem(KEY, JSON.stringify(Array.from(playedIds)));
  }

  window.jumpToCard = function (id) {
    var c = COURSES.find(function (x) { return x.id === id; });
    if (!c) return;
    openRegions.add(c.region);
    refreshAll();
    setTimeout(function () {
      var card = document.querySelector('.course-card[data-cid="' + id + '"]');
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.style.outline = "3px solid #16a34a";
        setTimeout(function () { card.style.outline = ""; }, 1800);
      }
    }, 60);
  };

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

    var rawCards = Array.from(listEl.querySelectorAll(".course-card"));
    var items = [];

    rawCards.forEach(function (card) {
      var titleEl = card.querySelector(".course-title");
      var oldBtn = card.querySelector("button");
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

    listEl.innerHTML = "";
    var REGIONS = ["North Jersey", "Central Jersey", "South Jersey", "Jersey Shore"];
    var si = document.getElementById("searchInput");
    var searching = si && si.value.trim().length > 0;

    REGIONS.forEach(function (reg) {
      var groupItems = items.filter(function (x) { return x.course.region === reg; });
      if (!groupItems.length) return;

      var det = document.createElement("details");
      det.style.cssText = "grid-column:1/-1;border:1px solid #e2e8f0;border-radius:12px;background:#fff;margin-bottom:0.75rem;overflow:hidden;";
      if (openRegions.has(reg) || searching) det.open = true;
      det.ontoggle = function () {
        if (det.open) openRegions.add(reg);
        else openRegions.delete(reg);
      };

      var playedCnt = groupItems.filter(function (x) { return x.isPlayed; }).length;
      var sum = document.createElement("summary");
      sum.style.cssText = "padding:0.85rem 1rem;font-weight:700;font-size:0.95rem;background:#f8fafc;cursor:pointer;display:flex;justify-content:space-between;align-items:center;";
      sum.innerHTML = '<span>' + reg + '</span><span style="font-size:0.78rem;font-weight:600;background:#dcfce7;color:#15803d;padding:0.15rem 0.6rem;border-radius:999px;">' + playedCnt + ' played / ' + groupItems.length + '</span>';

      var grid = document.createElement("div");
      grid.style.cssText = "padding:0.85rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:0.85rem;";
      groupItems.forEach(function (x) { grid.appendChild(x.card); });

      det.appendChild(sum);
      det.appendChild(grid);
      listEl.appendChild(det);
    });

    updateHeaderStats();
    drawAllPins();
  }

  var countyBtn = Array.from(document.querySelectorAll("button")).find(function (b) {
    return /county breakdown/i.test(b.textContent);
  });
  var countyGrid = document.getElementById("countyGrid");
  if (countyBtn && countyGrid) {
    countyBtn.onclick = function (e) {
      e.preventDefault();
      buildCountyBreakdown();
      var isOpen = countyGrid.style.display === "grid";
      countyGrid.style.display = isOpen ? "none" : "grid";
      countyBtn.textContent = isOpen ? "Show County Breakdown (21)" : "Hide County Breakdown (21)";
    };
  }

  setTimeout(function () {
    map.invalidateSize();
    refreshAll();
  }, 250);

  new Array("statusFilter", "regionFilter", "countyFilter").forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("change", function () { setTimeout(refreshAll, 30); });
  });
  var si = document.getElementById("searchInput");
  if (si) si.addEventListener("input", function () { setTimeout(refreshAll, 30); });
})();
