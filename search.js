(function () {
  const onPricing = /pricing\.html$/i.test(location.pathname);
  const home = onPricing ? "index.html" : "";
  const index = [
    { title: "Home", detail: "Built by Vega homepage", href: home + "#home", keys: "home ideas built right" },
    { title: "Services", detail: "Engineering, software, research, documentation, presentations, support", href: home + "#services", keys: "services" },
    { title: "Engineering Projects", detail: "Mini and major engineering projects", href: home + "#service0", keys: "engineering mini major project viva" },
    { title: "Software Development", detail: "Web and mobile apps, APIs, databases", href: home + "#service1", keys: "software app api database" },
    { title: "Research Assistance", detail: "Questions, methods, papers, citations", href: home + "#service2", keys: "research paper methods citations" },
    { title: "Technical Documentation", detail: "Architecture diagrams, setup, reports", href: home + "#service3", keys: "documentation diagrams setup" },
    { title: "Presentations & Reports", detail: "Slides, posters, project reports", href: home + "#service4", keys: "presentation slides poster report" },
    { title: "Deployment & Support", detail: "Hosting, live build, handover help", href: home + "#service5", keys: "deployment support hosting" },
    { title: "Watch the film", detail: "From Ideas to Reality film", href: home + "#sv-film", keys: "film video watch" },
    { title: "Testimonials", detail: "Notes from the students and researchers we work with", href: home + "#testimonials", keys: "testimonials reviews notes" },
    { title: "How we work", detail: "Share, plan, prototype, build, handover", href: home + "#process", keys: "process steps plan prototype" },
    { title: "About Us", detail: "Why Built by Vega", href: home + "#about-us", keys: "about" },
    { title: "Contact", detail: "Email Supportnow.007@gmail.com or prepare a project brief", href: home + "#contact", keys: "contact brief start project email supportnow" },
    { title: "Pricing", detail: "Mini Project, Major Project, Research Paper", href: "pricing.html", keys: "pricing quote fees" },
    { title: "Mini Project", detail: "Semester and lab work, quoted after the brief", href: "pricing.html", keys: "mini project semester lab pricing" },
    { title: "Major Project", detail: "Complete final-year package", href: "pricing.html", keys: "major project final year pricing" },
    { title: "Research Paper", detail: "Publication support and formatting", href: "pricing.html", keys: "research paper publication turnitin pricing" }
  ];

  function normalize(value) {
    return String(value || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  function matches(query) {
    const q = normalize(query);
    if (!q) return index.slice(0, 8);
    return index.filter((item) => normalize(item.title + " " + item.detail + " " + item.keys).includes(q)).slice(0, 8);
  }

  let hashPending = Boolean(location.hash);

  function scrollToHash() {
    if (!hashPending) return;
    const id = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!id) {
      hashPending = false;
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    const jump = () => {
      const top = window.scrollY + target.getBoundingClientRect().top - 120;
      window.scrollTo(0, Math.max(0, top));
    };
    jump();
    hashPending = false;
    requestAnimationFrame(jump);
  }

  function mount() {
    if (document.querySelector(".site-search-btn")) {
      scrollToHash();
      return;
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "site-search-btn";
    btn.setAttribute("aria-label", "Search");
    btn.setAttribute("aria-haspopup", "dialog");
    btn.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12.8 12.8L17 17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><span>Search</span>';

    const root = document.createElement("div");
    root.className = "site-search";
    root.hidden = true;
    root.innerHTML = '<div class="site-search-panel" role="dialog" aria-modal="true" aria-labelledby="site-search-title"><div class="site-search-head"><h2 id="site-search-title">Search</h2><button type="button" class="site-search-close" aria-label="Close search">Close</button></div><label class="site-search-label" for="site-search-input">Find a page or service</label><input id="site-search-input" type="search" autocomplete="off" placeholder="Services, pricing, contact"><p class="site-search-status" role="status"></p><ul class="site-search-results"></ul></div>';

    document.body.append(btn, root);

    const input = root.querySelector("#site-search-input");
    const list = root.querySelector(".site-search-results");
    const status = root.querySelector(".site-search-status");
    const closeBtn = root.querySelector(".site-search-close");

    function align() {
      const menu = document.querySelector(".smn-menu-btn");
      const pill = document.querySelector('nav[aria-label="Primary"] [aria-hidden="true"]');
      const cta = document.querySelector(".smn-cta");
      btn.style.right = "auto";
      if (menu && menu.getClientRects().length) {
        const box = menu.getBoundingClientRect();
        btn.style.top = Math.round(box.top) + "px";
        btn.style.left = Math.round(box.left - 54) + "px";
        return;
      }
      const anchor = pill && pill.getClientRects().length ? pill : cta;
      if (!anchor) return;
      const box = anchor.getBoundingClientRect();
      btn.style.top = Math.round(box.top + (box.height - 44) / 2) + "px";
      const left = Math.min(window.innerWidth - 54, Math.round(box.right + 10));
      btn.style.left = left + "px";
    }

    function render() {
      const results = matches(input.value);
      list.innerHTML = "";
      if (!results.length) {
        status.textContent = "No matches. Try services, pricing, or contact.";
        return;
      }
      status.textContent = input.value.trim() ? results.length + " results" : "Popular pages";
      results.forEach((item) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = item.href;
        a.innerHTML = "<strong></strong><span></span>";
        a.querySelector("strong").textContent = item.title;
        a.querySelector("span").textContent = item.detail;
        a.addEventListener("click", (event) => {
          event.preventDefault();
          close(false);
          if (item.href.startsWith("#")) {
            hashPending = true;
            if (location.hash !== item.href) location.hash = item.href;
            else scrollToHash();
          } else {
            location.assign(item.href);
          }
        });
        li.append(a);
        list.append(li);
      });
    }

    function focusables() {
      return [...root.querySelectorAll("button, input, a[href]")].filter((el) => !el.hidden);
    }

    function open() {
      root.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      render();
      input.focus();
    }

    function close(restoreFocus) {
      root.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (restoreFocus !== false) btn.focus();
    }

    btn.addEventListener("click", open);
    closeBtn.addEventListener("click", () => close());
    root.addEventListener("click", (event) => {
      if (event.target === root) close();
    });
    input.addEventListener("input", render);
    document.addEventListener("keydown", (event) => {
      if (root.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    window.addEventListener("resize", align);
    window.addEventListener("hashchange", () => {
      hashPending = true;
      scrollToHash();
    });
    align();
    scrollToHash();
    new MutationObserver(() => {
      align();
      scrollToHash();
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
  window.addEventListener("load", mount);
})();
