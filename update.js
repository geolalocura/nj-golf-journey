(function () {
  if (typeof COURSES === "undefined" || typeof map === "undefined") return;
  var openRegions = new Set(["North Jersey"]);

  window.renderCourses = function () {
    var filtered = getFilteredCourses();
    var listEl = document.getElementById("courseList");
    listEl.innerHTML = "";
    markerLayer.clearLayers();

    var bounds = [];
    var REGIONS = ["North Jersey", "Central Jersey", "South Jersey", "Jersey Shore"];
    var groups = {};

    REGIONS.forEach(function (reg) {
      var det = document.createElement("details");
      det.style.cssText = "grid-column:1/-1;border:1px solid #e2e8f0;border-radius:12px;background:#fff;margin-bottom:0.75rem;";
      if (openRegions.has(reg) || document.getElementById("searchInput").value.trim()) det.open = true;
      det.ontoggle = function () { det.open ? openRegions.add(reg) : openRegions.delete(reg); };
      det.innerHTML = '<summary style="padding:0.85rem 1rem;font-weight:700;cursor:pointer;display:flex;justify-content:space-between;"><span>' + reg + '</span><span class="r-cnt" style="font-size:0.8rem;color:#15803d;"></span></summary><div class="r-grid" style="padding:0.85rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:0.85rem;"></div>';
      groups[reg] = { det: det, grid: det.querySelector(".r-grid"), cnt: det.querySelector(".r-cnt"), total: 0, played: 0 };
      listEl.appendChild(det);
    });

    filtered.slice().sort(function (a, b) {
      return (playedIds.has(b.id) ? 1 : 0) - (playedIds.has(a.id) ? 1 : 0) || a.name.localeCompare(b.name);
    }).forEach(function (c) {
      var isPlayed = playedIds.has(c.id);
      L.marker([c.lat, c.lng], { icon: makeIcon(isPlayed) })
        .bindPopup("<strong>" + c.name + "</strong><br>" + c.city + ", " + c.county + " County")
        .addTo(markerLayer);
      bounds.push([c.lat, c.lng]);

      var card = document.createElement("div");
      card.className = "course-card" + (isPlayed ? " played" : "");
      card.style.cssText = isPlayed ? "border-left:4px solid #16a34a;background:#f0fdf4;" : "";
      card.innerHTML = '<div><div class="course-title">' + c.name + '</div><div class="course-meta">' + c.city + ' &bull; ' + c.county + ' County</div></div>' +
        '<div class="card-actions"><button class="btn" style="' + (isPlayed ? 'background:#16a34a;color:#fff;' : '') + '" data-toggle="' + c.id + '">' + (isPlayed ? 'Played ✓' : 'Mark Played') + '</button></div>';

      var g = groups[c.region] || groups["North Jersey"];
      g.grid.appendChild(card);
      g.total++;
      if (isPlayed) g.played++;
    });

    REGIONS.forEach(function (reg) {
      var g = groups[reg];
      g.cnt.textContent = g.played + " played / " + g.total;
      g.det.style.display = g.total ? "" : "none";
    });

    if (bounds.length && bounds.length < COURSES.length) map.fitBounds(bounds, { padding:, maxZoom: 12 });
    else map.setView([40.15, -74.65], 8);
  };

  setTimeout(function () { map.invalidateSize(); renderCourses(); }, 150);
})();
