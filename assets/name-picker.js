(function () {
  "use strict";
  var listEl = document.getElementById("names");
  var pickedEl = document.getElementById("picked");
  var rosterEl = document.getElementById("roster");
  var statusEl = document.getElementById("status");
  var noRepeatBox = document.getElementById("noRepeat");
  var absent = CP.load("picker.absent", []);
  var remaining = CP.load("picker.remaining", []);
  var spinning = false;

  listEl.value = CP.load("picker.list", "");
  noRepeatBox.checked = CP.load("picker.noRepeat", true);

  function names() { return ClassPetal.parseNames(listEl.value); }
  function present() {
    return names().filter(function (n) { return absent.indexOf(n) === -1; });
  }
  function save() {
    CP.save("picker.list", listEl.value);
    CP.save("picker.absent", absent);
    CP.save("picker.remaining", remaining);
    CP.save("picker.noRepeat", noRepeatBox.checked);
  }
  function renderRoster() {
    var all = names();
    rosterEl.innerHTML = all.map(function (n) {
      var cls = "tag";
      if (absent.indexOf(n) !== -1) cls += " absent";
      else if (noRepeatBox.checked && remaining.length && remaining.indexOf(n) === -1) cls += " done";
      return '<span class="' + cls + '">' + CP.esc(n) +
        '<button type="button" title="Mark absent / present" data-absent="' + CP.esc(n) + '">' +
        (absent.indexOf(n) !== -1 ? "↩" : "×") + "</button></span>";
    }).join("");
    rosterEl.querySelectorAll("[data-absent]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var n = btn.getAttribute("data-absent");
        var i = absent.indexOf(n);
        if (i === -1) absent.push(n); else absent.splice(i, 1);
        remaining = remaining.filter(function (r) { return absent.indexOf(r) === -1; });
        save(); renderRoster(); updateStatus();
      });
    });
  }
  function updateStatus() {
    var p = present();
    if (!p.length) { statusEl.textContent = "Add your class list to begin."; return; }
    if (noRepeatBox.checked) {
      var left = remaining.length || p.length;
      statusEl.textContent = left + " of " + p.length + " students still to pick this round.";
    } else {
      statusEl.textContent = p.length + " students in the hat.";
    }
  }
  function pick() {
    var p = present();
    if (!p.length || spinning) { updateStatus(); return; }
    spinning = true;
    var result;
    if (noRepeatBox.checked) {
      result = ClassPetal.pickNoRepeat(p, remaining.filter(function (r) { return p.indexOf(r) !== -1; }));
      remaining = result.remaining;
    } else {
      result = { pick: p[Math.floor(Math.random() * p.length)] };
    }
    var spins = 0;
    var iv = setInterval(function () {
      pickedEl.textContent = p[Math.floor(Math.random() * p.length)];
      if (++spins >= 14) {
        clearInterval(iv);
        pickedEl.textContent = result.pick;
        pickedEl.classList.remove("pop"); void pickedEl.offsetWidth; pickedEl.classList.add("pop");
        spinning = false;
        save(); renderRoster(); updateStatus();
      }
    }, 70);
  }
  document.getElementById("pickBtn").addEventListener("click", pick);
  document.getElementById("exportBtn").addEventListener("click", function () {
    var blob = new Blob([listEl.value], { type: "text/plain" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "class-list.txt"; a.click();
    URL.revokeObjectURL(a.href);
  });
  document.getElementById("importFile").addEventListener("change", function (e) {
    var file = e.target.files[0]; if (!file) return;
    file.text().then(function (text) {
      listEl.value = text; remaining = []; absent = [];
      save(); renderRoster(); updateStatus();
    });
  });
  document.getElementById("clearBtn").addEventListener("click", function () {
    if (!confirm("Clear the saved class list from this browser?")) return;
    listEl.value = ""; remaining = []; absent = [];
    save(); renderRoster(); updateStatus();
  });
  document.getElementById("resetRound").addEventListener("click", function () {
    remaining = []; save(); renderRoster(); updateStatus();
    statusEl.textContent = "New round - everyone is back in.";
  });
  listEl.addEventListener("input", function () {
    remaining = remaining.filter(function (r) { return names().indexOf(r) !== -1; });
    save(); renderRoster(); updateStatus();
  });
  noRepeatBox.addEventListener("change", function () { save(); renderRoster(); updateStatus(); });
  document.addEventListener("keydown", function (e) {
    if (e.code === "Space" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault(); pick();
    }
  });
  renderRoster(); updateStatus();
})();
