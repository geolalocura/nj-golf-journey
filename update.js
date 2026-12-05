(function () {
  if (typeof COURSES === "undefined" || typeof map === "undefined") return;

  function el(tag, css, text) {
    var node = document.createElement(tag);
    if (css) node.style.cssText = css;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  var openRegions = new Set(["North Jersey"]);
  var SVG_NS = ["http:/", "/www.", "w3", ".org/2000/svg"].join("");
  var MAPS_URL = ["https:/", "/www.", "google", ".com/maps/search/?api=1&query="].join("");

  // Fix initial filter mismatch ("All Regions" vs "ALL") so all 142 dots show on load
  window.getFilteredCourses = function () {
    var q = (document.getElementById("searchInput").value || "").trim().toLowerCase();
    var region = document.getElementById("regionFilter").value;
    var county = document.getElementById("countyFilter").value;
    var status = document.getElementById("statusFilter").value;

    return COURSES.filter(function (c) {
      var isPlayed = playedIds.has(c.id);
      if (region && region !== "ALL" && region.indexOf("All") !== 0 && c.region !== region) return false;
      if (county && county !== "ALL" && county.indexOf("All") !== 0 && c.county !== county) return false;
      if ((status === "PLAYED" || status === "Played Only") && !isPlayed) return false;
      if ((status === "UNPLAYED" || status === "Not Played Yet") && isPlayed) return false;
      if (q && (c.name + " " + c.city + " " + c.county).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  };

  // Ensure Show County Breakdown button always works
  var countyBtn = document.getElementById("countyToggleBtn") || Array.from(document.querySelectorAll("button")).find(function (b) {
    return /county breakdown/i.test(b.textContent);
  });
  var countyGrid = document.getElementById("countyGrid");
  if (countyBtn && countyGrid) {
    countyBtn.onclick = function () {
      if (typeof renderCountyBreakdown === "function") renderCountyBreakdown();
      var isOpen = countyGrid.style.display === "grid" || countyGrid.classList.contains("open");
      countyGrid.classList.toggle("open", !isOpen);
      countyGrid.style.display = isOpen ? "none" : "grid";
    };
  }

  window.jumpToCourseCard = function (courseId) {
    var course = COURSES.find(function (c) { return c.id === courseId; });
    if (!course) return;
    openRegions.add(course.region);
    renderCourses();
    setTimeout(function () {
      var card = document.querySelector('.course-card[data-cid="' + courseId + '"]');
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.style.outline = "3px solid #16a34a";
        setTimeout(function () { card.style.outline = ""; }, 1800);
      }
    }, 60);
  };

  function renderHandicapChart() {
    var host = document.getElementById("njHcpChartWrap");
    if (!host) {
      host = el("div", "background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:1rem;margin-bottom:1rem;");
      host.id = "njHcpChartWrap";
      var roundForm = document.getElementById("roundCourse");
      var panel = roundForm ? roundForm.closest(".panel") : null;
      if (panel) panel.insertBefore(host, panel.firstChild);
    }
    if (!host) return;
    host.innerHTML = "";
    host.appendChild(el("div", "font-weight:700;font-size:0.95rem;margin-bottom:0.35rem;", "Handicap Index Improvement Trend"));

    var valid = rounds.filter(function (r) { return r.diff !== null && !isNaN(r.diff); }).slice().reverse();
    if (!valid.length) {
      host.appendChild(el("div", "font-size:0.82rem;color:#64748b;", "Log rounds on any scorecard to plot your USGA handicap trend line."));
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

    var W = 560, H = 150, P = 28, vals = pts.map(function (p) { return p.val; });
    var min = Math.min.apply(null, vals) - 1, max = Math.max.apply(null, vals) + 1;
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
      dot.setAttribute("cx", c.x); dot.setAttribute("cy", c.y); dot.setAttribute("r", "4.5"); dot.setAttribute("fill", "#16a34a");
      var tVal = document.createElementNS(SVG_NS, "text");
      tVal.setAttribute("x", c.x); tVal.setAttribute("y", c.y - 8); tVal.setAttribute("text-anchor", "middle"); tVal.setAttribute("font-size", "10"); tVal.setAttribute("font-weight", "700"); tVal.textContent = c.p.val;
      var tLbl = document.createElementNS(SVG_NS, "text");
      tLbl.setAttribute("x", c.x); tLbl.setAttribute("y", H - 6); tLbl.setAttribute("text-anchor", "middle"); tLbl.setAttribute("font-size", "9"); tLbl.setAttribute("fill", "#64748b"); tLbl.textContent = c.p.label;
      svg.append(dot, tVal, tLbl);
    });
    host.appendChild(svg);
  }

  window.renderCourses = function () {
    var filtered = getFilteredCourses();
    var listEl = document.getElementById("courseList");
    listEl.innerHTML = "";
    markerLayer.clearLayers();

    var bounds = [];
    var REGIONS = ["North Jersey", "Central Jersey", "South Jersey", "Jersey Shore"];
    var groups = {};

    REGIONS.forEach(function (reg) {
      var det = el("details", "grid-column:1/-1;border:1px solid #e2e8f0;border-radius:12px;background:#fff;margin-bottom:0.75rem;overflow:hidden;");
      if (openRegions.has(reg) || document.getElementById("searchInput").value.trim()) det.open = true;
      det.addEventListener("toggle", function () {
        if (det.open) openRegions.add(reg);
        else openRegions.delete(reg);
      });
      var sum = el("summary", "padding:0.85rem 1rem;font-weight:700;font-size:0.95rem;background:#f8fafc;cursor:pointer;display:flex;justify-content:space-between;align-items:center;");
      var badge = el("span", "font-size:0.78rem;font-weight:600;background:#dcfce7;color:#15803d;padding:0.15rem 0.6rem;border-radius:999px;", "0 played / 0");
      sum.append(el("span", "", reg), badge);
      var grid = el("div", "padding:0.85rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:0.85rem;");
      det.append(sum, grid);
      groups[reg] = { det: det, badge: badge, grid: grid, items: [] };
      listEl.appendChild(det);
    });

    var sorted = filtered.slice().sort(function (a, b) {
      var pa = playedIds.has(a.id) ? 1 : 0;
      var pb = playedIds.has(b.id) ? 1 : 0;
      return pb - pa || a.name.localeCompare(b.name);
    });

    sorted.forEach(function (c) {
      var isPlayed = playedIds.has(c.id);
      var marker = L.marker(new Array(c.lat, c.lng), { icon: makeIcon(isPlayed) });
      var popWrap = el("div");
      popWrap.appendChild(el("strong", "", c.name));
      popWrap.appendChild(document.createElement("br"));
      popWrap.appendChild(document.createTextNode(c.city + ", " + c.county + " County"));
      popWrap.appendChild(document.createElement("br"));
      popWrap.appendChild(el("em", "", isPlayed ? "Played" : "Not played yet"));
      popWrap.appendChild(document.createElement("br"));
      var jmp = el("a", "display:inline-block;margin-top:5px;color:#15803d;font-weight:700;text-decoration:none;cursor:pointer;", "View Scorecard ->");
      jmp.onclick = function (e) { e.preventDefault(); jumpToCourseCard(c.id); };
      popWrap.appendChild(jmp);
      marker.bindPopup(popWrap);
      marker.addTo(markerLayer);
      bounds.push(new Array(c.lat, c.lng));

      var card = el("div", isPlayed ? "border-left:4px solid #16a34a;background:#f0fdf4;" : "");
      card.className = "course-card" + (isPlayed ? " played" : "");
      card.dataset.cid = c.id;

      var top = el("div");
      top.appendChild(el("div", "font-weight:700;font-size:0.98rem;", c.name));
      top.appendChild(el("div", "font-size:0.8rem;color:#64748b;margin-top:0.15rem;", c.city + " • " + c.county + " County"));
      var badges = el("div");
      var bReg = el("span", "", c.region); bReg.className = "badge badge-region";
      var bHol = el("span", "", c.holes + " Holes"); bHol.className = "badge badge-holes";
      badges.append(bReg, bHol);
      if (isPlayed) {
        var bPl = el("span", "", "Played"); bPl.className = "badge badge-played";
        badges.appendChild(bPl);
      }
      top.appendChild(badges);

      var actions = el("div", "display:flex;gap:0.45rem;flex-wrap:wrap;margin-top:0.35rem;");
      var playBtn = el("button", isPlayed ? "background:#16a34a;color:#fff;border-color:#16a34a;" : "", isPlayed ? "Played ✓" : "Mark Played");
      playBtn.className = "btn";
      playBtn.setAttribute("data-toggle", c.id);

      var logBtn = el("button", "background:#e0f2fe;color:#0369a1;border-color:#bae6fd;", "+ Log Round");
      logBtn.className = "btn";
      logBtn.type = "button";

      var dirLink = el("a", "", "Directions");
      dirLink.className = "btn";
      dirLink.href = MAPS_URL + encodeURIComponent(c.name + " " + c.city + " NJ");
      dirLink.target = "_blank";
