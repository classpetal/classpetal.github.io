(function () {
  "use strict";
  var CIRC = 2 * Math.PI * 150;
  var total = 300, left = 300, timerId = null, endAt = 0;
  var timeEl = document.getElementById("time");
  var statusEl = document.getElementById("status");
  var bar = document.getElementById("bar");
  var ring = document.getElementById("ring");
  var startBtn = document.getElementById("startBtn");
  var muteBox = document.getElementById("mute");
  bar.style.strokeDasharray = CIRC;

  function render() {
    timeEl.textContent = ClassPetal.formatTime(left);
    var frac = total > 0 ? left / total : 0;
    bar.style.strokeDashoffset = CIRC * (1 - frac);
    ring.classList.toggle("low", left <= 10 && left > 0);
    document.title = ClassPetal.formatTime(left) + " - Classroom Timer | ClassPetal";
  }
  function setMinutes(min) {
    stop();
    total = left = Math.max(1, Math.round(min * 60));
    statusEl.textContent = "Ready when you are.";
    startBtn.textContent = "Start";
    render();
  }
  function chime() {
    if (muteBox.checked) return;
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      [660, 880, 660].forEach(function (freq, i) {
        var osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = "sine"; osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.35);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.35 + 0.32);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.35);
        osc.stop(ctx.currentTime + i * 0.35 + 0.34);
      });
    } catch (e) { /* sound is optional */ }
  }
  function tick() {
    left = Math.max(0, (endAt - Date.now()) / 1000);
    render();
    if (left <= 0) {
      stop();
      statusEl.textContent = "Time's up! Great work, everyone.";
      startBtn.textContent = "Start again";
      chime();
    }
  }
  function stop() { if (timerId) { clearInterval(timerId); timerId = null; } }
  startBtn.addEventListener("click", function () {
    if (timerId) {
      stop(); startBtn.textContent = "Resume";
      statusEl.textContent = "Paused.";
      return;
    }
    if (left <= 0) left = total;
    endAt = Date.now() + left * 1000;
    timerId = setInterval(tick, 200);
    startBtn.textContent = "Pause";
    statusEl.textContent = "Working... you can do it!";
  });
  document.getElementById("plusBtn").addEventListener("click", function () {
    total += 60; left += 60;
    if (timerId) endAt += 60000;
    render();
  });
  document.getElementById("resetBtn").addEventListener("click", function () {
    setMinutes(total / 60);
  });
  document.querySelectorAll("[data-min]").forEach(function (btn) {
    btn.addEventListener("click", function () { setMinutes(parseFloat(btn.dataset.min)); });
  });
  document.getElementById("customBtn").addEventListener("click", function () {
    var m = parseFloat(document.getElementById("customMin").value);
    var s = parseFloat(document.getElementById("customSec").value) || 0;
    if (isFinite(m) || s) setMinutes((m || 0) + s / 60);
  });
  document.addEventListener("keydown", function (e) {
    if (e.code === "Space" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault(); startBtn.click();
    }
  });
  render();
})();
