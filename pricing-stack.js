(function () {
  const mobile = matchMedia("(max-width: 900px)");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let cards = [];

  function collect() {
    cards = Array.from(document.querySelectorAll(".gpr-grid .gpr-card"));
    return cards.length > 0;
  }

  function clear() {
    cards.forEach(function (card) {
      card.style.transform = "";
    });
  }

  function update() {
    if (!cards.length && !collect()) return;
    if (!mobile.matches || reduce.matches) {
      clear();
      return;
    }
    cards.forEach(function (card, index) {
      const next = cards[index + 1];
      if (!next) {
        card.style.transform = "";
        return;
      }
      const nextTop = next.getBoundingClientRect().top;
      const stick = card.getBoundingClientRect().top;
      const progress = Math.min(1, Math.max(0, (stick + 220 - nextTop) / 220));
      const scale = 1 - progress * 0.055;
      card.style.transform = "scale(" + scale.toFixed(3) + ")";
    });
  }

  function boot() {
    if (collect()) {
      update();
      return;
    }
    const observer = new MutationObserver(function () {
      if (collect()) {
        observer.disconnect();
        update();
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  mobile.addEventListener("change", update);
  reduce.addEventListener("change", update);
  boot();
})();
