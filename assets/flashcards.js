/* ClassPetal flashcard maker. Word lists stay in this browser (localStorage). */
(function () {
  "use strict";

  /* Sight-word presets in the style of the classic Dolch/Fry level lists:
     the most common words young readers meet again and again. Written out
     here as plain common-word lists, grouped by reading level. */
  var PRESETS = {
    preprimer: {
      title: "Pre-primer sight words",
      words: ["the", "and", "a", "I", "to", "in", "is", "you", "that", "it",
        "he", "was", "for", "on", "are", "with", "as", "his", "they", "be",
        "at", "one", "have", "this", "from", "or", "had", "by", "hot", "but",
        "some", "what", "there", "we", "can", "out", "other", "were", "all", "your"]
    },
    primer: {
      title: "Primer sight words",
      words: ["will", "up", "go", "see", "look", "my", "me", "like", "come", "here",
        "said", "play", "run", "jump", "help", "make", "find", "funny", "little", "down",
        "away", "big", "blue", "red", "yellow", "three", "two", "where", "not", "get",
        "into", "who", "now", "soon", "well", "went", "yes", "new", "must", "black"]
    },
    grade1: {
      title: "Grade 1 sight words",
      words: ["after", "again", "any", "ask", "by", "could", "every", "fly", "from", "give",
        "going", "has", "her", "him", "his", "how", "just", "know", "let", "live",
        "may", "of", "old", "once", "open", "over", "put", "round", "some", "stop",
        "take", "thank", "them", "then", "think", "walk", "were", "when", "over", "an"]
    },
    grade2: {
      title: "Grade 2 sight words",
      words: ["always", "around", "because", "been", "before", "best", "both", "buy", "call", "cold",
        "does", "don't", "fast", "first", "five", "found", "gave", "goes", "green", "its",
        "made", "many", "off", "or", "pull", "read", "right", "sing", "sit", "sleep",
        "tell", "their", "these", "those", "upon", "us", "use", "very", "wash", "which",
        "why", "wish", "work", "would", "write", "your"]
    },
    colours: {
      title: "Colours and numbers",
      words: ["🔴 red", "🔵 blue", "🟢 green", "🟡 yellow", "🟠 orange", "🟣 purple", "🩷 pink", "🟤 brown",
        "⚫ black", "⚪ white", "one", "two", "three", "four", "five",
        "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "twenty", "hundred"]
    },
    animals: {
      title: "Animal words",
      words: ["🦁 lion", "🐘 elephant", "🦒 giraffe", "🐵 monkey", "🦓 zebra", "🐼 panda",
        "🦊 fox", "🐸 frog", "🦉 owl", "🐢 turtle", "🦋 butterfly", "🐙 octopus",
        "🐧 penguin", "🦘 kangaroo", "🐨 koala", "🐰 rabbit", "🦆 duck", "🐷 pig",
        "🐮 cow", "🐴 horse", "🐶 dog", "🐱 cat", "🐟 fish", "🐝 bee"]
    }
  };
  /* De-duplicate preset words (levels overlap in real lists). */
  Object.keys(PRESETS).forEach(function (k) {
    PRESETS[k].words = ClassPetal.dedupeNames(PRESETS[k].words);
  });

  var PER_PAGE = { large: 4, medium: 9, small: 12 };
  var COLS = { large: 2, medium: 3, small: 4 };

  var wordsEl = document.getElementById("fcWords");
  var outEl = document.getElementById("fcOut");
  var statusEl = document.getElementById("fcStatus");

  var savedWords = CP.load("flashcards.words", "");
  wordsEl.value = typeof savedWords === "string" ? savedWords : "";
  ["fcSize", "fcMode", "fcCase", "fcTheme"].forEach(function (id) {
    var saved = CP.load("flashcards." + id, "");
    var el = document.getElementById(id);
    var valid = Array.prototype.some.call(el.options, function (o) { return o.value === saved; });
    if (saved && valid) el.value = saved;
  });
  document.getElementById("fcShuffle").checked = CP.load("flashcards.shuffle", false);
  document.getElementById("fcHintFront").checked = CP.load("flashcards.hintFront", false);

  document.querySelectorAll("[data-fc-preset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var preset = PRESETS[btn.getAttribute("data-fc-preset")];
      if (!preset) return;
      wordsEl.value = preset.words.join("\n");
      statusEl.textContent = preset.title + ": " + preset.words.length +
        " words loaded. Edit them if you like, then press Make flashcards.";
      make();
    });
  });

  /* One card per line: "word" or "word | hint or sentence for the back".
     Commas also separate plain words, so a pasted spelling list works. */
  function parseCards(text) {
    var cards = [];
    String(text || "").split(/\n/).forEach(function (line) {
      line = line.trim();
      if (!line) return;
      if (line.indexOf("|") !== -1) {
        var parts = line.split("|");
        var word = parts[0].trim();
        var hint = parts.slice(1).join("|").trim();
        if (word) cards.push({ word: word, hint: hint });
      } else {
        line.split(/[,;]+/).forEach(function (w) {
          w = w.trim();
          if (w) cards.push({ word: w, hint: "" });
        });
      }
    });
    return cards;
  }

  function cased(word, mode) {
    if (mode === "upper") return word.toUpperCase();
    if (mode === "lower") return word.toLowerCase();
    if (mode === "title") return word.replace(/\S+/g, function (w) {
      return w.replace(/[a-z]/i, function (ch) { return ch.toUpperCase(); });
    });
    return word;
  }

  function frontCard(card, caseMode, hintFront) {
    return '<div class="fc-card"><span class="fc-word">' + CP.esc(cased(card.word, caseMode)) + "</span>" +
      (hintFront && card.hint ? '<span class="fc-hint">' + CP.esc(card.hint) + "</span>" : "") +
      "</div>";
  }
  function backCard(card, caseMode) {
    var word = cased(card.word, caseMode);
    var body = card.hint
      ? '<span class="fc-hint" style="font-size:1.15rem">' + CP.esc(card.hint) + "</span>"
      : '<span class="fc-hint">Read it • Spell it<br>Say a sentence with “' + CP.esc(word) + '”</span>';
    return '<div class="fc-card"><span class="fc-back-label">★ ' + CP.esc(word) + "</span>" + body + "</div>";
  }
  var BLANK = '<div class="fc-card fc-blank" aria-hidden="true"></div>';

  function chunk(arr, n) {
    var out = [];
    for (var i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
    return out;
  }
  /* For double-sided printing (flip on long edge) each row of backs must be
     mirrored left-to-right so it lands behind its own front. */
  function mirrorRows(cards, cols) {
    var out = [];
    for (var i = 0; i < cards.length; i += cols) {
      out = out.concat(cards.slice(i, i + cols).reverse());
    }
    return out;
  }

  function sheet(cardsHtml, size, theme, label) {
    return '<div class="fc-sheet fc-theme-' + theme + '"><h3>' + label + "</h3>" +
      '<div class="fc-grid size-' + size + '">' + cardsHtml.join("") + "</div></div>";
  }

  var lastMade = null;
  function signature() {
    return [wordsEl.value, document.getElementById("fcSize").value,
      document.getElementById("fcMode").value, document.getElementById("fcCase").value,
      document.getElementById("fcTheme").value, document.getElementById("fcShuffle").checked,
      document.getElementById("fcHintFront").checked].join("|");
  }

  function make() {
    var cards = parseCards(wordsEl.value);
    if (!cards.length) {
      statusEl.textContent = "Add some words first — or tap a sight-word preset above.";
      outEl.innerHTML = "";
      return;
    }
    var totalCards = cards.length;
    if (cards.length > 200) cards = cards.slice(0, 200);
    var size = PER_PAGE[document.getElementById("fcSize").value] ? document.getElementById("fcSize").value : "medium";
    var mode = document.getElementById("fcMode").value;
    var caseMode = document.getElementById("fcCase").value;
    var theme = document.getElementById("fcTheme").value;
    var shuffle = document.getElementById("fcShuffle").checked;
    var hintFront = document.getElementById("fcHintFront").checked;
    if (shuffle) cards = ClassPetal.shuffle(cards);

    CP.save("flashcards.words", wordsEl.value);
    ["fcSize", "fcMode", "fcCase", "fcTheme"].forEach(function (id) {
      CP.save("flashcards." + id, document.getElementById(id).value);
    });
    CP.save("flashcards.shuffle", shuffle);
    CP.save("flashcards.hintFront", hintFront);

    var perPage = PER_PAGE[size], cols = COLS[size];
    var pages = chunk(cards, perPage);
    var html = "";
    pages.forEach(function (pageCards, p) {
      var fronts = pageCards.map(function (c) { return frontCard(c, caseMode, hintFront); });
      while (fronts.length < perPage) fronts.push(BLANK);
      html += sheet(fronts, size, theme,
        (mode === "frontback" ? "Fronts" : "Flashcards") + " — sheet " + (p + 1) + " of " + pages.length);
      if (mode === "frontback") {
        var padded = pageCards.slice();
        while (padded.length < perPage) padded.push(null);
        var backs = mirrorRows(padded, cols).map(function (c) { return c ? backCard(c, caseMode) : BLANK; });
        html += sheet(backs, size, theme,
          "Backs — sheet " + (p + 1) + " (print double-sided, flip on long edge)");
      }
    });
    outEl.innerHTML = html;
    lastMade = signature();
    statusEl.textContent = cards.length + " flashcard(s) on " + pages.length + " sheet(s)" +
      (totalCards > 200 ? " (only the first 200 of your " + totalCards + " words)" : "") +
      (mode === "frontback"
        ? ". Print double-sided, flip on the long edge, then cut along the dashed lines."
        : ". Press Print, then cut along the dashed lines.");
  }

  document.getElementById("fcBtn").addEventListener("click", make);
  document.getElementById("fcPrintBtn").addEventListener("click", function () {
    /* Regenerate if anything changed since the preview (but not on every
       print, so a shuffled preview prints exactly as shown). */
    if (!outEl.innerHTML || signature() !== lastMade) make();
    if (outEl.innerHTML) window.print();
  });
  ["fcSize", "fcMode", "fcCase", "fcTheme", "fcShuffle", "fcHintFront"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", function () {
      if (wordsEl.value.trim()) make();
    });
  });

  if (wordsEl.value.trim()) make();
})();
