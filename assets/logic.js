/* ClassPetal core logic - pure functions, testable in Node and usable in browser. */
(function (root) {
  "use strict";

  function parseNames(text) {
    return String(text || "")
      .split(/[\n,;]+/)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 0; });
  }

  function shuffle(arr, rng) {
    var rand = rng || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* No-repeat picker: returns { pick, remaining }.
     When remaining is empty a fresh round starts from all names. */
  function pickNoRepeat(allNames, remaining, rng) {
    var pool = remaining && remaining.length ? remaining.slice() : allNames.slice();
    if (!pool.length) return { pick: null, remaining: [] };
    var rand = rng || Math.random;
    var idx = Math.floor(rand() * pool.length);
    var pick = pool[idx];
    pool.splice(idx, 1);
    return { pick: pick, remaining: pool };
  }

  /* Split names into groups. mode: "size" (students per group) or "count" (number of groups).
     Groups differ in size by at most 1. */
  function makeGroups(names, mode, value, rng) {
    var clean = names.slice();
    if (!clean.length) return [];
    var n = Math.max(1, Math.floor(value) || 1);
    var groupCount = mode === "count" ? Math.min(n, clean.length)
                                     : Math.ceil(clean.length / n);
    var shuffled = shuffle(clean, rng);
    var groups = [];
    for (var g = 0; g < groupCount; g++) groups.push([]);
    shuffled.forEach(function (name, i) { groups[i % groupCount].push(name); });
    return groups;
  }

  /* Generate `count` unique 5x5 bingo cards from words (needs >= 24 words for free centre,
     >= 25 without). Returns array of arrays of 25 cells; centre cell is "FREE" if freeCentre. */
  function bingoCards(words, count, freeCentre, rng) {
    var need = freeCentre ? 24 : 25;
    var unique = [];
    words.forEach(function (w) { if (unique.indexOf(w) === -1) unique.push(w); });
    if (unique.length < need) return [];
    var cards = [];
    var seen = {};
    var attempts = 0;
    while (cards.length < count && attempts < count * 200 + 200) {
      attempts++;
      var cells = shuffle(unique, rng).slice(0, need);
      if (freeCentre) cells.splice(12, 0, "FREE");
      var key = cells.join("|");
      if (seen[key]) continue;
      seen[key] = true;
      cards.push(cells);
    }
    return cards;
  }

  function formatTime(totalSeconds) {
    var s = Math.max(0, Math.ceil(totalSeconds));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  /* Groups with keep-apart pairs: retry shuffles until no pair shares a group
     (best effort after many attempts). pairs = [[nameA, nameB], ...] */
  function makeGroupsApart(names, mode, value, pairs, rng) {
    var cleanPairs = (pairs || []).filter(function (p) {
      return p && names.indexOf(p[0]) !== -1 && names.indexOf(p[1]) !== -1 && p[0] !== p[1];
    });
    if (!cleanPairs.length) return makeGroups(names, mode, value, rng);
    var best = null, bestScore = Infinity;
    for (var attempt = 0; attempt < 300; attempt++) {
      var groups = makeGroups(names, mode, value, rng);
      var score = 0;
      cleanPairs.forEach(function (p) {
        groups.forEach(function (g) {
          if (g.indexOf(p[0]) !== -1 && g.indexOf(p[1]) !== -1) score++;
        });
      });
      if (score < bestScore) { bestScore = score; best = groups; }
      if (score === 0) break;
    }
    return best;
  }

  var api = { parseNames: parseNames, shuffle: shuffle, pickNoRepeat: pickNoRepeat,
              makeGroups: makeGroups, makeGroupsApart: makeGroupsApart,
              bingoCards: bingoCards, formatTime: formatTime };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ClassPetal = api;
})(typeof window !== "undefined" ? window : globalThis);
