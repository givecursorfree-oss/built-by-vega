(function () {
  var SEEN = "vega-marble-seen";
  var FRAMES = [
    "marble-01.jpg",
    "marble-02.jpg",
    "marble-03.jpg",
    "marble-04.jpg",
    "marble-05.jpg",
    "marble-06.jpg"
  ];
  var FRAME_MS = 130;
  var root = document.documentElement;
  var loader = document.getElementById("marble-loader");
  if (!loader) return;

  function seen() {
    try { return sessionStorage.getItem(SEEN) === "1"; } catch (e) { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(SEEN, "1"); } catch (e) {}
  }
  function unlock() {
    root.classList.remove("marble-lock");
    root.style.overflow = "";
  }
  function finish() {
    timers.forEach(clearTimeout);
    stopFlash();
    if (countTimer) clearInterval(countTimer);
    countTimer = 0;
    markSeen();
    unlock();
    loader.setAttribute("aria-busy", "false");
    if (loader.parentNode) loader.parentNode.removeChild(loader);
  }

  if (seen() || root.classList.contains("marble-seen")) {
    finish();
    return;
  }

  loader.dataset.live = "1";
  root.classList.add("marble-lock");

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var windowEl = loader.querySelector(".marble-window");
  var frameEl = loader.querySelector(".marble-frame");
  var mediaEl = loader.querySelector(".marble-media");
  var markEl = loader.querySelector(".marble-mark");
  var leftEl = loader.querySelector(".marble-word-left");
  var rightEl = loader.querySelector(".marble-word-right");
  var countEl = loader.querySelector(".marble-count");
  var shots = Array.prototype.slice.call(loader.querySelectorAll(".marble-shot"));
  var timers = [];
  var flashTimer = 0;
  var countTimer = 0;
  var phase = 0;
  var frame = 0;

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function metrics() {
    var width = loader.clientWidth || window.innerWidth;
    var height = loader.clientHeight || window.innerHeight;
    var base = width < 700 ? 42 : 60;
    var leftW = leftEl.firstElementChild.offsetWidth;
    var rightW = rightEl.firstElementChild.offsetWidth;
    var current = parseFloat(getComputedStyle(loader).getPropertyValue("--marble-font")) || base;
    var fitNow = current / base || 1;
    var needed = (leftW + rightW) / fitNow + base * (0.3 * 2 + 0.82 * 2);
    var words = (leftW + rightW) / fitNow + base * 0.3 * 2;
    var avail = Math.max(0, width - 60);
    var fit = needed > 0 && avail > 0 ? Math.min(1, Math.max(0.2, Math.min(avail / needed, (avail * 0.62) / words))) : 1;
    var fontSize = base * fit;
    var icon = Math.round(fontSize * 0.82);
    var innerW = Math.max(0, width - 60);
    var room = innerW - leftW - rightW - fontSize * 0.3 * 2;
    var flashW = Math.max(icon * 2, Math.min(400, room > 0 ? room : 400));
    var flashH = Math.round(Math.max(300 * (flashW / 400), Math.min(300, flashW * 1.35)));
    if (width < 700) {
      flashW = Math.max(icon * 2, width - 32);
      flashH = Math.round(flashW * 9 / 16);
    }
    loader.style.setProperty("--marble-font", fontSize + "px");
    loader.style.setProperty("--marble-icon", icon + "px");
    loader.style.setProperty("--marble-gap-closed", fontSize * 0.14 + "px");
    loader.style.setProperty("--marble-gap-open", fontSize * 0.3 + "px");
    return { icon: icon, flashW: flashW, flashH: flashH, width: width, height: height, shift: (leftW - rightW) / 2 };
  }

  function showFrame(index) {
    frame = index;
    shots.forEach(function (shot, i) {
      shot.classList.toggle("is-on", i === index);
    });
  }

  function setPhase(next) {
    phase = next;
    loader.dataset.phase = String(next);
    var m = metrics();
    var stacked = m.width < 700 && next >= 3;
    loader.classList.toggle("marble-stack", stacked);
    var shift = next >= 5 || stacked ? 0 : m.shift;
    if (next <= 1) {
      windowEl.style.width = "0px";
      windowEl.style.height = m.icon + "px";
      windowEl.style.transform = "translateX(" + shift + "px) scale(1)";
    } else if (next === 2) {
      windowEl.style.width = m.icon + "px";
      windowEl.style.height = m.icon + "px";
      windowEl.style.transform = "translateX(" + shift + "px) scale(1)";
    } else if (next === 3 || next === 4) {
      windowEl.style.width = m.flashW + "px";
      windowEl.style.height = m.flashH + "px";
      windowEl.style.transform = "translateX(" + shift + "px) scale(" + (next === 4 ? "0.94" : "1") + ")";
    } else {
      windowEl.style.width = m.width + "px";
      windowEl.style.height = m.height + "px";
      windowEl.style.transform = "translateX(0px) scale(1)";
    }
    if (next >= 3 && next <= 4) startFlash();
    if (next >= 4) {
      stopFlash();
      showFrame(shots.length - 1);
      countEl.textContent = "100";
      countEl.setAttribute("aria-valuenow", "100");
    }
    if (next >= 6) loader.classList.add("is-exit");
  }

  function startFlash() {
    if (flashTimer) return;
    showFrame(0);
    var started = performance.now();
    var flashMs = Math.max(600, shots.length * FRAME_MS * 1.5);
    flashTimer = setInterval(function () {
      showFrame((frame + 1) % shots.length);
    }, FRAME_MS);
    countTimer = setInterval(function () {
      var t = Math.min(1, (performance.now() - started) / flashMs);
      var value = String(Math.round((1 - (1 - t) * (1 - t)) * 100));
      countEl.textContent = value;
      countEl.setAttribute("aria-valuenow", value);
      if (t >= 1) {
        clearInterval(countTimer);
        countTimer = 0;
      }
    }, 16);
  }

  function stopFlash() {
    if (flashTimer) clearInterval(flashTimer);
    flashTimer = 0;
  }

  function preload() {
    return Promise.race([
      Promise.all(FRAMES.map(function (src) {
        return new Promise(function (resolve) {
          var img = new Image();
          img.onload = img.onerror = resolve;
          img.src = src;
        });
      })),
      new Promise(function (resolve) { setTimeout(resolve, 4000); })
    ]);
  }

  loader.querySelector(".marble-skip").addEventListener("click", function () {
    timers.forEach(clearTimeout);
    stopFlash();
    finish();
  });
  document.addEventListener("keydown", function onKey(event) {
    if (event.key === "Escape") {
      document.removeEventListener("keydown", onKey);
      timers.forEach(clearTimeout);
      stopFlash();
      finish();
    }
  });

  metrics();
  setPhase(0);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (loader.isConnected) setPhase(phase);
    });
  }

  if (reduce) {
    setPhase(5);
    showFrame(shots.length - 1);
    later(finish, 900);
    return;
  }

  later(function () { setPhase(1); }, 150);
  later(function () { setPhase(2); }, 900);

  var minWait = new Promise(function (resolve) { later(resolve, 1700); });
  Promise.all([preload(), minWait]).then(function () {
    if (!loader.isConnected) return;
    var flashMs = Math.max(600, shots.length * FRAME_MS * 1.5);
    setPhase(3);
    later(function () { setPhase(4); }, flashMs);
    later(function () { setPhase(5); }, flashMs + 450);
    later(function () { setPhase(6); }, flashMs + 450 + 1300 + 450);
    later(finish, flashMs + 450 + 1300 + 450 + 1150);
  });

  addEventListener("resize", function () {
    if (loader.isConnected) setPhase(phase);
  });
})();
