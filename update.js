(function () {
  if (typeof COURSES === "undefined" || typeof map === "undefined") return;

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

      L.circleMarker(L.latLng(c.lat, c.lng), {
        radius: 7,
        fillColor: isPlayed ? "#16a34a" : "#94a3b8",
        color: "#ffffff",
        weight: 2,
        fillOpacity: 0.95
      }).bindPopup("<strong>" + c.name + "</strong><br>" + c.city + "<br><em>" + (isPlayed ? "Played ✓" : "Not played yet") + "</em>").addTo(markerLayer);
    });
  }

  function wireCards() {
    document.querySelectorAll(".course-card").forEach(function (card) {
      var titleEl = card.querySelector(".course-title");
      var oldBtn = card.querySelector("button");
      if (!oldBtn) return;

      var id = Number(oldBtn.getAttribute("data-toggle"));
      if (!id && titleEl) {
        var found = COURSES.find(function (c) { return c.name === titleEl.textContent.trim(); });
        if (found) id = found.id;
      }
      if (!id) return;

      var isPlayed = playedIds.has(id);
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
        if (playedIds.has(id)) playedIds.delete(id);
        else playedIds.add(id);
        if (typeof savePlayed === "function") savePlayed();
        if (typeof updateStatsAndProgress === "function") updateStatsAndProgress();
        refreshAll();
      };
      oldBtn.parentNode.replaceChild(btn, oldBtn);
    });
  }

  function refreshAll() {
    if (typeof renderCourses === "function") renderCourses();
    wireCards();
    drawAllPins();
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
