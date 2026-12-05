(function () {
  if (typeof COURSES === "undefined" || typeof map === "undefined") return;

  var KP = "nj_golf_played_v3";
  var KR = "nj_golf_rounds_v3";
  var openReg = new Set();
  var SVG_NS = "http://www.w3.org/2000/svg";
  var highlightedCardTimer = null;

  if (typeof playedIds === "undefined") window.playedIds = new Set();
  if (typeof rounds === "undefined") window.rounds = [];

  function syncLoad() {
    try {
      var savedPlayed = JSON.parse(localStorage.getItem(KP) || "null");
      var savedRounds = JSON.parse(localStorage.getItem(KR) || "null");
      if (Array.isArray(savedPlayed)) playedIds = new Set(savedPlayed.map(Number));
      if (Array.isArray(savedRounds)) rounds = savedRounds;
    } catch (e) {
      console.warn("Golf tracker: could not load saved data.", e);
    }
  }
  syncLoad();

  function saveAll() {
    localStorage.setItem(KP, JSON.stringify(Array.from(playedIds)));
    localStorage.setItem(KR, JSON.stringify(rounds));
  }

  function el(tag, css, text) {
    var node = document.createElement(tag);
    if (css) node.style.cssText = css;
    if (text != null) node.textContent = text;
    return node;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  var REG_MAP = {
    North: "North Jersey",
    Central: "Central Jersey",
    South: "South Jersey",
    Shore: "Jersey Shore"
  };
  function regName(region) { return REG_MAP[region] || region || "New Jersey"; }

  function getCardForCourse(courseId) {
    return document.querySelector('.course-card[data-course-id="' + Number(courseId) + '"]');
  }

  function goToCourseCard(courseId) {
    var course = COURSES.find(function (c) { return Number(c.id) === Number(courseId); });
    if (!course) return;

    var exploreTab = document.querySelector('.tab-btn[data-tab="explore"]');
    if (exploreTab && !exploreTab.classList.contains("active")) exploreTab.click();

    var search = document.getElementById("searchInput");
    var regionFilter = document.getElementById("regionFilter");
    var countyFilter = document.getElementById("countyFilter");
    var statusFilter = document.getElementById("statusFilter");

    // Clear filters that could otherwise hide the destination card.
    if (search) search.value = "";
    if (regionFilter) regionFilter.value = "ALL";
    if (countyFilter) countyFilter.value = "ALL";
    if (statusFilter) statusFilter.value = "ALL";
    if (typeof window.renderCourses === "function") window.renderCourses();

    var card = getCardForCourse(courseId);
    if (!card) return;

    var region = regName(course.region);
    openReg.add(region);
    card.style.display = "";
    var regionHeader = card.previousElementSibling;
    while (regionHeader && !regionHeader.textContent.trim().startsWith(region)) {
      regionHeader = regionHeader.previousElementSibling;
    }
    if (typeof window.renderCourses === "function") window.renderCourses();
    card = getCardForCourse(courseId);
    if (!card) return;

    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.classList.remove("nj-card-highlight");
    // Restart the CSS animation when the same card is selected repeatedly.
    void card.offsetWidth;
    card.classList.add("nj-card-highlight");
    if (highlightedCardTimer) clearTimeout(highlightedCardTimer);
    highlightedCardTimer = setTimeout(function () {
      var current = getCardForCourse(courseId);
      if (current) current.classList.remove("nj-card-highlight");
    }, 2400);
  }

  function addEnhancementStyles() {
    if (document.getElementById("nj-golf-enhancement-styles")) return;
    var style = el("style");
    style.id = "nj-golf-enhancement-styles";
    style.textContent =
      ".course-card.nj-card-highlight{outline:3px solid #16a34a!important;box-shadow:0 0 0 5px rgba(34,197,94,.18),0 8px 22px rgba(20,83,45,.18)!important;animation:njGolfPulse 1s ease-in-out 2;}" +
      "@keyframes njGolfPulse{50%{box-shadow:0 0 0 8px rgba(34,197,94,.12),0 8px 22px rgba(20,83,45,.18)}}" +
      ".nj-log-drawer{width:100%;}" +
      ".nj-log-drawer input,.nj-log-drawer select{max-width:100%;}" +
      ".nj-log-history{width:100%;}" +
      ".nj-collapse-icon{font-weight:800;margin-left:.25rem;}";
    document.head.appendChild(style);
  }

  function drawChart() {
    var host = document.getElementById("njHcpChartWrap");
    if (!host) {
      var courseSelect = document.getElementById("roundCourse");
      var panel = courseSelect ? courseSelect.closest(".panel") : null;
      if (!panel) return;
      host = el("div", "background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:1rem;margin-bottom:1rem;");
      host.id = "njHcpChartWrap";
      panel.insertBefore(host, panel.firstChild);
    }
    host.innerHTML = '<div style="font-weight:700;font-size:.95rem;margin-bottom:.35rem;">Handicap Index Improvement Trend</div>';
    var valid = rounds.filter(function (r) {
      return r.diff !== null && r.diff !== undefined && !isNaN(Number(r.diff));
    }).slice().reverse();

    if (!valid.length) {
      host.innerHTML += '<div style="font-size:.82rem;color:#64748b;">Log rounds on any scorecard to plot your USGA Handicap trend line.</div>';
      return;
    }

    var points = [];
    var running = [];
    valid.forEach(function (round, index) {
      running.push(Number(round.diff));
      var best = running.slice().sort(function (a, b) { return a - b; }).slice(0, Math.min(8, running.length));
      points.push({
        label: (round.date || "R" + (index + 1)).slice(5),
        value: +(best.reduce(function (a, b) { return a + b; }, 0) / best.length * 0.96).toFixed(1)
      });
    });

    var width = 560, height = 140, pad = 26;
    var values = points.map(function (p) { return p.value; });
    var min = Math.min.apply(null, values) - 1;
    var max = Math.max.apply(null, values) + 1;
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.style.cssText = "width:100%;max-height:155px;display:block;";

    var coords = points.map(function (point, index) {
      return {
        x: points.length === 1 ? width / 2 : pad + index * (width - pad * 2) / (points.length - 1),
        y: height - pad - (point.value - min) * (height - pad * 2) / (max - min || 1),
        point: point
      };
    });
    var line = document.createElementNS(SVG_NS, "polyline");
    line.setAttribute("fill", "none");
    line.setAttribute("stroke", "#16a34a");
    line.setAttribute("stroke-width", "3");
    line.setAttribute("points", coords.map(function (p) { return p.x + "," + p.y; }).join(" "));
    svg.appendChild(line);

    coords.forEach(function (coord) {
      var dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("cx", coord.x);
      dot.setAttribute("cy", coord.y);
      dot.setAttribute("r", "4.5");
      dot.setAttribute("fill", "#16a34a");

      var valueText = document.createElementNS(SVG_NS, "text");
      valueText.setAttribute("x", coord.x);
      valueText.setAttribute("y", coord.y - 8);
      valueText.setAttribute("text-anchor", "middle");
      valueText.setAttribute("font-size", "10");
      valueText.setAttribute("font-weight", "700");
      valueText.textContent = coord.point.value;

      var labelText = document.createElementNS(SVG_NS, "text");
      labelText.setAttribute("x", coord.x);
      labelText.setAttribute("y", height - 6);
      labelText.setAttribute("text-anchor", "middle");
      labelText.setAttribute("font-size", "9");
      labelText.setAttribute("fill", "#64748b");
      labelText.textContent = coord.point.label;
      svg.append(dot, valueText, labelText);
    });
    host.appendChild(svg);
  }

  function buildLoggerAndHistory(card, course) {
    var actions = card.querySelector(".card-actions");
    if (!actions) return;

    actions.style.flexWrap = "wrap";

    // Keep the single Mark Played control and Directions link; discard stale
    // enhancement controls before constructing exactly one round drawer.
    Array.from(actions.querySelectorAll(".nj-log-btn")).forEach(function (button) { button.remove(); });
    Array.from(actions.querySelectorAll("button")).forEach(function (button) {
      if (!button.hasAttribute("data-toggle")) button.remove();
    });
    var oldDrawer = card.querySelector(".nj-log-drawer");
    if (oldDrawer) oldDrawer.remove();
    var oldHistory = card.querySelector(".nj-log-history");
    if (oldHistory) oldHistory.remove();

    var toggle = el("button", "background:#e0f2fe;color:#0369a1;border-color:#bae6fd;", "+ Log Round ▼");
    toggle.className = "btn nj-log-btn";
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    actions.appendChild(toggle);

    var drawer = el("div", "display:none;flex-wrap:wrap;gap:.45rem;margin-top:.55rem;padding:.65rem;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;");
    drawer.className = "nj-log-drawer";
    var inputCss = "padding:.38rem .48rem;font-size:.78rem;border:1px solid #cbd5e1;border-radius:6px;background:#fff;min-width:0;";
    var today = new Date().toISOString().slice(0, 10);

    function makeSelect(options, width) {
      var select = el("select", inputCss + (width ? "width:" + width + ";" : ""));
      options.forEach(function (value) { select.appendChild(el("option", "", value)); });
      return select;
    }
    function makeInput(type, placeholder, width) {
      var input = el("input", inputCss + (width ? "width:" + width + ";" : "flex:1;"));
      input.type = type;
      input.placeholder = placeholder;
      return input;
    }

    var holes = makeSelect(["18 Holes", "9 Holes"], "105px");
    holes.value = Number(course.holes) === 9 ? "9 Holes" : "18 Holes";
    var date = makeInput("date", "", "145px");
    date.value = today;
    var score = makeInput("number", "Score", "78px");
    score.min = "1";
    score.max = "200";
    score.required = true;
    var tees = makeSelect(["White Tees", "Blue Tees", "Gold Tees", "Red Tees", "Black / Tips", "Combo"], "125px");
    var yards = makeInput("number", "Yardage", "88px");
    var rating = makeInput("number", "Rating", "82px");
    rating.step = "0.1";
    var slope = makeInput("number", "Slope", "76px");
    var weather = makeSelect(["Sunny / Clear", "Partly Cloudy", "Windy", "Hot / Humid", "Cool / Crisp", "Wet / Rain"], "145px");
    var notes = makeInput("text", "Notes (optional)", "100%");
    var save = el("button", "background:#16a34a;color:#fff;border-color:#16a34a;", "Save Round");
    save.className = "btn";
    save.type = "button";

    drawer.append(holes, date, score, tees, yards, rating, slope, weather, notes, save);
    toggle.onclick = function (event) {
      event.preventDefault();
      event.stopPropagation();
      var isOpen = drawer.style.display === "flex";
      drawer.style.display = isOpen ? "none" : "flex";
      toggle.textContent = isOpen ? "+ Log Round ▼" : "− Close Round ▲";
      toggle.setAttribute("aria-expanded", String(!isOpen));
    };

    save.onclick = function (event) {
      event.preventDefault();
      event.stopPropagation();
      var numericScore = Number(score.value);
      if (!numericScore || numericScore < 1) {
        alert("Enter a valid score.");
        score.focus();
        return;
      }
      var isNine = holes.value === "9 Holes";
      var courseRating = rating.value === "" ? (isNine ? 36 : 72) : Number(rating.value);
      var courseSlope = slope.value === "" ? 113 : Number(slope.value);
      if (!courseSlope || courseSlope < 1 || !isFinite(courseRating)) {
        alert("Enter a valid course rating and slope.");
        return;
      }
      var round = {
        id: Date.now(),
        courseId: course.id,
        courseName: course.name,
        holes: holes.value,
        date: date.value || today,
        score: numericScore,
        tees: tees.value,
        yards: yards.value ? Number(yards.value) : null,
        rating: courseRating,
        slope: courseSlope,
        weather: weather.value,
        notes: notes.value.trim(),
        diff: +(((numericScore - courseRating) * 113) / courseSlope).toFixed(1)
      };
      rounds.unshift(round);
      playedIds.add(course.id);
      saveAll();
      if (typeof window.renderCourses === "function") window.renderCourses();
      if (typeof window.renderRounds === "function") window.renderRounds();
    };

    card.appendChild(drawer);

    var courseRounds = rounds.filter(function (round) {
      return Number(round.courseId) === Number(course.id) ||
        String(round.courseName || round.course || "").toLowerCase() === course.name.toLowerCase();
    }).sort(function (a, b) {
      return String(b.date || "").localeCompare(String(a.date || ""));
    });

    if (courseRounds.length) {
      var history = el("div", "margin-top:.5rem;font-size:.76rem;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:.4rem .6rem;");
      history.className = "nj-log-history";
      courseRounds.forEach(function (round) {
        var row = el("div", "padding:.3rem 0;border-bottom:1px solid #f1f5f9;");
        var meta = [
          round.holes || "18 Holes",
          round.tees || "White Tees",
          round.yards ? round.yards + " yds" : "",
          round.weather || round.condition || ""
        ].filter(Boolean).join(" • ");
        var diff = round.diff !== null && round.diff !== undefined && !isNaN(Number(round.diff))
          ? Number(round.diff).toFixed(1) : "—";
        row.appendChild(el("div", "font-weight:600;", round.score + " (" + meta + ") — Diff: " + diff));
        row.appendChild(el("div", "color:#64748b;font-size:.7rem;",
          (round.date || "") +
          (round.rating ? " • Rating " + round.rating + " / Slope " + (round.slope || "—") : "") +
          (round.notes ? " • " + round.notes : "")));
        history.appendChild(row);
      });
      card.appendChild(history);
    }
  }
    function updateCountyToggle() {
    var button = document.getElementById("toggleCountyBtn");
    var grid = document.getElementById("countyGrid");
    if (!button || !grid) return;
    var isOpen = grid.classList.contains("open") || grid.style.display === "grid";
    button.textContent = (isOpen ? "Hide County Breakdown (21) ▲" : "Show County Breakdown (21) ▼");
    button.setAttribute("aria-expanded", String(isOpen));
  }

  function installCountyToggle() {
    var original = document.getElementById("toggleCountyBtn");
    var grid = document.getElementById("countyGrid");
    if (!original || !grid) return;

    // Replacing the element removes the original index.html listener so that
    // the button cannot toggle the grid twice.
    var button = original.cloneNode(true);
    original.parentNode.replaceChild(button, original);
    button.onclick = function (event) {
      event.preventDefault();
      var isOpen = grid.classList.toggle("open");
      grid.style.display = isOpen ? "grid" : "none";
      updateCountyToggle();
    };
    updateCountyToggle();
  }

  function enhanceAll() {
    syncLoad();
    if (typeof markerLayer !== "undefined" && markerLayer) markerLayer.clearLayers();

    var statusSelect = document.getElementById("statusFilter");
    var regionSelect = document.getElementById("regionFilter");
    var countySelect = document.getElementById("countyFilter");
    var searchInput = document.getElementById("searchInput");
    var status = statusSelect ? statusSelect.value : "ALL";
    var region = regionSelect ? regionSelect.value : "ALL";
    var county = countySelect ? countySelect.value : "ALL";
    var query = searchInput ? searchInput.value.trim().toLowerCase() : "";

    COURSES.forEach(function (course) {
      var isPlayed = playedIds.has(Number(course.id));
      if ((region !== "ALL" && course.region !== region) ||
          (county !== "ALL" && course.county !== county) ||
          (status === "PLAYED" && !isPlayed) ||
          (status === "UNPLAYED" && isPlayed) ||
          (query && (course.name + " " + course.city + " " + course.county).toLowerCase().indexOf(query) === -1) ||
          !course.lat || !course.lng) return;

      var popup =
        '<strong>' + escapeHtml(course.name) + '</strong><br>' +
        escapeHtml(course.city) + ', ' + escapeHtml(course.county) + ' County<br>' +
        '<em>' + (isPlayed ? "Played ✓" : "Not played yet") + '</em><br>' +
        '<a href="#" class="nj-view-scorecard" data-course-id="' + Number(course.id) + '" ' +
        'style="display:inline-block;margin-top:5px;color:#166534;font-weight:700;">View Scorecard →</a>';

      L.circleMarker(L.latLng(course.lat, course.lng), {
        radius: 7,
        fillColor: isPlayed ? "#16a34a" : "#94a3b8",
        color: "#fff",
        weight: 2,
        fillOpacity: 0.95
      }).bindPopup(popup).addTo(markerLayer);
    });

    var list = document.getElementById("courseList");
    if (list) {
      var items = [];
      Array.from(list.querySelectorAll(".course-card")).forEach(function (card) {
        var title = card.querySelector(".course-title");
        var markButton = card.querySelector("button[data-toggle]");
        var courseId = markButton ? Number(markButton.getAttribute("data-toggle")) : NaN;
        var course = COURSES.find(function (candidate) {
          return Number(candidate.id) === courseId ||
            (title && candidate.name === title.textContent.trim());
        });
        if (!course) return;

        card.setAttribute("data-course-id", course.id);
        var isPlayed = playedIds.has(Number(course.id));
        card.classList.toggle("played", isPlayed);
        card.style.borderLeft = isPlayed ? "4px solid #16a34a" : "";
        card.style.backgroundColor = isPlayed ? "#f0fdf4" : "";

        if (markButton) {
          var replacement = markButton.cloneNode(true);
          replacement.setAttribute("data-toggle", course.id);
          replacement.textContent = isPlayed ? "Played ✓" : "Mark Played";
          replacement.style.backgroundColor = isPlayed ? "#16a34a" : "";
          replacement.style.color = isPlayed ? "#fff" : "";
          replacement.style.borderColor = isPlayed ? "#16a34a" : "";
          replacement.onclick = function (event) {
            event.preventDefault();
            event.stopPropagation();
            if (playedIds.has(Number(course.id))) playedIds.delete(Number(course.id));
            else playedIds.add(Number(course.id));
            saveAll();
            if (typeof window.renderCourses === "function") window.renderCourses();
          };
          markButton.parentNode.replaceChild(replacement, markButton);
        }

        buildLoggerAndHistory(card, course);
        items.push({ card: card, course: course, played: isPlayed, region: regName(course.region) });
      });

      var regionOrder = ["North Jersey", "Central Jersey", "South Jersey", "Jersey Shore"];
      var regions = Array.from(new Set(items.map(function (item) { return item.region; }))).sort(function (a, b) {
        var ai = regionOrder.indexOf(a), bi = regionOrder.indexOf(b);
        return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
      });
      if (!openReg.size && regions.length) openReg.add(regions[0]);

      list.innerHTML = "";
      regions.forEach(function (regionName) {
        var group = items.filter(function (item) { return item.region === regionName; });
        if (!group.length) return;
        group.sort(function (a, b) {
          return (Number(b.played) - Number(a.played)) || a.course.name.localeCompare(b.course.name);
        });

        var isOpen = openReg.has(regionName) || query.length > 0;
        var playedCount = group.filter(function (item) { return item.played; }).length;
        var header = el("div", "grid-column:1/-1;padding:.8rem 1rem;background:#fff;border:2px solid #cbd5e1;border-radius:10px;font-weight:700;display:flex;justify-content:space-between;align-items:center;cursor:pointer;margin-top:.25rem;");
        header.setAttribute("role", "button");
        header.setAttribute("tabindex", "0");
        header.setAttribute("aria-expanded", String(isOpen));

        var right = el("div", "display:flex;align-items:center;gap:.5rem;");
        var badge = el("span", "font-size:.78rem;font-weight:600;background:#dcfce7;color:#15803d;padding:.15rem .6rem;border-radius:999px;", playedCount + " played / " + group.length);
        var icon = el("span", "font-size:.8rem;font-weight:800;color:#0f172a;background:#e2e8f0;padding:.2rem .6rem;border-radius:6px;", isOpen ? "▲ Collapse" : "▼ Expand");
        icon.className = "nj-collapse-icon";
        right.append(badge, icon);
        header.append(el("span", "", regionName), right);

        function toggleRegion() {
          var currentlyOpen = openReg.has(regionName);
          if (currentlyOpen) openReg.delete(regionName);
          else openReg.add(regionName);
          var nowOpen = query.length > 0 ? true : !currentlyOpen;
          header.setAttribute("aria-expanded", String(nowOpen));
          icon.textContent = nowOpen ? "▲ Collapse" : "▼ Expand";
          group.forEach(function (item) { item.card.style.display = nowOpen ? "" : "none"; });
        }
        header.onclick = toggleRegion;
        header.onkeydown = function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleRegion();
          }
        };

        list.appendChild(header);
        group.forEach(function (item) {
          item.card.style.display = isOpen ? "" : "none";
          list.appendChild(item.card);
        });
      });
    }

    var total = COURSES.length;
    var playedCountAll = playedIds.size;
    var percentage = Math.round(playedCountAll / total * 100);
    var statPlayed = document.getElementById("statPlayed");
    var statRemaining = document.getElementById("statRemaining");
    var statPct = document.getElementById("statPct");
    var progressLabel = document.getElementById("progressLabel");
    var progressFill = document.getElementById("progressFill");
    var statRounds = document.getElementById("statRounds");
    var statAverage = document.getElementById("statAvgScore");
    var statHandicap = document.getElementById("statHcp");

    if (statPlayed) statPlayed.textContent = playedCountAll + " / " + total;
    if (statRemaining) statRemaining.textContent = (total - playedCountAll) + " remaining";
    if (statPct) statPct.textContent = percentage + "%";
    if (progressLabel) progressLabel.textContent = "Overall NJ Progress: " + playedCountAll + " of " + total + " Courses (" + percentage + "%)";
    if (progressFill) progressFill.style.width = percentage + "%";
    if (statRounds) statRounds.textContent = rounds.length;
    if (statAverage) {
      statAverage.textContent = rounds.length
        ? "Avg Score: " + (rounds.reduce(function (sum, round) { return sum + Number(round.score || 0); }, 0) / rounds.length).toFixed(1)
        : "Avg Score: —";
    }
    if (statHandicap) {
      var differentials = rounds.filter(function (round) {
        return round.diff !== null && round.diff !== undefined && !isNaN(Number(round.diff));
      }).map(function (round) { return Number(round.diff); }).sort(function (a, b) { return a - b; });
      statHandicap.textContent = differentials.length
        ? (differentials.slice(0, Math.min(8, differentials.length)).reduce(function (sum, diff) { return sum + diff; }, 0) / Math.min(8, differentials.length) * .96).toFixed(1)
        : "—";
    }
        var countyGrid = document.getElementById("countyGrid");
    if (countyGrid) {
      var selectedCounty = countySelect ? countySelect.value : "ALL";
      var counts = {};
      COURSES.forEach(function (course) {
        if (!counts[course.county]) counts[course.county] = { total: 0, played: 0 };
        counts[course.county].total++;
        if (playedIds.has(Number(course.id))) counts[course.county].played++;
      });
      countyGrid.innerHTML = "";
      Object.keys(counts).sort().forEach(function (countyName) {
        var info = counts[countyName];
        var pct = Math.round(info.played / info.total * 100);
        var item = el("div");
        item.className = "county-item" + (selectedCounty === countyName ? " active" : "");
        var top = el("div", "", "");
        top.className = "county-item-top";
        top.append(el("span", "", countyName), el("span", "", info.played + "/" + info.total + " (" + pct + "%)"));
        var bar = el("div");
        bar.className = "county-mini-bar";
        var fill = el("div", "width:" + pct + "%");
        fill.className = "county-mini-fill";
        bar.appendChild(fill);
        item.append(top, bar);
        item.onclick = function () {
          if (countySelect) countySelect.value = countySelect.value === countyName ? "ALL" : countyName;
          if (typeof window.renderCourses === "function") window.renderCourses();
        };
        countyGrid.appendChild(item);
      });
    }

    updateCountyToggle();
    drawChart();
  }

  // Popup links are delegated because Leaflet creates popup DOM on demand.
  map.on("popupopen", function (event) {
    var popupNode = event.popup && event.popup.getElement ? event.popup.getElement() : null;
    if (!popupNode) return;
    var link = popupNode.querySelector(".nj-view-scorecard");
    if (!link) return;
    link.addEventListener("click", function (clickEvent) {
      clickEvent.preventDefault();
      clickEvent.stopPropagation();
      goToCourseCard(link.getAttribute("data-course-id"));
    });
  });

  var originalRenderCourses = window.renderCourses;
  window.renderCourses = function () {
    if (typeof originalRenderCourses === "function") originalRenderCourses();
    enhanceAll();
  };

  installCountyToggle();
  addEnhancementStyles();
  document.addEventListener("click", function (event) {
    if (event.target.closest(".tab-btn")) setTimeout(drawChart, 50);
  });

  setTimeout(function () {
    if (map && typeof map.invalidateSize === "function") map.invalidateSize();
    if (typeof window.renderCourses === "function") window.renderCourses();
  }, 250);
})();
