// Shared behaviour for every page. No scroll listeners: IntersectionObserver only.
(() => {
  const d = document;
  d.documentElement.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WA = "5997861572";

  const ready = (fn) => (d.readyState !== "loading" ? fn() : d.addEventListener("DOMContentLoaded", fn));

  ready(() => {
    // WhatsApp links with a prefilled message
    d.querySelectorAll("[data-wa]").forEach((a) => {
      a.href = `https://wa.me/${WA}?text=${encodeURIComponent(a.dataset.wa)}`;
      a.target = "_blank";
      a.rel = "noopener";
    });

    // Header gets a hairline once the page moves
    const bar = d.querySelector("[data-topbar]");
    if (bar) {
      const s = d.createElement("div");
      s.style.cssText = "position:absolute;top:0;height:8px;width:1px;pointer-events:none";
      d.body.prepend(s);
      new IntersectionObserver(([e]) => bar.classList.toggle("is-stuck", !e.isIntersecting)).observe(s);
    }

    // Island switcher: close on outside click or Escape
    const isle = d.querySelector("[data-isle]");
    if (isle) {
      d.addEventListener("click", (e) => { if (isle.open && !isle.contains(e.target)) isle.open = false; });
      d.addEventListener("keydown", (e) => { if (e.key === "Escape" && isle.open) { isle.open = false; isle.querySelector("summary").focus(); } });
    }

    // Horizontal scrollers: arrow buttons move one card
    d.querySelectorAll("[data-hscroll]").forEach((h) => {
      const tr = h.querySelector("[data-hs-track]");
      const step = () => ((tr.querySelector("li, article") || tr.firstElementChild)?.getBoundingClientRect().width || 400) + 16;
      h.querySelector("[data-hs-prev]")?.addEventListener("click", () => tr.scrollBy({ left: -step(), behavior: "smooth" }));
      h.querySelector("[data-hs-next]")?.addEventListener("click", () => tr.scrollBy({ left: step(), behavior: "smooth" }));
    });

    // Drag to scroll (mouse); touch scrolls natively
    d.querySelectorAll("[data-drag]").forEach((el) => {
      let x0 = 0, s0 = 0, down = false, moved = false;
      el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; s0 = el.scrollLeft; el.classList.add("is-drag"); });
      window.addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true; el.scrollLeft = s0 - dx; });
      window.addEventListener("pointerup", () => { down = false; el.classList.remove("is-drag"); });
      el.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    });

    // Mobile sheet
    const btn = d.querySelector("[data-menu]");
    const sheet = d.getElementById("sheet");
    if (btn && sheet) {
      sheet.querySelectorAll(".sheet__nav a").forEach((a, i) => a.style.setProperty("--i", i));
      const set = (open) => {
        btn.setAttribute("aria-expanded", open);
        sheet.hidden = !open;
        d.body.classList.toggle("is-locked", open);
      };
      btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
      d.addEventListener("keydown", (e) => e.key === "Escape" && set(false));
      matchMedia("(min-width: 1101px)").addEventListener("change", (m) => m.matches && set(false));
    }

    // Reveal on enter, with a safety sweep so nothing stays hidden
    const els = d.querySelectorAll("[data-reveal]");
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
    } else {
      const io = new IntersectionObserver(
        (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("is-in"), io.unobserve(e.target))),
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      els.forEach((el) => io.observe(el));
      setTimeout(() => els.forEach((el) => el.getBoundingClientRect().top < innerHeight && el.classList.add("is-in")), 1600);
    }

    // Mobile dock hides over the footer and wherever a page marks [data-hide-dock]
    const dock = d.querySelector("[data-dock]");
    if (dock) {
      const hiders = new Set();
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? hiders.add(e.target) : hiders.delete(e.target)));
        dock.classList.toggle("is-hidden", hiders.size > 0);
      });
      d.querySelectorAll("[data-footer], [data-hide-dock]").forEach((el) => io.observe(el));
    }

    // YouTube in a modal (privacy-enhanced, only loads on click)
    d.querySelectorAll("[data-video]").forEach((b) =>
      b.addEventListener("click", () => {
        const m = d.createElement("div");
        m.className = "modal";
        m.setAttribute("role", "dialog");
        m.setAttribute("aria-modal", "true");
        m.setAttribute("aria-label", b.dataset.title || "Video");
        m.innerHTML = `<button class="modal__x" aria-label="Close video"><i class="ph ph-x"></i></button><div class="modal__box"><iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="${b.dataset.title || "Video"}"></iframe></div>`;
        const close = () => (m.remove(), d.body.classList.remove("is-locked"), b.focus());
        m.addEventListener("click", (e) => (e.target === m || e.target.closest(".modal__x")) && close());
        d.addEventListener("keydown", function k(e) { if (e.key === "Escape") { close(); d.removeEventListener("keydown", k); } });
        d.body.append(m);
        d.body.classList.add("is-locked");
        m.querySelector(".modal__x").focus();
      })
    );

    // Click-to-load map (no Google request until asked)
    d.querySelectorAll("[data-map]").forEach((b) =>
      b.addEventListener("click", () => {
        const f = d.createElement("iframe");
        f.src = b.dataset.map;
        f.title = "Map to the landsailing track";
        f.loading = "lazy";
        f.referrerPolicy = "no-referrer-when-downgrade";
        f.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border:0";
        b.replaceWith(f);
      })
    );
  });
})();
