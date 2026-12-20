(function () {
  "use strict";
  var CIRC = 2 * Math.PI * 150;
  var mode = "countdown"; /* countdown | countup | stopwatch */
  var total = 300, left = 300, elapsed = 0, timerId = null, endAt = 0, startedAt = 0;
  var timeEl = document.getElementById("time");
  var statusEl = document.getElementById("status");
  var bar = document.getElementById("bar");
  var ring = document.getElementById("ring");
  var startBtn = document.getElementById("startBtn");
  var muteBox = document.getElementById("mute");
  var hideBox = document.getElementById("hideNumbers");
  var soundSel = document.getElementById("soundChoice");
  var traffic = document.getElementById("traffic");
  bar.style.strokeDasharray = CIRC;

  function shownSeconds() { return mode === "countdown" ? left : elapsed; }
  function render() {
    var secs = shownSeconds();
    timeEl.textContent = hideBox && hideBox.checked ? "• • •" : ClassPetal.formatTime(secs);
    var frac;
    if (mode === "countdown") frac = total > 0 ? left / total : 0;
    else if (mode === "countup") frac = total > 0 ? Math.min(1, elapsed / total) : 0;
    else frac = (elapsed % 60) / 60;
    bar.style.strokeDashoffset = CIRC * (1 - frac);
    var low = mode === "countdown" && left <= 10 && left > 0;
    ring.classList.toggle("low", low);
    if (traffic) {
      var state = "green", label = "plenty of time";
      if (mode === "countdown") {
        if (left <= 10) { state = "red"; label = "almost finished"; }
        else if (total > 0 && left / total <= 0.25) { state = "amber"; label = "nearly time to finish"; }
      } else if (mode === "countup" && total > 0 && elapsed / total >= 0.75 && elapsed < total) {
        state = "amber"; label = "nearly at the target";
      }
      traffic.querySelectorAll(".tl").forEach(function (dot) {
        dot.classList.toggle("on", dot.classList.contains(state));
      });
      traffic.setAttribute("aria-label", "Time signal: " + label);
    }
    document.title = ClassPetal.formatTime(secs) + " - Classroom Timer | ClassPetal";
  }
  function setMinutes(min) {
    stop();
    total = left = Math.max(1, Math.round(min * 60));
    elapsed = 0;
    statusEl.textContent = mode === "stopwatch" ? "Stopwatch ready." : "Ready when you are.";
    startBtn.textContent = "Start";
    render();
  }
  function tone(freq, at, dur, type, vol) {
    var ctx = tone.ctx || (tone.ctx = new (window.AudioContext || window.webkitAudioContext)());
    if (ctx.resume) { var resumed = ctx.resume(); if (resumed && resumed.catch) resumed.catch(function () {}); }
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || "sine"; osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol || 0.18, ctx.currentTime + at);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(ctx.currentTime + at);
    osc.stop(ctx.currentTime + at + dur + 0.02);
  }
  function chime() {
    if (muteBox.checked) return;
    try {
      var choice = soundSel ? soundSel.value : "chime";
      if (choice === "bell") { tone(1568, 0, 0.5, "triangle", 0.22); tone(1568, 0.45, 0.7, "triangle", 0.22); }
      else if (choice === "soft") { tone(520, 0, 0.25, "sine", 0.15); }
      else [660, 880, 660].forEach(function (f, i) { tone(f, i * 0.35, 0.32); });
    } catch (e) { /* sound is optional */ }
  }
  function tick() {
    if (mode === "countdown") {
      left = Math.max(0, (endAt - Date.now()) / 1000);
      render();
      if (left <= 0) {
        stop();
        statusEl.textContent = "Time's up! Great work, everyone.";
        startBtn.textContent = "Start again";
        chime();
      }
    } else {
      elapsed = (Date.now() - startedAt) / 1000;
      render();
      if (mode === "countup" && elapsed >= total) {
        stop();
        elapsed = total; render();
        statusEl.textContent = "Target reached! Great work, everyone.";
        startBtn.textContent = "Start again";
        chime();
      }
    }
  }
  function stop() { if (timerId) { clearInterval(timerId); timerId = null; } }
  startBtn.addEventListener("click", function () {
    if (timerId) {
      stop(); startBtn.textContent = "Resume";
      statusEl.textContent = "Paused.";
      return;
    }
    if (mode === "countdown") {
      if (left <= 0) left = total;
      endAt = Date.now() + left * 1000;
    } else {
      if (mode === "countup" && elapsed >= total) elapsed = 0;
      startedAt = Date.now() - elapsed * 1000;
    }
    timerId = setInterval(tick, 200);
    startBtn.textContent = "Pause";
    statusEl.textContent = mode === "stopwatch" ? "Timing..." : "Working... you can do it!";
  });
  function addSeconds(sec) {
    if (mode === "stopwatch") return;
    total += sec;
    if (mode === "countdown") { left += sec; if (timerId) endAt += sec * 1000; }
    if (!timerId && ((mode === "countdown" && left > 0) || (mode === "countup" && elapsed < total))) {
      if (/Time's up|Target reached/.test(statusEl.textContent)) statusEl.textContent = "Ready when you are.";
      if (startBtn.textContent === "Start again") startBtn.textContent = "Start";
    }
    render();
  }
  document.getElementById("plusBtn").addEventListener("click", function () { addSeconds(60); });
  var plus30 = document.getElementById("plus30Btn");
  if (plus30) plus30.addEventListener("click", function () { addSeconds(30); });
  document.getElementById("resetBtn").addEventListener("click", function () { setMinutes(total / 60); });
  document.querySelectorAll("[data-min]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-min]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      btn.setAttribute("aria-pressed", "true");
      if (mode === "stopwatch") setMode("countdown");
      setMinutes(parseFloat(btn.dataset.min));
    });
  });
  function setMode(next) {
    mode = next;
    document.querySelectorAll("[data-mode]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.mode === mode ? "true" : "false");
    });
    setMinutes(total / 60);
  }
  document.querySelectorAll("[data-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () { setMode(btn.dataset.mode); });
  });
  document.getElementById("customBtn").addEventListener("click", function () {
    var minRaw = document.getElementById("customMin").value;
    var secRaw = document.getElementById("customSec").value;
    var m = String(minRaw).trim() === "" ? 0 : parseFloat(minRaw);
    var s = String(secRaw).trim() === "" ? 0 : parseFloat(secRaw);
    if (!isFinite(m) || !isFinite(s) || m < 0 || s < 0 || m > 180 || s > 59 || (m === 0 && s === 0)) {
      statusEl.textContent = "Enter a valid custom time: minutes 0 to 180 and seconds 0 to 59.";
      return;
    }
    setMinutes(m + s / 60);
  });
  if (hideBox) hideBox.addEventListener("change", render);
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/INPUT|TEXTAREA|SELECT|BUTTON/.test((document.activeElement || {}).tagName || "")) return;
    if (e.code === "Space") { e.preventDefault(); startBtn.click(); }
    else if (e.key === "r" || e.key === "R") setMinutes(total / 60);
    else if (e.key === "f" || e.key === "F") CP.fullscreen(document.getElementById("stage"));
  });
  /* Preset links: classroom-timer.html?min=2 opens a 2-minute tidy-up timer. */
  var params = new URLSearchParams(location.search);
  var presetMin = parseFloat(params.get("min"));
  if (isFinite(presetMin) && presetMin > 0) setMinutes(presetMin);
  else render();
})();
