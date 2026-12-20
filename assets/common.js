/* ClassPetal shared helpers: localStorage + fullscreen. Data never leaves the browser. */
(function () {
  "use strict";
  var PREFIX = "classpetal.";
  window.CP = {
    save: function (key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* private mode */ }
    },
    load: function (key, fallback) {
      try {
        var raw = localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    fullscreen: function (el) {
      if (document.fullscreenElement) { document.exitFullscreen(); }
      else if (el && el.requestFullscreen) { el.requestFullscreen(); }
    },
    esc: function (s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
  };
  document.querySelectorAll("[data-fullscreen]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      CP.fullscreen(document.querySelector(btn.getAttribute("data-fullscreen")));
    });
  });
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
