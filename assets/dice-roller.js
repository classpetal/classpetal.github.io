/* ClassPetal classroom dice roller + coin flip. Runs entirely in the browser. */
(function () {
  "use strict";
  function rollDice(count, sides, rng) {
    rng = rng || Math.random;
    var out = [];
    for (var i = 0; i < count; i++) out.push(1 + Math.floor(rng() * sides));
    return out;
  }
  function flipCoin(rng) { return (rng || Math.random)() < 0.5 ? "Heads" : "Tails"; }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { rollDice: rollDice, flipCoin: flipCoin };
    return;
  }
  var diceEl = document.getElementById("drDice"), coinWrap = document.getElementById("drCoinWrap"),
    coinEl = document.getElementById("drCoin"), totalEl = document.getElementById("drTotal"),
    statusEl = document.getElementById("drStatus"), rollBtn = document.getElementById("drRollBtn"),
    countEl = document.getElementById("drCount"), sidesEl = document.getElementById("drSides"),
    soundEl = document.getElementById("drSound"), hideEl = document.getElementById("drHideTotal"),
    optionsEl = document.getElementById("drDiceOptions");
  var mode = "dice", busy = false, values = [3, 5], audioCtx = null;
  var PIPS = {
    1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
    6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]]
  };
  function dieHtml(value, sides, rolling) {
    var inner;
    if (sides === 6 && PIPS[value]) {
      inner = PIPS[value].map(function (p) {
        return '<span class="pip" style="left:' + p[0] + '%;top:' + p[1] + '%"></span>';
      }).join("");
    } else {
      inner = '<span class="die-num">' + value + '</span><span class="die-kind">d' + sides + "</span>";
    }
    return '<div class="die' + (rolling ? " rolling" : "") + '">' + inner + "</div>";
  }
  function paint(rolling, sidesOverride) {
    var sides = sidesOverride || parseInt(sidesEl.value, 10);
    diceEl.innerHTML = values.map(function (v) { return dieHtml(v, sides, rolling); }).join("");
    diceEl.setAttribute("aria-label", "Dice showing " + values.join(" and "));
    var total = values.reduce(function (a, b) { return a + b; }, 0);
    totalEl.textContent = hideEl.checked ? "Total: ?" : "Total: " + total;
  }
  function rattle() {
    if (!soundEl.checked) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.resume) { var resumed = audioCtx.resume(); if (resumed && resumed.catch) resumed.catch(function () {}); }
      for (var i = 0; i < 5; i++) {
        var osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 180 + Math.random() * 240;
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.09 + 0.07);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + i * 0.09);
        osc.stop(audioCtx.currentTime + i * 0.09 + 0.08);
      }
    } catch (e) { /* sound is optional */ }
  }
  function roll() {
    if (busy) return;
    busy = true;
    rattle();
    if (mode === "coin") {
      coinEl.classList.add("flipping");
      var flips = 0;
      var civ = setInterval(function () {
        coinEl.textContent = flipCoin();
        if (++flips >= 10) {
          clearInterval(civ);
          var result = flipCoin();
          coinEl.textContent = result;
          coinEl.classList.remove("flipping");
          totalEl.textContent = result + "!";
          statusEl.textContent = "The coin landed on " + result.toLowerCase() + ". Press space to flip again.";
          busy = false;
        }
      }, 80);
      return;
    }
    var count = parseInt(countEl.value, 10), sides = parseInt(sidesEl.value, 10), spins = 0;
    var iv = setInterval(function () {
      values = rollDice(count, sides);
      paint(true, sides);
      if (++spins >= 9) {
        clearInterval(iv);
        values = rollDice(count, sides);
        paint(false, sides);
        statusEl.textContent = hideEl.checked
          ? "Dice rolled — work out the total, then untick Hide total to check."
          : "Rolled " + values.join(", ") + ". Press space to roll again.";
        busy = false;
      }
    }, 75);
  }
  document.querySelectorAll("[data-dr-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (busy) return;
      mode = btn.getAttribute("data-dr-mode");
      document.querySelectorAll("[data-dr-mode]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      var coin = mode === "coin";
      diceEl.hidden = coin;
      coinWrap.hidden = !coin;
      optionsEl.style.display = coin ? "none" : "";
      rollBtn.textContent = coin ? "Flip coin" : "Roll dice";
      totalEl.textContent = coin ? "Heads or tails?" : "";
      if (!coin) paint(false);
      statusEl.textContent = coin ? "Call it — heads or tails? Press Flip coin or tap the space bar." : "Press Roll — or tap the space bar.";
    });
  });
  rollBtn.addEventListener("click", roll);
  [countEl, sidesEl].forEach(function (el) {
    el.addEventListener("change", function () {
      if (busy) return;
      values = rollDice(parseInt(countEl.value, 10), parseInt(sidesEl.value, 10));
      paint(false);
    });
  });
  hideEl.addEventListener("change", function () { if (mode === "dice" && !busy) paint(false); });
  document.addEventListener("keydown", function (e) {
    if (e.code === "Space" && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !/INPUT|TEXTAREA|SELECT|BUTTON/.test((document.activeElement || {}).tagName || "")) {
      e.preventDefault(); roll();
    }
  });
  paint(false);
})();
