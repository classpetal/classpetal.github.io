/* ClassPetal team scoreboard. State lives only in this browser (localStorage). */
(function () {
  "use strict";
  var PALETTE = [
    { name: "Teal", hex: "#0e7c7b" }, { name: "Coral", hex: "#e4572e" },
    { name: "Sky blue", hex: "#2d9cdb" }, { name: "Grape", hex: "#7b5ea7" },
    { name: "Pink", hex: "#e56399" }, { name: "Green", hex: "#2e9e5b" },
    { name: "Orange", hex: "#f08c00" }, { name: "Navy", hex: "#33506e" }
  ];
  var NAME_SETS = {
    colours: ["Red Team", "Blue Team", "Green Team", "Yellow Team", "Purple Team", "Orange Team", "Pink Team", "Turquoise Team"],
    animals: ["Lions", "Owls", "Foxes", "Pandas", "Dolphins", "Eagles", "Tigers", "Koalas"],
    planets: ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"],
    heroes: ["Superstars", "Champions", "Wizards", "Explorers", "Inventors", "Artists", "Athletes", "Thinkers"]
  };
  var MIN = 2, MAX = 8;

  var gridEl = document.getElementById("sbGrid");
  var setupEl = document.getElementById("sbSetupRows");
  var bannerEl = document.getElementById("sbBanner");
  var statusEl = document.getElementById("sbStatus");
  var targetEl = document.getElementById("sbTarget");

  function defaultState() {
    return {
      teams: [
        { name: "Red Team", colour: PALETTE[1].hex, score: 0 },
        { name: "Blue Team", colour: PALETTE[2].hex, score: 0 }
      ],
      target: 0, finished: false
    };
  }
  var state = CP.load("scoreboard.state", null);
  if (!state || !Array.isArray(state.teams) || state.teams.length < MIN) state = defaultState();
  state.teams = state.teams.slice(0, MAX).map(function (t, i) {
    t = t && typeof t === "object" ? t : {};
    return {
      name: String(t.name || ("Team " + (i + 1))).slice(0, 40),
      colour: /^#[0-9a-f]{6}$/i.test(t.colour || "") ? t.colour : PALETTE[i % PALETTE.length].hex,
      score: Math.max(0, Math.floor(t.score) || 0)
    };
  });
  state.target = Math.max(0, Math.floor(state.target) || 0);
  state.finished = !!state.finished;
  targetEl.value = state.target || "";

  function save() { CP.save("scoreboard.state", state); }
  function leaders() {
    var top = Math.max.apply(null, state.teams.map(function (t) { return t.score; }));
    if (top <= 0) return { top: top, idx: [] };
    var idx = [];
    state.teams.forEach(function (t, i) { if (t.score === top) idx.push(i); });
    return { top: top, idx: idx };
  }

  function render(popIndex) {
    var lead = leaders();
    var reached = state.target > 0 && lead.top >= state.target;
    var showWinner = state.finished || reached;
    gridEl.setAttribute("data-count", String(state.teams.length));
    gridEl.innerHTML = state.teams.map(function (t, i) {
      var isLead = lead.idx.indexOf(i) !== -1;
      var cls = "sb-team" + (showWinner && isLead ? " winner" : isLead ? " leading" : "");
      var badge = showWinner && isLead ? '<span class="sb-badge">👑 Winner</span>'
        : isLead ? '<span class="sb-badge">⭐ Leading</span>' : "";
      return '<div class="' + cls + '" style="--team:' + t.colour + '">' + badge +
        '<p class="sb-name">' + CP.esc(t.name) + "</p>" +
        '<div class="sb-score' + (popIndex === i ? " pop" : "") + '" aria-label="Score">' + t.score + "</div>" +
        '<div class="sb-points no-print">' +
        '<button type="button" class="minus" data-points="-1" data-team="' + i + '" aria-label="Take 1 point from ' + CP.esc(t.name) + '">−1</button>' +
        '<button type="button" data-points="1" data-team="' + i + '" aria-label="Add 1 point to ' + CP.esc(t.name) + '">+1</button>' +
        '<button type="button" data-points="5" data-team="' + i + '" aria-label="Add 5 points to ' + CP.esc(t.name) + '">+5</button>' +
        "</div></div>";
    }).join("");
    gridEl.querySelectorAll("[data-points]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = parseInt(btn.getAttribute("data-team"), 10);
        var delta = parseInt(btn.getAttribute("data-points"), 10);
        state.teams[i].score = Math.max(0, state.teams[i].score + delta);
        if (delta < 0) state.finished = false;
        save(); render(i);
      });
    });

    if (showWinner && lead.idx.length) {
      var names = lead.idx.map(function (i) { return state.teams[i].name; });
      bannerEl.innerHTML = '<span class="crown">👑</span> ' +
        CP.esc(names.join(" and ")) + (names.length > 1 ? " win" : " wins") +
        " with " + lead.top + (lead.top === 1 ? " point!" : " points!");
    } else if (lead.idx.length === 1) {
      bannerEl.textContent = state.teams[lead.idx[0]].name + " is in the lead!";
    } else if (lead.idx.length > 1) {
      bannerEl.textContent = "It's a tie at " + lead.top + " points!";
    } else {
      bannerEl.textContent = "Ready? First correct answer scores!";
    }
    document.getElementById("sbAddTeam").disabled = state.teams.length >= MAX;
    renderSetup();
  }

  function renderSetup() {
    setupEl.innerHTML = state.teams.map(function (t, i) {
      var swatches = PALETTE.map(function (c) {
        return '<button type="button" class="sb-swatch" data-colour="' + c.hex + '" data-team="' + i +
          '" style="background:' + c.hex + '" title="' + c.name + '" aria-label="' + c.name +
          ' for ' + CP.esc(t.name) + '" aria-pressed="' + (t.colour === c.hex) + '"></button>';
      }).join("");
      return '<div class="sb-setup-row">' +
        '<input type="text" maxlength="40" data-name="' + i + '" value="' + CP.esc(t.name) +
        '" aria-label="Team ' + (i + 1) + ' name">' +
        '<span class="sb-swatches">' + swatches + "</span>" +
        '<button type="button" class="secondary sb-remove" data-remove="' + i + '"' +
        (state.teams.length <= MIN ? " disabled" : "") + ">Remove</button></div>";
    }).join("");
    setupEl.querySelectorAll("[data-name]").forEach(function (input) {
      input.addEventListener("input", function () {
        var i = parseInt(input.getAttribute("data-name"), 10);
        var oldName = state.teams[i].name;
        state.teams[i].name = input.value.slice(0, 40);
        save();
        /* Update the card + banner without rebuilding the setup (keeps focus). */
        var card = gridEl.children[i];
        if (card) card.querySelector(".sb-name").textContent = state.teams[i].name || "Team " + (i + 1);
        if (oldName && bannerEl.textContent.indexOf(oldName) !== -1) {
          bannerEl.textContent = bannerEl.textContent.replace(oldName, state.teams[i].name || "Team " + (i + 1));
        }
      });
      input.addEventListener("change", function () {
        var i = parseInt(input.getAttribute("data-name"), 10);
        if (!state.teams[i].name.trim()) state.teams[i].name = "Team " + (i + 1);
        save(); render();
      });
    });
    setupEl.querySelectorAll("[data-colour]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = parseInt(btn.getAttribute("data-team"), 10);
        state.teams[i].colour = btn.getAttribute("data-colour");
        save(); render();
      });
    });
    setupEl.querySelectorAll("[data-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (state.teams.length <= MIN) return;
        state.teams.splice(parseInt(btn.getAttribute("data-remove"), 10), 1);
        save(); render();
        statusEl.textContent = state.teams.length + " teams on the board.";
      });
    });
  }

  document.getElementById("sbAddTeam").addEventListener("click", function () {
    if (state.teams.length >= MAX) return;
    var i = state.teams.length;
    state.teams.push({ name: "Team " + (i + 1), colour: PALETTE[i % PALETTE.length].hex, score: 0 });
    save(); render();
    statusEl.textContent = state.teams.length + " teams on the board. Rename them above.";
  });

  document.getElementById("sbPasteBtn").addEventListener("click", function () {
    var pasted = ClassPetal.parseNames(document.getElementById("sbPaste").value);
    var names = pasted.slice(0, MAX);
    if (names.length < MIN) {
      statusEl.textContent = "Paste at least 2 team names, one per line (up to 8).";
      return;
    }
    state.teams = names.map(function (n, i) {
      return { name: n.slice(0, 40), colour: PALETTE[i % PALETTE.length].hex, score: 0 };
    });
    state.finished = false;
    save(); render();
    statusEl.textContent = names.length + " teams ready — scores reset to zero. Press Full screen and start the game!" +
      (pasted.length > MAX ? " (Only the first " + MAX + " of your " + pasted.length + " names were used.)" : "");
  });

  document.getElementById("sbNameSet").addEventListener("change", function (e) {
    var set = NAME_SETS[e.target.value];
    if (!set) return;
    state.teams.forEach(function (t, i) { t.name = set[i]; });
    save(); render();
    statusEl.textContent = "Team names updated. Scores were kept.";
    e.target.value = "";
  });

  targetEl.addEventListener("change", function () {
    state.target = Math.max(0, Math.min(999, Math.floor(parseInt(targetEl.value, 10) || 0)));
    targetEl.value = state.target || "";
    save(); render();
    statusEl.textContent = state.target
      ? "Race to " + state.target + " — the first team there is crowned winner automatically."
      : "No target score. Use Finish game to crown the winner when you stop.";
  });

  document.getElementById("sbFinish").addEventListener("click", function () {
    var lead = leaders();
    if (!lead.idx.length) { statusEl.textContent = "No points yet — add some scores first, then finish."; return; }
    state.finished = true;
    save(); render();
    statusEl.textContent = "Game finished. Press Reset scores for a rematch with the same teams.";
  });

  document.getElementById("sbResetScores").addEventListener("click", function () {
    state.teams.forEach(function (t) { t.score = 0; });
    state.finished = false;
    save(); render();
    statusEl.textContent = "Scores reset. Same teams, fresh game!";
  });

  document.getElementById("sbResetAll").addEventListener("click", function () {
    if (!confirm("Start again with two fresh teams? Current names and scores will be cleared.")) return;
    state = defaultState();
    targetEl.value = "";
    document.getElementById("sbPaste").value = "";
    save(); render();
    statusEl.textContent = "Fresh board: Red Team vs Blue Team.";
  });

  document.getElementById("sbPrint").addEventListener("click", function () { window.print(); });

  render();
})();
