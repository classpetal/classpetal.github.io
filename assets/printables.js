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
      var style = document.getElementById("traceStyle").value;
      var letterCase = document.getElementById("traceCase").value;
      var showStart = document.getElementById("traceStart").checked;
      function cased(s) {
        if (letterCase === "upper") return s.toUpperCase();
        if (letterCase === "lower") return s.toLowerCase();
        if (letterCase === "title") return s.replace(/\S+/g, function (w) {
          return w.charAt(0).toUpperCase() + w.slice(1);
        });
        return s;
      }
      var out = document.getElementById("traceOut");
      var status = document.getElementById("traceStatus");
      if (!items.length) {
        status.textContent = "Type at least one name or word first.";
        out.innerHTML = ""; return;
      }
      status.textContent = items.length + " worksheet(s) ready - press Print.";
      out.innerHTML = items.map(function (item) {
        var word = cased(item);
        /* The word is printed twice per line at 2.6rem with nowrap +
           overflow:hidden (style.css), so long names were silently
           clipped, especially on A4. Scale the size to the repeated
           length: the rem cap fits the printed sheet, the vw cap fits
           narrow screens. print-color-adjust keeps the ruled-line
           background in print without "Background graphics". */
        var chars = Math.max(1, Array.from(word).length * 2 + 1);
        var sizeRem = Math.min(2.6, 44 / chars).toFixed(2);
        var sizeVw = (105 / chars).toFixed(2);
        var lineStyle = "font-size:min(" + sizeRem + "rem," + sizeVw + "vw);" +
          "letter-spacing:.1em;-webkit-print-color-adjust:exact;print-color-adjust:exact";
        var lines = "";
        for (var i = 0; i < rows; i++) {
          var opacity = style === "fade"
            ? Math.max(0.12, 1 - (i / Math.max(1, rows - 1)) * 0.85)
            : (i === rows - 1 ? 0.35 : 1);
          var dot = showStart ? '<span class="start-dot" aria-hidden="true">●</span>' : "";
          lines += '<div class="trace-line trace-' + style + '" style="opacity:' + opacity + ";" + lineStyle + '">' +
            dot + CP.esc(word) + " " + CP.esc(word) + "</div>";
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
    var BINGO_PRESETS = {
      sight: { title: "Sight Word Bingo", words: "the, and, is, in, it, you, that, he, was, for, on, are, with, as, I, his, they, be, at, one, have, this, from, or, had, by, hot, but, some, what" },
      maths: { title: "Maths Bingo", words: "2+2, 3+3, 4+4, 5+5, 6+6, 7+7, 8+8, 9+9, 10+10, 5+3, 7+2, 9+1, 6+4, 8+3, 4+7, 10-2, 10-5, 9-3, 8-4, 7-2, 2x2, 2x3, 2x4, 2x5, 3x3, 5x2, 5x5, 10x2, 10x5, 10x10" },
      alphabet: { title: "Alphabet Bingo", words: "Aa, Bb, Cc, Dd, Ee, Ff, Gg, Hh, Ii, Jj, Kk, Ll, Mm, Nn, Oo, Pp, Qq, Rr, Ss, Tt, Uu, Vv, Ww, Xx, Yy, Zz" },
      animals: { title: "Animal Bingo", words: "🦁 lion, 🐘 elephant, 🦒 giraffe, 🐵 monkey, 🦓 zebra, 🐼 panda, 🦊 fox, 🐸 frog, 🦉 owl, 🐢 turtle, 🦋 butterfly, 🐙 octopus, 🦄 unicorn, 🐳 whale, 🦩 flamingo, 🐧 penguin, 🦘 kangaroo, 🐨 koala, 🦔 hedgehog, 🐰 rabbit, 🦆 duck, 🐷 pig, 🐮 cow, 🐴 horse, 🐶 dog, 🐱 cat" }
    };
    document.querySelectorAll("[data-bingo-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var preset = BINGO_PRESETS[btn.getAttribute("data-bingo-preset")];
        if (!preset) return;
        document.getElementById("bingoWords").value = preset.words;
        document.getElementById("bingoTitle").value = preset.title;
        document.getElementById("bingoStatus").textContent =
          preset.title + " words loaded — press Make bingo cards.";
      });
    });
    var lastBingoMade = null;
    function bingoSignature() {
      return ["bingoWords", "bingoTitle", "bingoCount", "bingoSize", "bingoPerPage", "bingoFreeText"]
        .map(function (id) { return document.getElementById(id).value; })
        .concat(document.getElementById("bingoFree").checked).join("|");
    }
    function makeBingo() {
      var words = ClassPetal.parseNames(document.getElementById("bingoWords").value);
      var count = Math.min(100, Math.max(1, parseInt(document.getElementById("bingoCount").value, 10) || 10));
      document.getElementById("bingoCount").value = count;
      var free = document.getElementById("bingoFree").checked;
      var size = parseInt(document.getElementById("bingoSize").value, 10) || 5;
      var perPage = document.getElementById("bingoPerPage").value;
      var freeText = document.getElementById("bingoFreeText").value.trim() || "FREE";
      var title = document.getElementById("bingoTitle").value.trim() || "Bingo";
      var out = document.getElementById("bingoOut");
      var status = document.getElementById("bingoStatus");
      var cards = ClassPetal.bingoCards(words, count, free, null, size);
      if (!cards.length) {
        var need = size * size - (free && size % 2 === 1 ? 1 : 0);
        status.textContent = "You need at least " + need +
          " different words for a " + size + "x" + size + " card. You have " +
          ClassPetal.dedupeNames(words).length + " different words.";
        out.innerHTML = ""; lastBingoMade = null; return;
      }
      lastBingoMade = bingoSignature();
      status.textContent = cards.length + " unique card(s) ready, plus a caller sheet - press Print.";
      var caller = '<div class="sheet"><h2>Caller sheet - ' + CP.esc(title) + "</h2>" +
        '<p class="hint">Cut into slips or tick each word as you call it.</p><div class="roster" style="justify-content:flex-start">' +
        ClassPetal.dedupeNames(words).map(function (w) { return '<span class="tag">☐ ' + CP.esc(w) + "</span>"; }).join("") + "</div></div>";
      out.innerHTML = caller + cards.map(function (cells, i) {
        return '<div class="sheet bingo-sheet per-' + perPage + '"><h2>' + CP.esc(title) + "</h2>" +
          '<p class="trace-name">Name: ______________________ &nbsp; Card ' + (i + 1) + "</p>" +
          '<div class="bingo-grid" style="grid-template-columns:repeat(' + size + ',1fr)">' +
          cells.map(function (c, ci) {
            var isFree = free && size % 2 === 1 && ci === Math.floor(size * size / 2);
            return isFree ? '<div class="free">★ ' + CP.esc(freeText) + "</div>"
                          : "<div>" + CP.esc(c) + "</div>";
          }).join("") + "</div></div>";
      }).join("");
    }
    bingoBtn.addEventListener("click", makeBingo);
    var bingoPrintBtn = document.getElementById("bingoPrintBtn");
    if (bingoPrintBtn) bingoPrintBtn.addEventListener("click", function () {
      /* Never print a blank or stale set: generate first if needed. */
      var out = document.getElementById("bingoOut");
      if (!out.innerHTML || bingoSignature() !== lastBingoMade) makeBingo();
      if (out.innerHTML) window.print();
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
    var teacherEl = document.getElementById("certTeacher");
    var schoolEl = document.getElementById("certSchool");
    teacherEl.value = CP.load("cert.teacher", "");
    schoolEl.value = CP.load("cert.school", "");
    if (!dateEl.value) {
      /* Local today, not UTC: toISOString() shows yesterday/tomorrow
         near midnight depending on the teacher's timezone. */
      var today = new Date();
      dateEl.value = today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
    }
    certBtn.addEventListener("click", function () {
      var names = ClassPetal.parseNames(document.getElementById("certNames").value);
      var award = document.getElementById("certAward").value.trim() || "Star Student";
      var reason = document.getElementById("certReason").value.trim() ||
        "for wonderful work and a brilliant attitude in class";
      var teacher = teacherEl.value.trim();
      var school = schoolEl.value.trim();
      CP.save("cert.teacher", teacher);
      CP.save("cert.school", school);
      var theme = document.getElementById("certTheme").value;
      var orient = document.getElementById("certOrient").value;
      var dateText = dateEl.value
        ? new Date(dateEl.value + "T12:00:00").toLocaleDateString(undefined,
            { year: "numeric", month: "long", day: "numeric" })
        : "";
      var out = document.getElementById("certOut");
      var status = document.getElementById("certStatus");
      if (!names.length) {
        status.textContent = "Type at least one student name first.";
        out.innerHTML = ""; return;
      }
      status.textContent = names.length + " certificate(s) ready - press Print. In the print window choose " + orient + " and \u201cBackground graphics\u201d for the colours.";
      /* Inline styles work around shared style.css (not editable here):
         .cert also has page-break-after:always in print, which on top of
         .sheet's break risks a blank page after each/last certificate;
         long names/awards have no wrapping; colours need exact adjust. */
      var wrap = ' style="overflow-wrap:anywhere"';
      out.innerHTML = names.map(function (name) {
        return '<div class="sheet cert-sheet ' + orient + '">' +
          '<div class="cert ' + theme + '" style="page-break-after:auto;' +
          '-webkit-print-color-adjust:exact;print-color-adjust:exact">' +
          (school ? '<p class="cert-school"' + wrap + ">" + CP.esc(school) + "</p>" : "") +
          "<p>★ ★ ★</p><h2" + wrap + ">" + CP.esc(award) + " Certificate</h2>" +
          "<p>This certificate is proudly presented to</p>" +
          '<div class="who"' + wrap + ">" + CP.esc(name) + "</div>" +
          '<p class="what"' + wrap + ">" + CP.esc(reason) + "</p>" +
          '<div class="sig" style="flex-wrap:wrap;gap:8px"><span>Date: ' + CP.esc(dateText) + "</span>" +
          "<span>" + (teacher ? CP.esc(teacher) : "Teacher") + " __________________</span></div>" +
          "</div></div>";
      }).join("");
    });
  }

  document.querySelectorAll("[data-print]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      /* Tracing/certificates only: regenerate from current inputs so
         Print never yields a blank page or stale sheets. Bingo keeps
         its original behaviour (cards are random per generation). */
      if (traceBtn) {
        traceBtn.click();
        if (!document.getElementById("traceOut").innerHTML) return;
      } else if (certBtn) {
        certBtn.click();
        if (!document.getElementById("certOut").innerHTML) return;
      }
      window.print();
    });
  });
})();
