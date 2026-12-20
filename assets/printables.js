/* Printable generators: name tracing, bingo cards, certificates. All in-browser. */
(function () {
  "use strict";

  /* ---------- Name tracing ---------- */
  var traceBtn = document.getElementById("traceBtn");
  if (traceBtn) {
    var shared = CP.load("picker.list", "");
    var traceNamesEl = document.getElementById("traceNames");
    if (shared && !traceNamesEl.value) traceNamesEl.value = shared;
    traceBtn.addEventListener("click", function () {
      var items = ClassPetal.parseNames(document.getElementById("traceNames").value);
      var rows = parseInt(document.getElementById("traceRows").value, 10) || 4;
      var out = document.getElementById("traceOut");
      var status = document.getElementById("traceStatus");
      if (!items.length) { status.textContent = "Type at least one name or word first."; return; }
      status.textContent = items.length + " worksheet(s) ready - press Print.";
      out.innerHTML = items.map(function (item) {
        var lines = "";
        for (var i = 0; i < rows; i++) {
          var fade = i === rows - 1 ? ' style="opacity:.35"' : "";
          lines += '<div class="trace-line"' + fade + ">" + CP.esc(item) + " " + CP.esc(item) + "</div>";
        }
        lines += '<div class="trace-line" aria-hidden="true">&nbsp;</div>';
        return '<div class="sheet"><h2>Trace your name</h2>' +
          '<p class="trace-name">Name: ______________________ &nbsp; Date: ____________</p>' +
          lines + '<p class="hint">Trace the dotted letters slowly. Start at the top!</p></div>';
      }).join("");
    });
  }

  /* ---------- Bingo ---------- */
  var bingoBtn = document.getElementById("bingoBtn");
  if (bingoBtn) {
    bingoBtn.addEventListener("click", function () {
      var words = ClassPetal.parseNames(document.getElementById("bingoWords").value);
      var count = Math.min(100, Math.max(1, parseInt(document.getElementById("bingoCount").value, 10) || 10));
      var free = document.getElementById("bingoFree").checked;
      var title = document.getElementById("bingoTitle").value.trim() || "Bingo";
      var out = document.getElementById("bingoOut");
      var status = document.getElementById("bingoStatus");
      var cards = ClassPetal.bingoCards(words, count, free);
      if (!cards.length) {
        status.textContent = "You need at least " + (free ? 24 : 25) +
          " different words for a 5x5 card. You have " + words.length + ".";
        out.innerHTML = ""; return;
      }
      status.textContent = cards.length + " unique card(s) ready, plus a caller sheet - press Print.";
      var caller = '<div class="sheet"><h2>Caller sheet - ' + CP.esc(title) + "</h2>" +
        '<p class="hint">Cut into slips or tick each word as you call it.</p><div class="roster" style="justify-content:flex-start">' +
        words.map(function (w) { return '<span class="tag">☐ ' + CP.esc(w) + "</span>"; }).join("") + "</div></div>";
      out.innerHTML = caller + cards.map(function (cells, i) {
        return '<div class="sheet"><h2>' + CP.esc(title) + "</h2>" +
          '<p class="trace-name">Name: ______________________ &nbsp; Card ' + (i + 1) + "</p>" +
          '<div class="bingo-grid">' + cells.map(function (c) {
            return c === "FREE" ? '<div class="free">★ FREE</div>' : "<div>" + CP.esc(c) + "</div>";
          }).join("") + "</div></div>";
      }).join("");
    });
  }

  /* ---------- Certificates ---------- */
  var certBtn = document.getElementById("certBtn");
  if (certBtn) {
    var certNamesEl = document.getElementById("certNames");
    var sharedNames = CP.load("picker.list", "");
    if (sharedNames && !certNamesEl.value) certNamesEl.value = sharedNames;
    var presetEl = document.getElementById("certPreset");
    if (presetEl) presetEl.addEventListener("change", function () {
      var parts = presetEl.value.split("|");
      if (parts.length === 2) {
        document.getElementById("certAward").value = parts[0];
        document.getElementById("certReason").value = parts[1];
      }
    });
    var dateEl = document.getElementById("certDate");
    if (!dateEl.value) dateEl.value = new Date().toISOString().slice(0, 10);
    certBtn.addEventListener("click", function () {
      var names = ClassPetal.parseNames(document.getElementById("certNames").value);
      var award = document.getElementById("certAward").value.trim() || "Star Student";
      var reason = document.getElementById("certReason").value.trim() ||
        "for wonderful work and a brilliant attitude in class";
      var teacher = document.getElementById("certTeacher").value.trim();
      var theme = document.getElementById("certTheme").value;
      var dateText = dateEl.value
        ? new Date(dateEl.value + "T12:00:00").toLocaleDateString(undefined,
            { year: "numeric", month: "long", day: "numeric" })
        : "";
      var out = document.getElementById("certOut");
      var status = document.getElementById("certStatus");
      if (!names.length) { status.textContent = "Type at least one student name first."; return; }
      status.textContent = names.length + " certificate(s) ready - press Print (landscape works best).";
      out.innerHTML = names.map(function (name) {
        return '<div class="sheet"><div class="cert ' + theme + '">' +
          "<p>★ ★ ★</p><h2>" + CP.esc(award) + " Certificate</h2>" +
          "<p>This certificate is proudly presented to</p>" +
          '<div class="who">' + CP.esc(name) + "</div>" +
          '<p class="what">' + CP.esc(reason) + "</p>" +
          '<div class="sig"><span>Date: ' + CP.esc(dateText) + "</span>" +
          "<span>" + (teacher ? CP.esc(teacher) : "Teacher") + " __________________</span></div>" +
          "</div></div>";
      }).join("");
    });
  }

  document.querySelectorAll("[data-print]").forEach(function (btn) {
    btn.addEventListener("click", function () { window.print(); });
  });
})();
