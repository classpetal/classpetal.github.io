(function () {
  "use strict";
  var listEl = document.getElementById("names");
  var outEl = document.getElementById("groups");
  var statusEl = document.getElementById("status");
  listEl.value = CP.load("picker.list", "") || CP.load("groups.list", "");

  var THEMES = {
    colours: ["Red", "Blue", "Green", "Yellow", "Purple", "Orange", "Pink", "Turquoise", "Silver", "Gold"],
    animals: ["Lions", "Owls", "Foxes", "Pandas", "Dolphins", "Eagles", "Tigers", "Koalas", "Zebras", "Penguins"],
    planets: ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"]
  };
  var lastGroups = [];
  function parsePairs(id) {
    return document.getElementById(id).value.split(/\n/)
      .map(function (line) { return line.split(/\s*(?:,|&|and)\s*/i).map(function (s) { return s.trim(); }); })
      .filter(function (p) { return p.length >= 2 && p[0] && p[1]; })
      .map(function (p) { return [p[0], p[1]]; });
  }
  function groupTitle(i) {
    var theme = document.getElementById("groupNames").value;
    if (theme !== "number" && THEMES[theme] && THEMES[theme][i]) return THEMES[theme][i] + " group";
    return "Group " + (i + 1);
  }
  function make() {
    var names = ClassPetal.parseNames(listEl.value);
    if (document.getElementById("excludeAbsent").checked) {
      var absent = CP.load("picker.absent", []);
      names = names.filter(function (n) { return absent.indexOf(n) === -1; });
    }
    var mode = document.querySelector('input[name="mode"]:checked').value;
    var value = parseInt(document.getElementById("value").value, 10) || 4;
    if (names.length < 2) {
      statusEl.textContent = "Please add at least 2 names (one per line).";
      outEl.innerHTML = ""; return;
    }
    CP.save("groups.list", listEl.value);
    CP.save("picker.list", listEl.value);
    var groups = ClassPetal.makeGroupsApart(names, mode, value, parsePairs("apart"), null, parsePairs("together"));
    lastGroups = groups;
    var roles = document.getElementById("roles").checked;
    var roleNames = ["Leader", "Reader", "Recorder", "Reporter", "Timekeeper", "Helper"];
    outEl.innerHTML = groups.map(function (g, i) {
      return '<div class="group-card"><h3>' + groupTitle(i) + "</h3><ul>" +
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
  document.getElementById("copyBtn").addEventListener("click", function () {
    if (!lastGroups.length) { statusEl.textContent = "Make some groups first, then copy them."; return; }
    var text = lastGroups.map(function (g, i) {
      return groupTitle(i) + ": " + g.join(", ");
    }).join("\n");
    function done() { statusEl.textContent = "Groups copied — paste them into your lesson plan or slides."; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { statusEl.textContent = text; });
    } else { statusEl.textContent = text; }
  });
})();
