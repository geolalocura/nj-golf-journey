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
      }).bindPopup("<strong>" + c.name + "</strong><br>" + c.city).addTo(markerLayer);
    });
  }

  setTimeout(function () {
    map.invalidateSize();
    if (typeof renderCourses === "function") renderCourses();
    drawAllPins();
  }, 250);

  new Array("statusFilter", "regionFilter", "countyFilter").forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("change", function () { setTimeout(drawAllPins, 30); });
  });
  var si = document.getElementById("searchInput");
  if (si) si.addEventListener("input", function () { setTimeout(drawAllPins, 30); });
  var cl = document.getElementById("courseList");
  if (cl) cl.addEventListener("click", function () { setTimeout(drawAllPins, 50); });
})();
