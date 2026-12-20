/* ClassPetal word search generator. Words are processed only in the browser. */
(function () {
  "use strict";
  var PRESETS = {
    sight: ["the", "and", "said", "look", "come", "here", "play", "jump", "help", "make", "went", "see", "you", "are", "can"],
    animals: ["cat", "dog", "lion", "tiger", "zebra", "monkey", "giraffe", "elephant", "rabbit", "turtle", "penguin", "dolphin", "kangaroo", "panda"],
    colours: ["red", "blue", "green", "yellow", "orange", "purple", "pink", "brown", "black", "white", "silver", "gold", "grey", "violet"],
    space: ["sun", "moon", "star", "earth", "mars", "venus", "saturn", "jupiter", "rocket", "planet", "comet", "orbit", "galaxy", "astronaut"]
  };
  var DIRS = {
    easy: [[0, 1], [1, 0]],
    medium: [[0, 1], [1, 0], [1, 1], [1, -1]],
    hard: [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]]
  };
  function parseWords(text) {
    var seen = {}, out = [];
    String(text || "").split(/[\n,;\s]+/).forEach(function (raw) {
      var folded = raw.normalize ? raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : raw;
      var w = folded.toUpperCase().replace(/[^A-Z]/g, "");
      if (w.length >= 2 && !seen[w]) { seen[w] = 1; out.push(w); }
    });
    return out;
  }
  function tryPlace(grid, size, word, dirs, rng) {
    for (var attempt = 0; attempt < 250; attempt++) {
      var d = dirs[Math.floor(rng() * dirs.length)];
      var r = Math.floor(rng() * size), c = Math.floor(rng() * size);
      var endR = r + d[0] * (word.length - 1), endC = c + d[1] * (word.length - 1);
      if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;
      var ok = true, cells = [];
      for (var i = 0; i < word.length; i++) {
        var rr = r + d[0] * i, cc = c + d[1] * i, cur = grid[rr][cc];
        if (cur && cur !== word[i]) { ok = false; break; }
        cells.push([rr, cc]);
      }
      if (!ok) continue;
      cells.forEach(function (cell, i) { grid[cell[0]][cell[1]] = word[i]; });
      return cells;
    }
    return null;
  }
  function generatePuzzle(words, size, level, rng) {
    rng = rng || Math.random;
    var dirs = DIRS[level] || DIRS.easy;
    var tooLong = words.filter(function (w) { return w.length > size; });
    var candidates = words.filter(function (w) { return w.length <= size; })
      .slice().sort(function (a, b) { return b.length - a.length; });
    var best = null;
    for (var restart = 0; restart < 40; restart++) {
      var grid = [], r, c;
      for (r = 0; r < size; r++) { grid.push([]); for (c = 0; c < size; c++) grid[r].push(""); }
      var placed = [], unplaced = [];
      candidates.forEach(function (w) {
        var cells = tryPlace(grid, size, w, dirs, rng);
        if (cells) placed.push({ word: w, cells: cells }); else unplaced.push(w);
      });
      if (!best || placed.length > best.placed.length) best = { grid: grid, placed: placed, unplaced: unplaced };
      if (!unplaced.length) break;
    }
    var letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    best.grid.forEach(function (row) {
      row.forEach(function (cell, i) { if (!cell) row[i] = letters[Math.floor(rng() * 26)]; });
    });
    return { grid: best.grid, placed: best.placed, unplaced: tooLong.concat(best.unplaced), size: size };
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { parseWords: parseWords, generatePuzzle: generatePuzzle, PRESETS: PRESETS };
    return;
  }
  var wordsEl = document.getElementById("wsWords"), titleEl = document.getElementById("wsTitle"),
    sizeEl = document.getElementById("wsSize"), levelEl = document.getElementById("wsLevel"),
    outEl = document.getElementById("wsOut"), statusEl = document.getElementById("wsStatus"),
    keyBtn = document.getElementById("wsKeyBtn"), showKey = false, current = null;
  function sheet(id, title, puzzle, isKey) {
    var found = {};
    if (isKey) puzzle.placed.forEach(function (p) { p.cells.forEach(function (cell) { found[cell[0] + "," + cell[1]] = 1; }); });
    var cells = "";
    puzzle.grid.forEach(function (row, r) {
      row.forEach(function (ch, c) {
        cells += '<div' + (found[r + "," + c] ? ' class="ws-found"' : "") + ">" + ch + "</div>";
      });
    });
    var bank = puzzle.placed.map(function (p) { return "<li>" + CP.esc(p.word.toLowerCase()) + "</li>"; }).join("");
    return '<div class="sheet ws-sheet" id="' + id + '"' + (isKey && !showKey ? ' hidden' : "") + ">" +
      '<p class="ws-name">Name: ______________________ &nbsp; Date: ______________</p>' +
      "<h2>" + CP.esc(title) + (isKey ? " — answer key" : "") + "</h2>" +
      '<p class="hint" style="text-align:center">' + (isKey ? "Highlighted letters show where each word is hidden." : "Find each word in the word bank. Words can go " + (levelEl.value === "easy" ? "across or down." : levelEl.value === "medium" ? "across, down or diagonally." : "across, down, diagonally or backwards.")) + "</p>" +
      '<div class="ws-grid" style="grid-template-columns:repeat(' + puzzle.size + ',1fr)">' + cells + "</div>" +
      '<h3 style="text-align:center">Word bank</h3><ul class="ws-bank">' + bank + "</ul></div>";
  }
  function render() {
    var words = parseWords(wordsEl.value);
    if (!words.length) { current = null; statusEl.textContent = "Add at least one word (two letters or more) to make a puzzle."; outEl.innerHTML = ""; return; }
    var size = parseInt(sizeEl.value, 10);
    current = generatePuzzle(words, size, levelEl.value);
    if (!current.placed.length) {
      statusEl.textContent = "None of those words fit a " + size + " × " + size + " grid. Could not fit: " +
        current.unplaced.join(", ") + ". Shorten the words or choose a bigger grid.";
      current = null; outEl.innerHTML = ""; return;
    }
    var title = titleEl.value.trim() || "Word Search";
    outEl.innerHTML = sheet("wsPuzzleSheet", title, current, false) + sheet("wsKeySheet", title, current, true);
    if (current.unplaced.length) {
      statusEl.textContent = "Puzzle made with " + current.placed.length + " of " + words.length + " words. Could not fit: " +
        current.unplaced.join(", ") + ". Try a bigger grid, a shorter list, or press Regenerate.";
    } else {
      statusEl.textContent = "Puzzle ready — all " + current.placed.length + " words hidden. Print it, or press Regenerate for a fresh version.";
    }
  }
  document.getElementById("wsBtn").addEventListener("click", render);
  document.getElementById("wsAgainBtn").addEventListener("click", render);
  keyBtn.addEventListener("click", function () {
    if (!current) { statusEl.textContent = "Make a word search first, then show the answer key."; return; }
    showKey = !showKey;
    keyBtn.setAttribute("aria-pressed", String(showKey));
    keyBtn.textContent = showKey ? "Hide answer key" : "Show answer key";
    var key = document.getElementById("wsKeySheet");
    if (key) key.hidden = !showKey;
  });
  function printMode(key) {
    if (!current) { statusEl.textContent = "Make a word search first, then print it."; return; }
    document.body.classList.toggle("printing-key", !!key);
    window.print();
  }
  window.addEventListener("afterprint", function () {
    document.body.classList.remove("printing-key");
  });
  document.getElementById("wsPrintBtn").addEventListener("click", function () { printMode(false); });
  document.getElementById("wsPrintKeyBtn").addEventListener("click", function () { printMode(true); });
  document.querySelectorAll("[data-ws-preset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var name = btn.getAttribute("data-ws-preset");
      if (!PRESETS[name]) return;
      wordsEl.value = PRESETS[name].join(", ");
      titleEl.value = { sight: "Sight Words Word Search", animals: "Animals Word Search", colours: "Colours Word Search", space: "Space Word Search" }[name];
      render();
    });
  });
  render();
})();
