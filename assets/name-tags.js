/* ClassPetal name tags generator. Names stay in this browser (localStorage only). */
(function () {
  "use strict";
  var namesEl = document.getElementById("ntNames");
  var statusEl = document.getElementById("ntStatus");
  var outEl = document.getElementById("ntOut");
  if (!namesEl) return;

  var shared = CP.load("picker.list", "");
  if (shared && !namesEl.value) namesEl.value = shared;
  document.getElementById("ntSub").value = CP.load("nametags.sub", "");

  document.getElementById("ntSample").addEventListener("click", function () {
    namesEl.value = ["Amelia", "Ben", "Chloe", "Dev", "Ella", "Finn", "Grace", "Hassan", "Isla", "Jack", "Kavya", "Liam"].join("\n");
    statusEl.textContent = "Sample class loaded — press Make name tags. Replace it with your real list any time.";
  });

  document.getElementById("ntBtn").addEventListener("click", function () {
    var names = ClassPetal.parseNames(namesEl.value);
    if (!names.length) { statusEl.textContent = "Type at least one student name first."; outEl.innerHTML = ""; return; }
    CP.save("picker.list", namesEl.value);
    var size = document.getElementById("ntSize").value;      /* desk | large | small */
    var theme = document.getElementById("ntTheme").value;
    var sub = document.getElementById("ntSub").value.trim();
    CP.save("nametags.sub", sub);
    var showLetter = document.getElementById("ntLetter").checked;
    var copies = Math.min(4, Math.max(1, parseInt(document.getElementById("ntCopies").value, 10) || 1));

    function inner(name) {
      var first = Array.from(name.trim())[0] || "";
      var letter = showLetter && first
        ? '<div><span class="nt-letter" aria-hidden="true">' + CP.esc(first.toUpperCase()) + "</span></div>" : "";
      return letter + '<div class="nt-name">' + CP.esc(name) + "</div>" +
        (sub ? '<div class="nt-sub">' + CP.esc(sub) + "</div>" : "");
    }

    var tags = [];
    names.forEach(function (name) {
      for (var c = 0; c < copies; c++) {
        if (size === "desk") {
          tags.push('<div class="nt-tag ' + theme + '">' +
            '<div class="nt-half flip">' + inner(name) + "</div>" +
            '<div class="nt-fold">✂ fold here — stand on desk</div>' +
            '<div class="nt-half">' + inner(name) + "</div></div>");
        } else {
          tags.push('<div class="nt-tag ' + theme + '">' + inner(name) + "</div>");
        }
      }
    });

    outEl.innerHTML = '<div class="sheet"><p class="nt-cut">✂ Cut along the dashed lines' +
      (size === "desk" ? ", then fold each name plate in half so it stands on the desk like a tent." :
        " and stick or tape each label in place.") + "</p>" +
      '<div class="nt-grid nt-' + size + '">' + tags.join("") + "</div></div>";
    statusEl.textContent = tags.length + " name tag(s) ready for " + names.length +
      " children — press Print. Tick “Background graphics” for the colours, and test-print one page first to check the size.";
  });

  /* Regenerate from the current inputs first, so Print never produces a
     blank page (nothing made yet) or stale tags (inputs edited since). */
  document.querySelectorAll("[data-print]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.getElementById("ntBtn").click();
      if (outEl.innerHTML) window.print();
    });
  });
})();
