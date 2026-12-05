(function () {
  if (typeof COURSES === "undefined" || typeof map === "undefined") return;

  function drawAllPins() {
    markerLayer.clearLayers();
    var sf = document.getElementById("statusFilter");
    var status = sf ? sf.value : "ALL";

    COURSES.forEach(function (c) {
      var isPlayed = playedIds.has(c.id);
      if ((status === "PLAYED" || status === "Played Only") && !isPlayed) return;
      if ((status === "UNPLAYED" || status === "Not Played Yet") && isPlayed) return;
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
    drawAllPins();
  }, 250);

  var sf = document.getElementById("statusFilter");
  if (sf) sf.addEventListener("change", drawAllPins);
})();
