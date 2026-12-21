(function () {
  "use strict";

  var rows = Array.prototype.slice.call(document.querySelectorAll(".tracks .row"));
  var player = document.getElementById("player");
  var playAll = document.getElementById("playall");
  var toggle = document.getElementById("player-toggle");
  var titleEl = document.getElementById("player-title");
  var seek = document.getElementById("seek");
  var nowEl = document.getElementById("clock-now");
  var endEl = document.getElementById("clock-end");
  var lightbox = document.getElementById("lightbox");
  var lightImg = document.getElementById("lightbox-img");

  var audio = new Audio();
  audio.preload = "metadata";
  var current = null;

  function mmss(seconds) {
    if (!isFinite(seconds) || seconds < 0) { return "0:00"; }
    var total = Math.floor(seconds);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function clearActive() {
    rows.forEach(function (r) {
      r.parentNode.classList.remove("is-playing");
      r.setAttribute("aria-pressed", "false");
    });
    player.classList.remove("is-playing");
    if (playAll) { playAll.classList.remove("is-playing"); }
  }

  function markActive(row, playing) {
    clearActive();
    if (!row) { return; }
    current = row;
    row.parentNode.classList.add("is-playing");
    row.setAttribute("aria-pressed", playing ? "true" : "false");
    if (playing) { player.classList.add("is-playing"); }
    if (playAll) { playAll.classList.toggle("is-playing", !!playing); }
    titleEl.textContent = row.getAttribute("data-title") || "";
    player.hidden = false;
  }

  function playRow(row) {
    var src = row.getAttribute("data-src");
    if (!src) { return; }

    if (current === row) {
      if (audio.paused) {
        audio.play();
        markActive(row, true);
      } else {
        audio.pause();
        markActive(row, false);
      }
      return;
    }

    audio.src = src;
    audio.currentTime = 0;
    audio.play();
    markActive(row, true);
    seek.value = 0;
    nowEl.textContent = "0:00";
    endEl.textContent = "0:00";
  }

  function nextRow() {
    if (!current) { return null; }
    var i = rows.indexOf(current);
    for (var n = i + 1; n < rows.length; n++) {
      if (rows[n].getAttribute("data-src")) { return rows[n]; }
    }
    return null;
  }

  rows.forEach(function (row) {
    row.setAttribute("aria-pressed", "false");
    row.addEventListener("click", function () { playRow(row); });
  });

  if (playAll) {
    playAll.addEventListener("click", function () {
      if (!audio.paused) {
        audio.pause();
        if (current) { markActive(current, false); }
        return;
      }
      if (rows.length) { playRow(rows[0]); }
    });
  }

  toggle.addEventListener("click", function () {
    if (!audio.src) { return; }
    if (audio.paused) {
      audio.play();
      markActive(current, true);
    } else {
      audio.pause();
      markActive(current, false);
    }
  });

  audio.addEventListener("loadedmetadata", function () {
    endEl.textContent = mmss(audio.duration);
  });

  audio.addEventListener("timeupdate", function () {
    if (!audio.duration) { return; }
    var pct = (audio.currentTime / audio.duration) * 1000;
    if (document.activeElement !== seek) { seek.value = pct; }
    nowEl.textContent = mmss(audio.currentTime);
  });

  audio.addEventListener("play", function () {
    if (current) { markActive(current, true); }
  });

  audio.addEventListener("pause", function () {
    if (current) { markActive(current, false); }
  });

  audio.addEventListener("ended", function () {
    var nxt = nextRow();
    if (nxt) {
      playRow(nxt);
    } else {
      markActive(current, false);
      seek.value = 0;
      nowEl.textContent = "0:00";
    }
  });

  seek.addEventListener("input", function () {
    if (!audio.duration) { return; }
    audio.currentTime = (seek.value / 1000) * audio.duration;
  });

  document.addEventListener("keydown", function (e) {
    if (e.target === seek || e.target === toggle) { return; }
    if (e.code === "Space" && player.hidden === false && document.activeElement === document.body) {
      e.preventDefault();
      toggle.click();
    }
  });

  /* ---------- drawings ---------- */

  document.querySelectorAll(".shot").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var full = btn.getAttribute("data-full");
      if (!full) { return; }
      lightImg.src = full;
      lightImg.alt = btn.querySelector("img").alt;
      lightbox.showModal();
    });
  });

  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) { lightbox.close(); }
  });

  lightbox.addEventListener("close", function () {
    lightImg.removeAttribute("src");
  });
})();
