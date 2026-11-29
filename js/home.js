// Home: quick-book date, session register, first-hour track plan, reviews.
(() => {
  const d = document;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  d.addEventListener("DOMContentLoaded", () => {

    // Muted, looping preview video in the "feel" frame. Loads only when visible.
    const bg = d.querySelector("[data-bgvideo]");
    if (bg && !reduce) {
      const id = bg.dataset.bgvideo;
      const io = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        const f = d.createElement("iframe");
        f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3&cc_load_policy=0&cc_lang_pref=xx&enablejsapi=1`;
        f.title = "Preview video, muted";
        f.allow = "autoplay; encrypted-media; picture-in-picture";
        f.tabIndex = -1;
        f.addEventListener("load", () => setTimeout(() => bg.classList.add("is-on"), 900));
        bg.append(f);
      }, { rootMargin: "200px" });
      io.observe(bg);
    }

    // Hero carousel: slow crossfade, pauses when hidden or reduced motion
    const car = d.querySelector("[data-carousel]");
    if (car && !reduce) {
      const sl = [...car.querySelectorAll(".hero__slide")], dots = [...car.querySelectorAll(".hero__dots span")];
      let k = 0, tm = null;
      const go = () => { sl[k].classList.remove("is-on"); dots[k]?.classList.remove("is-on"); k = (k + 1) % sl.length; sl[k].classList.add("is-on"); dots[k]?.classList.add("is-on"); };
      new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !tm) tm = setInterval(go, 6000); if (!e.isIntersecting && tm) { clearInterval(tm); tm = null; } })).observe(car);
    }

    // Sound toggle for the preview video (YouTube player commands via postMessage)
    const snd = d.querySelector("[data-sound]");
    if (snd && bg) {
      snd.addEventListener("click", () => {
        const f = bg.querySelector("iframe");
        if (!f) return;
        const on = snd.getAttribute("aria-pressed") !== "true";
        const cmd = (func) => f.contentWindow.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
        cmd(on ? "unMute" : "mute");
        if (on) { f.contentWindow.postMessage(JSON.stringify({ event: "command", func: "setVolume", args: [80] }), "*"); cmd("playVideo"); }
        snd.setAttribute("aria-pressed", on);
        snd.querySelector("i").className = on ? "ph-fill ph-speaker-high" : "ph-fill ph-speaker-slash";
        snd.querySelector("[data-sound-label]").textContent = on ? "Sound off" : "Sound on";
      });
    }

    // Reviews (rv-auto): glide slowly on their own; hover, focus or touch hands control to the visitor
    const rail = d.querySelector(".rv-rail");
    if (rail && !reduce) {
      const track = rail.querySelector(".rv-track");
      [...track.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelectorAll("a").forEach((a) => (a.tabIndex = -1)); track.append(c); });
      let paused = false, visible = false, last = 0, pos = rail.scrollLeft;
      const half = () => track.scrollWidth / 2;
      const hold = () => (paused = true), go = () => { paused = false; pos = rail.scrollLeft; };
      rail.addEventListener("pointerenter", hold); rail.addEventListener("pointerleave", go);
      rail.addEventListener("focusin", hold); rail.addEventListener("focusout", go);
      rail.addEventListener("touchstart", hold, { passive: true });
      rail.closest("[data-hscroll]")?.querySelectorAll("[data-hs-prev],[data-hs-next]").forEach((b) => { b.addEventListener("pointerenter", hold); b.addEventListener("pointerleave", go); });
      new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(rail);
      const tick = (t) => {
        const dt = last ? Math.min(t - last, 50) : 0; last = t;
        if (!paused && visible) {
          pos += dt * 0.035;
          if (pos >= half()) pos -= half();
          rail.style.scrollBehavior = "auto"; rail.scrollLeft = pos; rail.style.scrollBehavior = "";
        } else pos = rail.scrollLeft;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    // Register: rows swap the big photo
    const reg = d.querySelector("[data-register]");
    if (reg) {
      const imgs = reg.querySelectorAll(".register__media img");
      const rows = reg.querySelectorAll(".register__list a");
      const show = (key) => {
        imgs.forEach((i) => i.classList.toggle("is-on", i.dataset.key === key));
        rows.forEach((r) => r.classList.toggle("is-on", r.dataset.key === key));
      };
      rows.forEach((r) => {
        r.addEventListener("mouseenter", () => show(r.dataset.key));
        r.addEventListener("focus", () => show(r.dataset.key));
      });
    }

    // First hour: the stage buttons drive the orange route on the track plan
    const circ = d.querySelector("[data-circuit]");
    if (circ) {
      const route = circ.querySelector(".circuit__route");
      const pins = circ.querySelectorAll("[data-pin]");
      const stops = circ.querySelectorAll("[data-stop]");
      const SEG = [[0, 0], [0, 6], [0, 100], [86, 14]]; // [from, length] on pathLength 100
      const show = (i) => {
        stops.forEach((b, j) => b.setAttribute("aria-pressed", j === i ? "true" : "false"));
        pins.forEach((p, j) => p.classList.toggle("is-on", j === i));
        route.style.setProperty("--from", SEG[i][0]);
        route.style.setProperty("--len", SEG[i][1]);
        circ.dataset.stage = i;
      };
      stops.forEach((b, i) => b.addEventListener("click", () => show(i)));
      show(0);
    }

    // Your first hour: one screen, four stages, autoplay until the visitor takes over
    const hr = d.querySelector("[data-hour]");
    if (hr) {
      const tabs = [...hr.querySelectorAll("[data-step]")];
      const panels = [...hr.querySelectorAll(".hour2__panel")];
      const pins = [...hr.querySelectorAll("[data-pin]")];
      const route = hr.querySelector(".hour2__route");
      const SEG = [[0, 0], [0, 0], [0, 100], [0, 0]];
      let i = 0, timer = null, manual = false;
      const show = (n, focus) => {
        i = (n + tabs.length) % tabs.length;
        tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; t.classList.toggle("is-done", k < i); });
        panels.forEach((p, k) => (p.hidden = k !== i));
        pins.forEach((p, k) => p.classList.toggle("is-on", k === i));
        route.style.setProperty("--from", SEG[i][0]); route.style.setProperty("--len", SEG[i][1]);
        hr.style.setProperty("--fill", i / (tabs.length - 1));
        hr.dataset.stage = i;
        if (focus) tabs[i].focus();
      };
      const stop = () => { manual = true; clearInterval(timer); timer = null; };
      tabs.forEach((t, k) => {
        t.addEventListener("click", () => { stop(); show(k); });
        t.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); stop(); show(i + (e.key === "ArrowRight" ? 1 : -1), true); }
        });
      });
      hr.querySelector("[data-hour-prev]").addEventListener("click", () => { stop(); show(i - 1); });
      hr.querySelector("[data-hour-next]").addEventListener("click", () => { stop(); show(i + 1); });
      show(0);
    }

    // Reviews: one at a time, manual, with swipe
    const rv = d.querySelector("[data-reviews]");
    if (rv) {
      const items = rv.querySelectorAll(".reviews__track figure");
      const count = rv.querySelector("[data-count]");
      let i = 0;
      const go = (n) => {
        i = (n + items.length) % items.length;
        items.forEach((f, j) => f.classList.toggle("is-on", j === i));
        count.textContent = `${i + 1} / ${items.length}`;
      };
      rv.querySelector("[data-prev]").addEventListener("click", () => go(i - 1));
      rv.querySelector("[data-next]").addEventListener("click", () => go(i + 1));
      let x0 = null;
      const track = rv.querySelector(".reviews__track");
      track.addEventListener("pointerdown", (e) => (x0 = e.clientX));
      track.addEventListener("pointerup", (e) => {
        if (x0 !== null && Math.abs(e.clientX - x0) > 40) go(i + (e.clientX < x0 ? 1 : -1));
        x0 = null;
      });
    }

  });
})();
