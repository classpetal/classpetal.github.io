/* ClassPetal classroom noise meter. Audio is analysed live in the browser only:
   never recorded, never uploaded, never stored. */
(function () {
  "use strict";
  function levelToZone(level, amberAt, redAt) {
    if (level >= redAt) return "red";
    if (level >= amberAt) return "amber";
    return "green";
  }
  function rmsToLevel(rms, sensitivity) {
    /* rms ~0..1 from analyser; sensitivity is a percentage (20..200). */
    var level = Math.min(100, Math.max(0, rms * 320 * (sensitivity / 100)));
    return level;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { levelToZone: levelToZone, rmsToLevel: rmsToLevel };
    return;
  }
  var stage = document.getElementById("stage"), face = document.getElementById("nmFace"),
    message = document.getElementById("nmMessage"), traffic = document.getElementById("nmTraffic"),
    meter = document.getElementById("nmMeter"), fill = document.getElementById("nmFill"),
    status = document.getElementById("nmStatus"), micBtn = document.getElementById("nmMicBtn"),
    demoBtn = document.getElementById("nmDemoBtn"), sensEl = document.getElementById("nmSensitivity"),
    amberEl = document.getElementById("nmAmber"), redEl = document.getElementById("nmRed"),
    amberMark = document.getElementById("nmAmberMark"), redMark = document.getElementById("nmRedMark"),
    amberVal = document.getElementById("nmAmberVal"), redVal = document.getElementById("nmRedVal");
  var ZONES = {
    green: { face: "😌", msg: "Quiet and calm — great working voices.", label: "quiet" },
    amber: { face: "🤔", msg: "Getting loud — bring it down a little.", label: "getting loud" },
    red: { face: "😮", msg: "Too loud — stop, reset, start again quieter.", label: "too loud" }
  };
  var level = 14, demoTarget = 18, demo = true, stream = null, audioCtx = null, raf = null, demoTimer = null;
  var micPending = false, micToken = 0; /* guards double-clicks / demo during permission prompt */
  function thresholds() {
    var amber = parseInt(amberEl.value, 10), red = parseInt(redEl.value, 10);
    if (red <= amber) red = amber + 1;
    return { amber: amber, red: red };
  }
  function paint() {
    var t = thresholds(), zone = levelToZone(level, t.amber, t.red), z = ZONES[zone];
    fill.style.width = Math.round(level) + "%";
    fill.className = "noise-fill" + (zone === "green" ? "" : " " + zone);
    meter.setAttribute("aria-valuenow", String(Math.round(level)));
    face.textContent = z.face;
    face.setAttribute("aria-label", "Noise level: " + z.label);
    message.textContent = z.msg;
    traffic.setAttribute("aria-label", "Noise signal: " + z.label);
    traffic.querySelectorAll(".tl").forEach(function (tl) {
      tl.classList.toggle("on", tl.classList.contains(zone));
    });
    stage.classList.toggle("zone-amber", zone === "amber");
    stage.classList.toggle("zone-red", zone === "red");
    amberMark.style.left = t.amber + "%";
    redMark.style.left = t.red + "%";
    amberVal.textContent = t.amber;
    redVal.textContent = t.red;
  }
  function startDemo() {
    micToken++; micPending = false;
    stopMic();
    demo = true;
    demoBtn.setAttribute("aria-pressed", "true");
    micBtn.textContent = "Start microphone";
    status.textContent = "Demo mode is on — no microphone is being used. Try the Quiet, Talking and Too loud buttons.";
    clearInterval(demoTimer);
    var tick = 0;
    demoTimer = setInterval(function () {
      tick++;
      var wobble = Math.sin(tick / 3) * 6 + (Math.random() * 8 - 4);
      level += ((demoTarget + wobble) - level) * 0.25;
      level = Math.max(0, Math.min(100, level));
      paint();
    }, 140);
  }
  function stopDemo() { clearInterval(demoTimer); demoTimer = null; }
  function stopMic() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); });
    stream = null;
    if (audioCtx) { var closed = audioCtx.close(); if (closed && closed.catch) closed.catch(function () {}); }
    audioCtx = null;
  }
  function startMic() {
    if (stream || micPending) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      status.textContent = "This browser cannot use a microphone here, so demo mode stays on. Nothing is being recorded.";
      startDemo();
      return;
    }
    status.textContent = "Asking your browser for microphone permission…";
    micPending = true;
    var token = ++micToken;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
      if (token !== micToken) { /* demo chosen while waiting: release the mic at once */
        s.getTracks().forEach(function (tr) { tr.stop(); });
        return;
      }
      micPending = false;
      stopDemo();
      demo = false;
      demoBtn.setAttribute("aria-pressed", "false");
      stream = s;
      try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.resume) { var resumed = audioCtx.resume(); if (resumed && resumed.catch) resumed.catch(function () {}); }
      var source = audioCtx.createMediaStreamSource(s);
      var analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser); /* analyser only — no recorder, no destination */
      var data = new Float32Array(analyser.fftSize);
      micBtn.textContent = "Stop microphone";
      status.textContent = "Microphone on — measuring loudness live in your browser. Sound is never recorded or uploaded.";
      (function loop() {
        if (!stream) return;
        analyser.getFloatTimeDomainData(data);
        var sum = 0;
        for (var i = 0; i < data.length; i++) sum += data[i] * data[i];
        var rms = Math.sqrt(sum / data.length);
        var target = rmsToLevel(rms, parseInt(sensEl.value, 10));
        level += (target - level) * (target > level ? 0.55 : 0.12);
        paint();
        raf = requestAnimationFrame(loop);
      })();
      } catch (e) { /* no Web Audio: never leave the mic live while claiming demo mode */
        stopMic();
        status.textContent = "This browser could not start audio analysis, so demo mode is on instead. Nothing is being recorded.";
        startDemo();
      }
    }).catch(function () {
      if (token !== micToken) return;
      micPending = false;
      status.textContent = "Microphone permission was not given, so demo mode is on instead. You can allow the microphone in your browser settings and try again.";
      startDemo();
    });
  }
  micBtn.addEventListener("click", function () {
    if (stream) { startDemo(); status.textContent = "Microphone stopped. Demo mode is on — nothing is being listened to or recorded."; }
    else startMic();
  });
  demoBtn.addEventListener("click", startDemo);
  document.querySelectorAll("[data-nm-demo]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!demo) startDemo();
      demoTarget = parseInt(btn.getAttribute("data-nm-demo"), 10);
    });
  });
  sensEl.addEventListener("input", paint);
  amberEl.addEventListener("input", function () {
    if (parseInt(redEl.value, 10) <= parseInt(amberEl.value, 10)) redEl.value = parseInt(amberEl.value, 10) + 1;
    paint();
  });
  redEl.addEventListener("input", function () {
    if (parseInt(redEl.value, 10) <= parseInt(amberEl.value, 10)) amberEl.value = parseInt(redEl.value, 10) - 1;
    paint();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && (stream || micPending)) {
      startDemo();
      status.textContent = "Microphone stopped because the page was hidden. Press Start microphone to use it again.";
    }
  });
  window.addEventListener("pagehide", function () { stopMic(); stopDemo(); });
  paint();
  startDemo();
})();
