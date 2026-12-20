/* ClassPetal seating chart generator.
   Names come from the shared class list and stay in this browser only. */
(function () {
  "use strict";
  var namesEl = document.getElementById("seatNames");
  var apartEl = document.getElementById("seatApart");
  var titleEl = document.getElementById("seatTitle");
  var chartEl = document.getElementById("seatChart");
  var statusEl = document.getElementById("seatStatus");
  var selected = -1;

  namesEl.value = CP.load("picker.list", "") || CP.load("groups.list", "");
  apartEl.value = CP.load("seating.apart", "");
  titleEl.value = CP.load("seating.title", "");

  function settings() {
    return {
      mode: document.querySelector('input[name="seatMode"]:checked').value,
      rows: clampInt("seatRows", 5, 1, 12),
      cols: clampInt("seatCols", 6, 1, 10),
      tableSize: parseInt(document.getElementById("seatTableSize").value, 10) || 4,
      tables: clampInt("seatTables", 8, 1, 20)
    };
  }
  function clampInt(id, fallback, min, max) {
    var v = parseInt(document.getElementById(id).value, 10);
    if (isNaN(v)) v = fallback;
    return Math.max(min, Math.min(max, v));
  }
  function capacity(s) {
    return s.mode === "tables" ? s.tables * s.tableSize : s.rows * s.cols;
  }
  function syncModePanels() {
    var mode = document.querySelector('input[name="seatMode"]:checked').value;
    document.getElementById("seatRowsPanel").hidden = mode !== "rows";
    document.getElementById("seatTablesPanel").hidden = mode !== "tables";
  }
  document.querySelectorAll('input[name="seatMode"]').forEach(function (r) {
    r.addEventListener("change", syncModePanels);
  });

  var seats = CP.load("seating.seats", []);
  if (!Array.isArray(seats)) seats = [];

  function parsePairs(text) {
    return String(text || "").split(/\n/)
      .map(function (line) { return line.split(/\s*(?:,|&|\band\b)\s*/i).map(function (s) { return s.trim(); }); })
      .filter(function (p) { return p.length >= 2 && p[0] && p[1]; })
      .map(function (p) { return [p[0], p[1]]; });
  }
  /* Match keep-apart names to the class list, ignoring capital letters
     (same approach as the group maker's keep-apart logic). */
  function cleanPairs(pairs, names) {
    var byLower = {};
    names.forEach(function (n) { byLower[n.trim().toLowerCase()] = n; });
    return pairs.map(function (p) {
      var a = byLower[p[0].trim().toLowerCase()];
      var b = byLower[p[1].trim().toLowerCase()];
      return a && b && a !== b ? [a, b] : null;
    }).filter(Boolean);
  }

  /* Which seat indexes count as "next to each other" for keep-apart:
     side-by-side and front-to-back in rows; everyone at the same table. */
  function adjacentPairs(s) {
    var pairs = [], i, r, c, t, a, b;
    if (s.mode === "rows") {
      for (r = 0; r < s.rows; r++) {
        for (c = 0; c < s.cols; c++) {
          i = r * s.cols + c;
          if (c + 1 < s.cols) pairs.push([i, i + 1]);
          if (r + 1 < s.rows) pairs.push([i, i + s.cols]);
        }
      }
    } else {
      for (t = 0; t < s.tables; t++) {
        for (a = 0; a < s.tableSize; a++) {
          for (b = a + 1; b < s.tableSize; b++) {
            pairs.push([t * s.tableSize + a, t * s.tableSize + b]);
          }
        }
      }
    }
    return pairs;
  }
  function violations(seatArr, s, apartPairs) {
    if (!apartPairs.length) return 0;
    var bad = {};
    apartPairs.forEach(function (p) {
      bad[p[0] + "|" + p[1]] = true;
      bad[p[1] + "|" + p[0]] = true;
    });
    var score = 0;
    adjacentPairs(s).forEach(function (idx) {
      var a = seatArr[idx[0]], b = seatArr[idx[1]];
      if (a && b && bad[a + "|" + b]) score++;
    });
    return score;
  }

  function classNames() {
    var names = ClassPetal.parseNames(namesEl.value);
    if (document.getElementById("seatExcludeAbsent").checked) {
      var absent = CP.load("picker.absent", []);
      if (!Array.isArray(absent)) absent = [];
      var absentLower = absent.map(function (n) { return String(n).trim().toLowerCase(); });
      names = names.filter(function (n) { return absentLower.indexOf(n.trim().toLowerCase()) === -1; });
    }
    return names;
  }

  function save() {
    CP.save("seating.seats", seats);
    CP.save("seating.apart", apartEl.value);
    CP.save("seating.title", titleEl.value);
    CP.save("seating.settings", settings());
    if (namesEl.value.trim()) {
      CP.save("picker.list", namesEl.value);
      CP.save("groups.list", namesEl.value);
    }
  }

  function seatButton(name, i) {
    var cls = "seat" + (name ? "" : " empty") + (selected === i ? " selected" : "");
    return '<button type="button" class="' + cls + '" data-seat="' + i + '" title="' +
      (name ? "Click, then click another seat to swap" : "Empty seat — click to swap someone here") +
      '">' + (name ? CP.esc(name) : "Empty") + "</button>";
  }

  var hiddenCount = 0, hiddenWarned = false;
  function render() {
    var s = settings();
    var cap = capacity(s);
    if (selected >= cap) selected = -1;
    /* Pad up to the layout, but never truncate: shrinking the layout (or
       switching rows/tables) must not permanently lose seated students.
       Anyone beyond the current layout is kept and restored if it grows. */
    while (seats.length < cap) seats.push("");
    var arr = seats.slice(0, cap);
    hiddenCount = seats.slice(cap).filter(Boolean).length;
    if (hiddenCount) {
      statusEl.textContent = hiddenCount + " seated student(s) do not fit this smaller layout and are hidden — " +
        "make the layout bigger to bring them back, or shuffle to reseat everyone.";
      hiddenWarned = true;
    } else if (hiddenWarned) {
      hiddenWarned = false;
      statusEl.textContent = "Everyone fits again — your full seating chart is back.";
    }
    var html = "";
    if (titleEl.value.trim()) {
      html += '<h2 style="margin:0 0 10px">' + CP.esc(titleEl.value.trim()) + "</h2>";
    }
    html += '<div class="seat-front">Front of class<small>Whiteboard / teacher desk this way ↑</small></div>';
    if (s.mode === "rows") {
      html += '<div class="seat-rows">';
      for (var r = 0; r < s.rows; r++) {
        html += '<div class="seat-row">';
        for (var c = 0; c < s.cols; c++) {
          var i = r * s.cols + c;
          html += seatButton(arr[i], i);
        }
        html += "</div>";
      }
      html += "</div>";
    } else {
      html += '<div class="seat-tables">';
      for (var t = 0; t < s.tables; t++) {
        html += '<div class="seat-table of-' + s.tableSize + '"><h3>Table ' + (t + 1) +
          '</h3><div class="seat-cells">';
        for (var k = 0; k < s.tableSize; k++) {
          var j = t * s.tableSize + k;
          html += seatButton(arr[j], j);
        }
        html += "</div></div>";
      }
      html += "</div>";
    }
    chartEl.innerHTML = html;
    chartEl.querySelectorAll("[data-seat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = parseInt(btn.getAttribute("data-seat"), 10);
        if (selected === -1) {
          selected = i;
          statusEl.textContent = (seats[i] || "Empty seat") + " selected — now click the seat to swap with.";
          render();
        } else if (selected === i) {
          selected = -1;
          statusEl.textContent = "Selection cleared.";
          render();
        } else {
          var tmp = seats[selected];
          seats[selected] = seats[i];
          seats[i] = tmp;
          var a = seats[i] || "Empty seat", b = seats[selected] || "Empty seat";
          selected = -1;
          save(); render();
          statusEl.textContent = "Swapped " + a + " and " + b + ". Chart saved in your browser.";
        }
      });
    });
  }

  function place(names, shuffleIt) {
    var s = settings();
    if (!names.length) {
      statusEl.textContent = "Add your class list first (one name per line).";
      return;
    }
    if (s.mode === "tables" && capacity(s) < names.length) {
      s.tables = Math.min(20, Math.ceil(names.length / s.tableSize));
      document.getElementById("seatTables").value = s.tables;
    }
    if (capacity(s) < names.length) {
      statusEl.textContent = "That layout has " + capacity(s) + " seats but " + names.length +
        " students. " + (s.mode === "tables"
          ? "Use tables of 6 or split the class — 20 tables is the maximum here."
          : "Add a row or column, then try again.");
      return;
    }
    var apartPairs = cleanPairs(parsePairs(apartEl.value), names);
    var blanks = capacity(s) - names.length;
    var pool = names.concat(new Array(blanks).fill(""));
    var best = pool, bestScore = Infinity;
    var attempts = shuffleIt ? 400 : 1;
    for (var a = 0; a < attempts; a++) {
      var candidate = shuffleIt ? ClassPetal.shuffle(pool) : pool.slice();
      var score = violations(candidate, s, apartPairs);
      if (score < bestScore) { bestScore = score; best = candidate; }
      if (score === 0) break;
    }
    seats = best;
    selected = -1;
    save(); render();
    var msg = names.length + " students seated in " + capacity(s) + " seats" +
      (blanks ? " (" + blanks + " empty)" : "") + ".";
    if (apartPairs.length) {
      msg += bestScore === 0
        ? " All " + apartPairs.length + " keep-apart pair(s) are separated. 🎉"
        : " Best mix found still has " + bestScore + " keep-apart neighbour(s) — click two seats to swap, or shuffle again.";
    }
    msg += " Click any two seats to swap them.";
    statusEl.textContent = msg;
  }

  document.getElementById("seatShuffleBtn").addEventListener("click", function () {
    place(classNames(), true);
  });
  document.getElementById("seatOrderBtn").addEventListener("click", function () {
    place(classNames().slice().sort(function (a, b) { return a.localeCompare(b); }), false);
  });
  document.getElementById("seatPrintBtn").addEventListener("click", function () {
    if (!seats.some(Boolean)) { statusEl.textContent = "Shuffle seats first, then print your chart."; return; }
    window.print();
  });
  document.getElementById("seatCopyBtn").addEventListener("click", function () {
    if (!seats.some(Boolean)) { statusEl.textContent = "Shuffle seats first, then copy your chart."; return; }
    var s = settings();
    var lines = [];
    if (titleEl.value.trim()) lines.push(titleEl.value.trim());
    lines.push("FRONT OF CLASS");
    if (s.mode === "rows") {
      for (var r = 0; r < s.rows; r++) {
        lines.push("Row " + (r + 1) + ": " +
          seats.slice(r * s.cols, (r + 1) * s.cols).map(function (n) { return n || "—"; }).join(" | "));
      }
    } else {
      for (var t = 0; t < s.tables; t++) {
        lines.push("Table " + (t + 1) + ": " +
          seats.slice(t * s.tableSize, (t + 1) * s.tableSize).filter(Boolean).join(", "));
      }
    }
    var text = lines.join("\n");
    function done() { statusEl.textContent = "Seating chart copied — paste it into your planner or slides."; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { statusEl.textContent = text; });
    } else { statusEl.textContent = text; }
  });
  document.getElementById("seatClearBtn").addEventListener("click", function () {
    if (!confirm("Clear the saved seating chart? Your class list stays saved.")) return;
    seats = [];
    selected = -1;
    save(); render();
    statusEl.textContent = "Chart cleared. Shuffle to make a new one.";
  });

  ["seatRows", "seatCols", "seatTables", "seatTableSize"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", function () { selected = -1; save(); render(); });
  });
  document.querySelectorAll('input[name="seatMode"]').forEach(function (r) {
    r.addEventListener("change", function () { selected = -1; save(); render(); });
  });
  namesEl.addEventListener("input", function () {
    if (namesEl.value.trim()) { CP.save("picker.list", namesEl.value); CP.save("groups.list", namesEl.value); }
  });
  titleEl.addEventListener("input", function () { save(); render(); });
  apartEl.addEventListener("input", save);

  /* Restore last layout + chart. */
  var savedSettings = CP.load("seating.settings", null);
  if (savedSettings) {
    var radio = document.querySelector('input[name="seatMode"][value="' + savedSettings.mode + '"]');
    if (radio) radio.checked = true;
    if (savedSettings.rows) document.getElementById("seatRows").value = savedSettings.rows;
    if (savedSettings.cols) document.getElementById("seatCols").value = savedSettings.cols;
    if (savedSettings.tables) document.getElementById("seatTables").value = savedSettings.tables;
    if (savedSettings.tableSize) document.getElementById("seatTableSize").value = savedSettings.tableSize;
  }
  syncModePanels();
  render();
  if (seats.some(Boolean) && !hiddenCount) {
    statusEl.textContent = "Your saved seating chart is back. Shuffle for a new mix, or click two seats to swap.";
  }
})();
