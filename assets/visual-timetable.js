/* ClassPetal visual timetable: now/next board + printable cards.
   The sequence is saved only in this browser (localStorage). */
(function () {
  "use strict";
  var boardEl = document.getElementById("vtBoard");
  if (!boardEl) return;

  var PRESETS = [
    ["🎒", "Arrival"], ["✋", "Register"], ["⭕", "Circle time"], ["🔤", "Phonics"],
    ["📖", "Reading"], ["✏️", "Writing"], ["✍️", "Handwriting"], ["🔢", "Maths"],
    ["🍎", "Snack"], ["⚽", "Playtime"], ["🎤", "Assembly"], ["🔬", "Science"],
    ["🎨", "Art"], ["🎵", "Music"], ["🏃", "PE"], ["💻", "Computing"],
    ["🌍", "Topic"], ["🏫", "Library"], ["🍽️", "Lunch"], ["🤫", "Quiet time"],
    ["📚", "Story time"], ["🧹", "Tidy up"], ["🌟", "Golden time"], ["🏠", "Home time"]
  ];
  var DEFAULT_SEQ = [
    { icon: "🎒", label: "Arrival", time: "8:45" },
    { icon: "🔤", label: "Phonics", time: "9:00" },
    { icon: "🔢", label: "Maths", time: "9:30" },
    { icon: "⚽", label: "Playtime", time: "10:30" },
    { icon: "📖", label: "Reading", time: "10:45" },
    { icon: "🍽️", label: "Lunch", time: "12:00" },
    { icon: "📚", label: "Story time", time: "2:45" },
    { icon: "🏠", label: "Home time", time: "3:15" }
  ];

  function copySeq(list) {
    return list.map(function (item) {
      return { icon: item.icon, label: item.label, time: item.time };
    });
  }
  /* Normalise whatever is in localStorage: an old/corrupt value must never
     crash the board, and editing must not mutate DEFAULT_SEQ (the sample
     day has to restore the original labels). */
  var stored = CP.load("timetable.seq", null);
  var seq = Array.isArray(stored) ? stored.filter(function (item) {
    return item && typeof item === "object";
  }).map(function (item) {
    return {
      icon: typeof item.icon === "string" && item.icon ? item.icon : "⭐",
      label: typeof item.label === "string" ? item.label : "",
      time: typeof item.time === "string" ? item.time : ""
    };
  }) : [];
  if (!seq.length) seq = copySeq(DEFAULT_SEQ);
  var storedNow = parseInt(CP.load("timetable.now", 0), 10);
  var nowIdx = isNaN(storedNow) ? 0
    : Math.min(Math.max(0, storedNow), seq.length - 1);

  function labelOf(item) {
    return item && item.label && item.label.trim() ? item.label : "Activity";
  }
  function iconOf(item) {
    return item && item.icon ? item.icon : "⭐";
  }

  var nowIcon = document.getElementById("vtNowIcon"), nowTitle = document.getElementById("vtNowTitle"),
      nowTime = document.getElementById("vtNowTime"), nextIcon = document.getElementById("vtNextIcon"),
      nextTitle = document.getElementById("vtNextTitle"), nextTime = document.getElementById("vtNextTime"),
      stripEl = document.getElementById("vtStrip"), seqEl = document.getElementById("vtSeq"),
      statusEl = document.getElementById("vtStatus"), outEl = document.getElementById("vtOut");

  function save() { CP.save("timetable.seq", seq); CP.save("timetable.now", nowIdx); }

  function renderBoard() {
    var now = seq[nowIdx], next = seq[nowIdx + 1];
    nowIcon.textContent = now ? iconOf(now) : "🌟";
    nowTitle.textContent = now ? labelOf(now) : "All done!";
    nowTime.textContent = now && now.time ? "🕐 " + now.time : "";
    nextIcon.textContent = next ? iconOf(next) : "🏠";
    nextTitle.textContent = next ? labelOf(next) : "Home time soon";
    nextTime.textContent = next && next.time ? "🕐 " + next.time : "";
    stripEl.innerHTML = seq.map(function (item, i) {
      var cls = i === nowIdx ? "is-now" : (i < nowIdx ? "is-done" : (i === nowIdx + 1 ? "is-next" : ""));
      return '<button type="button" class="' + cls + '" data-jump="' + i + '" aria-label="Go to ' +
        CP.esc(labelOf(item)) + '">' + CP.esc(iconOf(item)) + " " + CP.esc(labelOf(item)) + "</button>";
    }).join("");
    stripEl.querySelectorAll("[data-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        nowIdx = parseInt(btn.getAttribute("data-jump"), 10) || 0;
        save(); renderBoard();
      });
    });
    document.getElementById("vtBack").disabled = nowIdx <= 0;
    document.getElementById("vtNextBtn").disabled = nowIdx >= seq.length - 1;
    statusEl.textContent = "Now: " + (now ? labelOf(now) : "—") +
      (next ? " · Next: " + labelOf(next) : " · Last activity of the day") +
      " (" + (nowIdx + 1) + " of " + seq.length + ")";
  }

  function renderSeq() {
    seqEl.innerHTML = seq.map(function (item, i) {
      return "<li><span class=\"vt-seq-icon\" aria-hidden=\"true\">" + CP.esc(item.icon) + "</span>" +
        '<input type="text" data-label="' + i + '" value="' + CP.esc(item.label) + '" aria-label="Activity name">' +
        '<input type="text" class="vt-seq-time" data-time="' + i + '" value="' + CP.esc(item.time || "") +
        '" placeholder="9:00" aria-label="Time (optional)">' +
        '<button type="button" class="secondary vt-mini" data-up="' + i + '" aria-label="Move up">↑</button>' +
        '<button type="button" class="secondary vt-mini" data-down="' + i + '" aria-label="Move down">↓</button>' +
        '<button type="button" class="warn vt-mini" data-remove="' + i + '" aria-label="Remove">✕</button></li>';
    }).join("");
    seqEl.querySelectorAll("[data-label]").forEach(function (input) {
      input.addEventListener("input", function () {
        seq[+input.getAttribute("data-label")].label = input.value; save(); renderBoard();
      });
    });
    seqEl.querySelectorAll("[data-time]").forEach(function (input) {
      input.addEventListener("input", function () {
        seq[+input.getAttribute("data-time")].time = input.value; save(); renderBoard();
      });
    });
    seqEl.querySelectorAll("[data-up]").forEach(function (btn) {
      btn.addEventListener("click", function () { move(+btn.getAttribute("data-up"), -1); });
    });
    seqEl.querySelectorAll("[data-down]").forEach(function (btn) {
      btn.addEventListener("click", function () { move(+btn.getAttribute("data-down"), 1); });
    });
    seqEl.querySelectorAll("[data-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = +btn.getAttribute("data-remove");
        if (seq.length <= 1) { statusEl.textContent = "Keep at least one activity in the day."; return; }
        seq.splice(i, 1);
        /* Removing an earlier activity shifts the current one down;
           without this the board silently skips to the next activity. */
        if (i < nowIdx) nowIdx--;
        if (nowIdx >= seq.length) nowIdx = seq.length - 1;
        save(); renderSeq(); renderBoard();
      });
    });
  }
  function move(i, dir) {
    var j = i + dir;
    if (j < 0 || j >= seq.length) return;
    var t = seq[i]; seq[i] = seq[j]; seq[j] = t;
    if (nowIdx === i) nowIdx = j; else if (nowIdx === j) nowIdx = i;
    save(); renderSeq(); renderBoard();
  }

  var presetEl = document.getElementById("vtPresets");
  presetEl.innerHTML = PRESETS.map(function (p, i) {
    return '<button type="button" data-preset="' + i + '">' + p[0] + " " + CP.esc(p[1]) + "</button>";
  }).join("");
  presetEl.querySelectorAll("[data-preset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var p = PRESETS[+btn.getAttribute("data-preset")];
      seq.push({ icon: p[0], label: p[1], time: "" });
      save(); renderSeq(); renderBoard();
      statusEl.textContent = p[1] + " added at the end — use ↑ to move it into place.";
    });
  });

  document.getElementById("vtCustomBtn").addEventListener("click", function () {
    var label = document.getElementById("vtCustomLabel").value.trim();
    var icon = document.getElementById("vtCustomIcon").value.trim() || "⭐";
    if (!label) { statusEl.textContent = "Type a name for your custom activity first."; return; }
    seq.push({ icon: icon, label: label, time: "" });
    document.getElementById("vtCustomLabel").value = "";
    document.getElementById("vtCustomIcon").value = "";
    save(); renderSeq(); renderBoard();
    statusEl.textContent = label + " added at the end — use ↑ to move it into place.";
  });

  document.getElementById("vtNextBtn").addEventListener("click", function () {
    if (nowIdx < seq.length - 1) { nowIdx++; save(); renderBoard(); }
  });
  document.getElementById("vtBack").addEventListener("click", function () {
    if (nowIdx > 0) { nowIdx--; save(); renderBoard(); }
  });
  document.getElementById("vtResetDay").addEventListener("click", function () {
    nowIdx = 0; save(); renderBoard();
    statusEl.textContent = "Back to the start of the day: " + labelOf(seq[0]) + ".";
  });
  document.getElementById("vtSample").addEventListener("click", function () {
    seq = copySeq(DEFAULT_SEQ); nowIdx = 0;
    save(); renderSeq(); renderBoard();
    statusEl.textContent = "Sample school day loaded — edit the labels and times to match your class.";
  });

  document.getElementById("vtCardsBtn").addEventListener("click", function () {
    outEl.innerHTML = '<div class="sheet"><h2>Our day</h2>' +
      '<p class="nt-cut">✂ Cut out the cards and stick them in order on the wall, or use them as a desk strip.</p>' +
      '<div class="vt-print-grid">' + seq.map(function (item) {
        return '<div class="vt-print-card"><div class="vt-icon" aria-hidden="true">' + CP.esc(iconOf(item)) + "</div>" +
          '<p class="vt-title">' + CP.esc(labelOf(item)) + "</p>" +
          (item.time ? '<p class="vt-time">🕐 ' + CP.esc(item.time) + "</p>" : "") + "</div>";
      }).join("") + "</div></div>";
    statusEl.textContent = seq.length + " printable activity cards ready below — press Print cards.";
  });

  document.querySelectorAll("[data-print]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      /* Always rebuild, so edited activities never print as stale cards. */
      document.getElementById("vtCardsBtn").click();
      window.print();
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    var tag = document.activeElement && document.activeElement.tagName;
    if (/INPUT|TEXTAREA|SELECT/.test(tag || "")) return;
    /* Space on a focused button/link must activate that control (e.g. Back),
       not jump to the next activity. Arrows still work for clickers. */
    if (e.code === "Space" && /BUTTON|A/.test(tag || "")) return;
    if (e.code === "ArrowRight" || e.code === "Space") {
      e.preventDefault();
      if (nowIdx < seq.length - 1) { nowIdx++; save(); renderBoard(); }
    } else if (e.code === "ArrowLeft") {
      if (nowIdx > 0) { nowIdx--; save(); renderBoard(); }
    }
  });

  renderSeq(); renderBoard();
})();
