(function () {
  "use strict";
  var listEl = document.getElementById("names");
  var outEl = document.getElementById("groups");
  var statusEl = document.getElementById("status");
  listEl.value = CP.load("picker.list", "") || CP.load("groups.list", "");

  function make() {
    var names = ClassPetal.parseNames(listEl.value);
    var mode = document.querySelector('input[name="mode"]:checked').value;
    var value = parseInt(document.getElementById("value").value, 10) || 4;
    if (names.length < 2) {
      statusEl.textContent = "Please add at least 2 names (one per line).";
      outEl.innerHTML = ""; return;
    }
    CP.save("groups.list", listEl.value);
    var pairs = document.getElementById("apart").value.split(/\n/)
      .map(function (line) { return line.split(/\s*(?:,|&|and)\s*/i).map(function (s) { return s.trim(); }); })
      .filter(function (p) { return p.length >= 2 && p[0] && p[1]; })
      .map(function (p) { return [p[0], p[1]]; });
    var groups = ClassPetal.makeGroupsApart(names, mode, value, pairs);
    var roles = document.getElementById("roles").checked;
    var roleNames = ["Leader", "Reader", "Recorder", "Reporter", "Timekeeper", "Helper"];
    outEl.innerHTML = groups.map(function (g, i) {
      return '<div class="group-card"><h3>Group ' + (i + 1) + "</h3><ul>" +
        g.map(function (n, j) {
          return "<li>" + CP.esc(n) + (roles && roleNames[j] ? ' <span class="hint">(' + roleNames[j] + ")</span>" : "") + "</li>";
        }).join("") +
        "</ul></div>";
    }).join("");
    statusEl.textContent = names.length + " students in " + groups.length +
      " groups. Not happy? Shuffle again!";
  }
  document.getElementById("makeBtn").addEventListener("click", make);
  document.getElementById("printBtn").addEventListener("click", function () { window.print(); });
})();
