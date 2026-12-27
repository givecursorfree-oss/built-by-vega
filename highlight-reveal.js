(function () {
  const COLOR = "#FFEB3B";
  const STROKE = 8;
  const OPACITY = 0.7;
  const DURATION = 1200;
  const DELAY = 200;

  function underlinePath(width, height) {
    const padding = STROKE / 2;
    const y = height - padding;
    return (
      "M " + padding + " " + y +
      " Q " + width * 0.3 + " " + (y - 2) +
      " " + width * 0.6 + " " + (y + 1) +
      " T " + (width - padding) + " " + y
    );
  }

  function mount(title) {
    if (!title || title.dataset.highlightReveal === "1") return;
    title.dataset.highlightReveal = "1";

    const wrap = document.createElement("span");
    wrap.className = "hr-reveal";
    const copy = document.createElement("span");
    copy.className = "hr-copy";
    while (title.firstChild) copy.appendChild(title.firstChild);
    wrap.appendChild(copy);
    title.appendChild(wrap);

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("hr-reveal-svg");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", COLOR);
    path.setAttribute("stroke-width", String(STROKE));
    path.setAttribute("stroke-opacity", String(OPACITY));
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    path.style.filter = "url(#hr-rough-paper)";

    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    defs.innerHTML =
      '<filter id="hr-rough-paper" x="-8%" y="-8%" width="116%" height="116%">' +
      '<feTurbulence baseFrequency="0.04" numOctaves="5" result="noise" seed="1"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="noise" scale="1"/>' +
      "</filter>";
    svg.append(defs, path);
    wrap.appendChild(svg);

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let drawn = false;

    function measure() {
      const width = Math.ceil(wrap.getBoundingClientRect().width);
      const height = Math.ceil(wrap.getBoundingClientRect().height);
      if (!width || !height) return;
      svg.setAttribute("viewBox", "0 0 " + width + " " + height);
      svg.setAttribute("width", String(width));
      svg.setAttribute("height", String(height));
      path.setAttribute("d", underlinePath(width, height));
      const length = path.getTotalLength();
      path.style.strokeDasharray = String(length);
      if (drawn || reduce) {
        path.style.transition = "none";
        path.style.strokeDashoffset = "0";
      } else {
        path.style.strokeDashoffset = String(length);
      }
    }

    function reveal() {
      if (drawn) return;
      drawn = true;
      measure();
      if (reduce) {
        path.style.strokeDashoffset = "0";
        return;
      }
      path.style.transition = "stroke-dashoffset " + DURATION + "ms ease-in-out " + DELAY + "ms";
      requestAnimationFrame(function () {
        path.style.strokeDashoffset = "0";
      });
    }

    measure();
    new ResizeObserver(measure).observe(wrap);

    if (reduce) {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          reveal();
          observer.disconnect();
        }
      },
      { rootMargin: "-20% 0px", threshold: 0.2 }
    );
    observer.observe(title);
  }

  function start() {
    const title = document.getElementById("sv-title");
    if (title) {
      mount(title);
      return;
    }
    const watch = new MutationObserver(function () {
      const node = document.getElementById("sv-title");
      if (!node) return;
      watch.disconnect();
      mount(node);
    });
    watch.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
