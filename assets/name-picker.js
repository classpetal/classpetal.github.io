(function () {
  "use strict";
  var listEl = document.getElementById("names");
  var pickedEl = document.getElementById("picked");
  var rosterEl = document.getElementById("roster");
  var statusEl = document.getElementById("status");
  var noRepeatBox = document.getElementById("noRepeat");
  function stringList(value) {
    return Array.isArray(value) ? value.filter(function (n) { return typeof n === "string"; }) : [];
  }
  var absent = stringList(CP.load("picker.absent", []));
  var remaining = stringList(CP.load("picker.remaining", []));
  var spinning = false, spinId = null, preSpinRemaining = null;
  var history = stringList(CP.load("picker.history", []));

  var savedList = CP.load("picker.list", "");
  listEl.value = typeof savedList === "string" ? savedList : "";
  noRepeatBox.checked = CP.load("picker.noRepeat", true) !== false;
  /* The shared list may have been edited in another tool since this state was saved. */
  var knownNames = ClassPetal.parseNames(listEl.value);
  absent = absent.filter(function (n) { return knownNames.indexOf(n) !== -1; });
  remaining = remaining.filter(function (n) { return knownNames.indexOf(n) !== -1; });
  history = history.filter(function (n) { return knownNames.indexOf(n) !== -1; });

  function names() { return ClassPetal.parseNames(listEl.value); }
  function present() {
    return names().filter(function (n) { return absent.indexOf(n) === -1; });
  }
  function save() {
    CP.save("picker.list", listEl.value);
    CP.save("picker.absent", absent);
    CP.save("picker.remaining", remaining);
    CP.save("picker.noRepeat", noRepeatBox.checked);
    CP.save("picker.history", history);
  }
  function renderRoster() {
    var all = names();
    rosterEl.innerHTML = all.map(function (n) {
      var cls = "tag";
      if (absent.indexOf(n) !== -1) cls += " absent";
      else if (noRepeatBox.checked && remaining.length && remaining.indexOf(n) === -1) cls += " done";
      return '<span class="' + cls + '">' + CP.esc(n) +
        '<button type="button" class="no-print" title="Mark absent / present" data-absent="' + CP.esc(n) + '">' +
        (absent.indexOf(n) !== -1 ? "↩" : "×") + "</button></span>";
    }).join("");
    rosterEl.querySelectorAll("[data-absent]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        cancelSpin();
        var n = btn.getAttribute("data-absent");
        var i = absent.indexOf(n);
        if (i === -1) absent.push(n);
        else {
          absent.splice(i, 1);
          /* Back in class mid-round and not picked yet: back in the hat. */
          if (noRepeatBox.checked && remaining.length &&
              remaining.indexOf(n) === -1 && history.indexOf(n) === -1) remaining.push(n);
        }
        remaining = remaining.filter(function (r) { return absent.indexOf(r) === -1; });
        save(); renderRoster(); updateStatus();
      });
    });
    renderHistory();
  }
  function renderHistory() {
    var wrap = document.getElementById("historyWrap");
    var histEl = document.getElementById("history");
    var undoBtn = document.getElementById("undoBtn");
    if (undoBtn) undoBtn.disabled = !history.length;
    if (!wrap || !histEl) return;
    wrap.hidden = !history.length;
    histEl.innerHTML = history.map(function (n, i) {
      return '<span class="tag">' + (i + 1) + ". " + CP.esc(n) + "</span>";
    }).join("");
  }
  function updateStatus() {
    var p = present();
    if (!p.length) { statusEl.textContent = "Add your class list to begin — or press \u201cTry a sample class\u201d to see how it works."; return; }
    var dups = ClassPetal.duplicateNames(names());
    if (dups.length) {
      statusEl.textContent = "Heads up: " + dups.join(", ") + " appears more than once in your list.";
      return;
    }
    if (noRepeatBox.checked) {
      var inHat = remaining.filter(function (r) { return p.indexOf(r) !== -1; }).length;
      var left = inHat || p.length;
      statusEl.textContent = left + " of " + p.length + " students still to pick this round.";
    } else {
      statusEl.textContent = p.length + " students in the hat.";
    }
  }
  function cancelSpin() {
    if (!spinning) return;
    clearInterval(spinId); spinId = null; spinning = false;
    if (preSpinRemaining) remaining = preSpinRemaining;
    preSpinRemaining = null;
    pickedEl.textContent = "Who's next?";
  }
  function pick() {
    var p = present();
    if (!p.length || spinning) { updateStatus(); return; }
    spinning = true;
    preSpinRemaining = remaining.slice();
    var result;
    if (noRepeatBox.checked) {
      result = ClassPetal.pickNoRepeat(p, remaining.filter(function (r) { return p.indexOf(r) !== -1; }));
      remaining = result.remaining;
    } else {
      result = { pick: p[Math.floor(Math.random() * p.length)] };
    }
    var spins = 0;
    spinId = setInterval(function () {
      pickedEl.textContent = p[Math.floor(Math.random() * p.length)];
      if (++spins >= 14) {
        clearInterval(spinId); spinId = null; preSpinRemaining = null;
        pickedEl.textContent = result.pick;
        history.push(result.pick);
        pickedEl.classList.remove("pop"); void pickedEl.offsetWidth; pickedEl.classList.add("pop");
        spinning = false;
        save(); renderRoster(); updateStatus();
      }
    }, 70);
  }
  document.getElementById("pickBtn").addEventListener("click", pick);
  document.getElementById("exportBtn").addEventListener("click", function () {
    if (!names().length) { statusEl.textContent = "Add your class list first, then export it."; return; }
    var blob = new Blob([listEl.value], { type: "text/plain" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "class-list.txt"; a.click();
    URL.revokeObjectURL(a.href);
  });
  document.getElementById("importFile").addEventListener("change", function (e) {
    var file = e.target.files[0]; e.target.value = ""; if (!file) return;
    if (!file.text) { statusEl.textContent = "This browser cannot read that file. Paste the names into the box instead."; return; }
    file.text().then(function (text) {
      cancelSpin();
      listEl.value = text; remaining = []; absent = []; history = [];
      pickedEl.textContent = "Who's next?";
      save(); renderRoster(); updateStatus();
    }).catch(function () {
      statusEl.textContent = "That file could not be read. Paste the names into the box instead.";
    });
  });
  document.getElementById("clearBtn").addEventListener("click", function () {
    if (!confirm("Clear the saved class list from this browser?")) return;
    cancelSpin();
    listEl.value = ""; remaining = []; absent = []; history = [];
    pickedEl.textContent = "Who's next?";
    save(); renderRoster(); updateStatus();
  });
  document.getElementById("undoBtn").addEventListener("click", function () {
    cancelSpin();
    var last = history.pop();
    if (!last) return;
    if (noRepeatBox.checked && present().indexOf(last) !== -1 && remaining.indexOf(last) === -1) {
      remaining.push(last);
    }
    pickedEl.textContent = "Who's next?";
    save(); renderRoster(); updateStatus();
    statusEl.textContent = last + " is back in the hat.";
  });
  document.getElementById("sampleBtn").addEventListener("click", function () {
    cancelSpin();
    pickedEl.textContent = "Who's next?";
    listEl.value = ["Amelia","Ben","Chloe","Dev","Ella","Finn","Grace","Hassan","Isla","Jack","Kavya","Liam"].join("\n");
    remaining = []; absent = []; history = [];
    save(); renderRoster(); updateStatus();
    statusEl.textContent = "Sample class loaded — press Pick a name! Replace it with your real list any time.";
  });
  document.getElementById("resetRound").addEventListener("click", function () {
    cancelSpin();
    remaining = []; history = []; pickedEl.textContent = "Who's next?";
    save(); renderRoster(); updateStatus();
    statusEl.textContent = "New round - everyone is back in.";
  });
  listEl.addEventListener("input", function () {
    cancelSpin();
    remaining = remaining.filter(function (r) { return names().indexOf(r) !== -1; });
    save(); renderRoster(); updateStatus();
  });
  noRepeatBox.addEventListener("change", function () { cancelSpin(); save(); renderRoster(); updateStatus(); });
  document.addEventListener("keydown", function (e) {
    if (e.code === "Space" && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !/INPUT|TEXTAREA|SELECT|BUTTON/.test((document.activeElement || {}).tagName || "")) {
      e.preventDefault(); pick();
    }
  });
  renderRoster(); updateStatus();
})();
