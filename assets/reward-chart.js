/* ClassPetal reward chart maker. Names stay in this browser (localStorage only). */
(function () {
  "use strict";
  var namesEl = document.getElementById("rcNames");
  var statusEl = document.getElementById("rcStatus");
  var outEl = document.getElementById("rcOut");
  if (!namesEl) return;

  var shared = CP.load("picker.list", "");
  if (shared && !namesEl.value) namesEl.value = shared;
  document.getElementById("rcTitle").value = CP.load("reward.title", "Super Star Reward Chart");
  document.getElementById("rcGoal").value = CP.load("reward.goal", "being kind, trying my best and listening first time");
  document.getElementById("rcReward").value = CP.load("reward.reward", "choose a special job for the day");

  document.getElementById("rcSample").addEventListener("click", function () {
    namesEl.value = ["Amelia", "Ben", "Chloe", "Dev", "Ella", "Finn", "Grace", "Hassan", "Isla", "Jack", "Kavya", "Liam"].join("\n");
    statusEl.textContent = "Sample class loaded — press Make reward charts. Replace it with your real list any time.";
  });

  var COLUMNS = {
    days5: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    days7: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    stars10: null, stars20: null
  };

  function starCells(count) {
    var html = "";
    for (var i = 0; i < count; i++) html += '<span class="rc-cell" aria-hidden="true">☆</span>';
    return html;
  }

  document.getElementById("rcBtn").addEventListener("click", function () {
    var names = ClassPetal.parseNames(namesEl.value);
    if (!names.length) { statusEl.textContent = "Type at least one student name first."; outEl.innerHTML = ""; return; }
    CP.save("picker.list", namesEl.value);
    var title = document.getElementById("rcTitle").value.trim() || "Super Star Reward Chart";
    var goal = document.getElementById("rcGoal").value.trim();
    var reward = document.getElementById("rcReward").value.trim();
    CP.save("reward.title", title); CP.save("reward.goal", goal); CP.save("reward.reward", reward);
    var mode = document.getElementById("rcMode").value;       /* individual | class */
    var colsKey = document.getElementById("rcCols").value;    /* days5 | days7 | stars10 | stars20 */
    var theme = document.getElementById("rcTheme").value;
    var days = COLUMNS[colsKey];
    var starCount = colsKey === "stars20" ? 20 : 10;

    function goalLine(whose) {
      return goal ? '<p class="rc-goal">' + whose + " goal: <b>" + CP.esc(goal) + "</b></p>" : "";
    }
    function rewardLine(classChart) {
      if (!reward) return "";
      return classChart
        ? '<p class="rc-reward">When our chart is full, we can <b>' + CP.esc(reward) + "</b> 🎉</p>"
        : '<p class="rc-reward">When my chart is full, I can <b>' + CP.esc(reward) + "</b> 🎉</p>";
    }

    if (mode === "class") {
      var head, body;
      if (days) {
        head = "<tr><th>Name</th>" + days.map(function (d) { return "<th>" + d + "</th>"; }).join("") + "</tr>";
        body = names.map(function (n) {
          return '<tr><td class="rc-who">' + CP.esc(n) + "</td>" +
            days.map(function () { return '<td class="rc-box">☆</td>'; }).join("") + "</tr>";
        }).join("");
      } else {
        var nums = [];
        for (var i = 1; i <= starCount; i++) nums.push(i);
        head = "<tr><th>Name</th>" + nums.map(function (n) { return "<th>" + n + "</th>"; }).join("") + "</tr>";
        body = names.map(function (n) {
          return '<tr><td class="rc-who">' + CP.esc(n) + "</td>" +
            nums.map(function () { return '<td class="rc-box">☆</td>'; }).join("") + "</tr>";
        }).join("");
      }
      outEl.innerHTML = '<div class="sheet rc-sheet"><div class="rc-chart ' + theme + '">' +
        "<p>⭐ ⭐ ⭐</p><h2>" + CP.esc(title) + "</h2>" + goalLine("Our") +
        '<table class="rc-table"><thead>' + head + "</thead><tbody>" + body + "</tbody></table>" +
        rewardLine(true) +
        "</div></div>";
      statusEl.textContent = "One class chart for " + names.length + " children ready — press Print. Tick “Background graphics” for the colours.";
      return;
    }

    outEl.innerHTML = names.map(function (name) {
      var grid;
      if (days) {
        grid = '<table class="rc-table"><thead><tr>' +
          days.map(function (d) { return "<th>" + d + "</th>"; }).join("") + "</tr></thead><tbody><tr>" +
          days.map(function () { return '<td class="rc-box">☆</td>'; }).join("") + "</tr></tbody></table>" +
          '<p class="hint">Colour a star, add a sticker, or draw a smiley each day you meet your goal.</p>';
      } else {
        grid = '<div class="rc-stars">' + starCells(starCount) + "</div>" +
          '<p class="hint">Colour a star or add a sticker every time you meet your goal.</p>';
      }
      return '<div class="sheet rc-sheet"><div class="rc-chart ' + theme + '">' +
        "<p>⭐ ⭐ ⭐</p><h2>" + CP.esc(title) + "</h2>" +
        '<p class="rc-name">' + CP.esc(name) + "</p>" + goalLine("My") + grid + rewardLine(false) +
        "</div></div>";
    }).join("");
    statusEl.textContent = names.length + " reward chart(s) ready — press Print. Tick “Background graphics” for the colours.";
  });

  /* Regenerate from the current inputs first, so Print never produces a
     blank page (nothing made yet) or a stale chart (inputs edited since). */
  document.querySelectorAll("[data-print]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.getElementById("rcBtn").click();
      if (outEl.innerHTML) window.print();
    });
  });
})();
