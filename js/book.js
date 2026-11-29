// Booking flow concept, three stages: your visit -> your sail -> checkout.
// Prices and rules from the client's Rezdy products. Times are illustrative;
// the live build would read availability from Rezdy.
(() => {
  const R = "https://bonairelandsailingadventures.rezdy.com/";
  const EXP = {
    track:   { name: "Track session", img: "img/rider-lime-coast-960.webp", pickup: true,
               rezdy: R + "454508/single-blokart-session", rezdyDouble: R + "454831/double-blokart-session-1-adult-and-1-child" },
    waves:   { name: "Wind & Waves", img: "img/catamaran-960.webp", img2: "img/two-riders-sea-960.webp", times: ["9:00"], note: "Departs from the marina at 9:00. Back on land by 2:30 PM.",
               rezdy: R + "542895/combo-experience-wind-waves" },
    caving:  { name: "Caving & Landsailing", img: "img/cave-entrance-960.webp", img2: "img/rider-lime-coast-960.webp", times: ["8:00", "11:00"], note: "8:00 starts in the cave, 11:00 starts on the track. You drive yourself, maps provided.",
               rezdy: R + "464869/combo-experience-caving-and-landsailing" },
    private: { name: "Private track", img: "img/fleet-riders-960.webp", pickup: "quote",
               rezdy: R + "744817/private-track-rental" },
  };
  const WEEKDAY = ["13:00", "14:00", "15:00", "16:00"];
  const WEEKEND = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const LIMITS = { older: [0, 40], kids: [0, 10], hours: [1, 4] };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (n) => "US$" + n.toLocaleString("en-US");
  const pretty = (dt) => dt.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  document.addEventListener("DOMContentLoaded", () => {
    const form = $("[data-book]");
    if (!form) return;
    const q = new URLSearchParams(location.search);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const S = { stage: 1, reached: 1, date: null, time: null, exp: null, older: 2, kids: 0, hours: 1, view: new Date(today.getFullYear(), today.getMonth(), 1) };

    // Prefill from links and the home widget
    // Late in the month, open the calendar on next month so there are days to pick
    if (new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() - today.getDate() < 5) S.view = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    if (q.get("date")) { const d = new Date(q.get("date") + "T00:00"); if (d >= today) { S.date = d; S.view = new Date(d.getFullYear(), d.getMonth(), 1); } }
    if (q.has("older") || q.has("riders")) S.older = Math.max(0, Math.min(40, +(q.get("older") ?? q.get("riders")) || 0));
    if (q.has("kids")) S.kids = Math.max(0, Math.min(10, +q.get("kids") || 0));
    if (["cruise", "stay", "local"].includes(q.get("visit"))) form.elements.visit.value = q.get("visit");
    const qe = q.get("exp");
    if (qe === "single" || qe === "double") S.exp = "track";
    else if (EXP[qe]) S.exp = qe;
    if (qe === "double" && !q.has("kids")) { S.older = 1; S.kids = 1; }
    if (S.older + S.kids === 0) S.older = 1;
    // arriving for Wind & Waves: start at its minimum group so the choice is kept
    if (S.exp === "waves" && !q.has("older") && !q.has("riders")) S.older = 8;

    const visit = () => form.elements.visit.value;
    const local = () => visit() === "local";
    const total = () => S.older + S.kids;

    // What fits this group: { ok, why, price, karts }
    function fit(k) {
      const n = total(), kids = S.kids, older = S.older;
      if (k === "track") {
        if (kids > 2) return { ok: false, why: "We have 2 double karts, so up to 2 children aged 3 to 7. Try the private track." };
        if (kids > older) return { ok: false, why: "Each child aged 3 to 7 rides with someone 8 or older." };
        const doubles = kids, singles = older - kids;
        if (singles + doubles > 12) return { ok: false, why: "Up to 12 karts per booking. Bigger groups book the private track." };
        if (singles + doubles === 0) return { ok: false, why: "Add at least one rider." };
        const ps = local() ? 30 : 60, pd = local() ? 40 : 70;
        const parts = [];
        if (singles) parts.push(plural(singles, "single", "singles"));
        if (doubles) parts.push(plural(doubles, "double", "doubles"));
        return { ok: true, why: `${parts.join(" + ")}, 45 minutes sailing`, price: singles * ps + doubles * pd, karts: parts.join(" + "), singles, doubles };
      }
      if (k === "waves") {
        if (n < 8 || n > 12) return { ok: false, why: `A private day for 8 to 12 guests. You are ${n}.` };
        return { ok: true, why: `Catamaran morning, track afternoon, ${n} guests`, price: n * 180 };
      }
      if (k === "caving") {
        if (visit() === "cruise") return { ok: false, why: "About 7 hours with your own car, too long for most port days." };
        if (kids) return { ok: false, why: "Ages 10 and up in the caves." };
        if (n > 6) return { ok: false, why: `Up to 6 guests per booking. You are ${n}.` };
        return { ok: true, why: `Two caves, lunch in Rincon, then the track, ${n} guests`, price: n * 110 };
      }
      return { ok: true, why: n > 12 ? `Your ${n} take turns, up to 12 karts at once` : "The whole track, your group only", price: 550 * S.hours };
    }
    const best = () => (fit("track").ok ? "track" : "private");

    // Calendar
    const grid = $("[data-cal-grid]");
    function drawCal() {
      $("[data-cal-title]").textContent = `${MONTHS[S.view.getMonth()]} ${S.view.getFullYear()}`;
      const first = (S.view.getDay() + 6) % 7;
      const days = new Date(S.view.getFullYear(), S.view.getMonth() + 1, 0).getDate();
      grid.innerHTML = "";
      for (let i = 0; i < first; i++) grid.append(document.createElement("span"));
      for (let n = 1; n <= days; n++) {
        const dt = new Date(S.view.getFullYear(), S.view.getMonth(), n);
        const b = document.createElement("button");
        b.type = "button"; b.textContent = n; b.className = "cal__d";
        b.setAttribute("aria-label", dt.toDateString());
        if (dt < today) b.disabled = true;
        if (+dt === +today) b.classList.add("is-today");
        const on = !!S.date && +dt === +S.date;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.addEventListener("click", () => { S.date = dt; S.time = null; $("[data-err=date]").hidden = true; drawCal(); update(); });
        grid.append(b);
      }
      $("[data-cal-prev]").disabled = S.view <= new Date(today.getFullYear(), today.getMonth(), 1);
    }
    $("[data-cal-prev]").addEventListener("click", () => { S.view = new Date(S.view.getFullYear(), S.view.getMonth() - 1, 1); drawCal(); });
    $("[data-cal-next]").addEventListener("click", () => { S.view = new Date(S.view.getFullYear(), S.view.getMonth() + 1, 1); drawCal(); });

    // Steppers (guests, hours)
    $$("[data-n]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.n, [lo, hi] = LIMITS[k];
      S[k] = Math.min(hi, Math.max(lo, S[k] + +b.dataset.d));
      if (total() === 0) S[k] = 1;
      update();
    }));

    // Session list
    function drawExp() {
      $$("[data-exp]").forEach((el) => {
        const k = el.dataset.exp, f = fit(k), input = el.querySelector("input");
        input.disabled = !f.ok;
        el.classList.toggle("is-off", !f.ok);
        el.classList.toggle("is-best", f.ok && k === best());
        $("[data-why]", el).textContent = f.why;
        $("[data-price]", el).innerHTML = !f.ok ? "" : k === "private" ? `${fmt(550)}<small> / hr</small>` : fmt(f.price);
        input.checked = S.exp === k;
      });
      const fitting = Object.keys(EXP).filter((k) => fit(k).ok).length;
      $("[data-fit-note]").textContent = `${plural(total(), "guest", "guests")}${S.date ? ", " + pretty(S.date) : ""}. ${fitting} of 4 sessions suit your group.`;
    }

    function drawSlots() {
      const box = $("[data-slots]"); box.innerHTML = "";
      const e = S.exp && EXP[S.exp];
      const cruise = visit() === "cruise";
      $("[data-slot-note]").textContent = (e && e.note) || (cruise ? "Pick a start that gets you back to the pier at least 90 minutes before all aboard." : "Sessions last about an hour. Arrive 5 minutes early.");
      if (!S.date || !e) { $("[data-slot-title]").textContent = !S.date ? "Pick a day first." : "Pick a session above to see start times."; return; }
      $("[data-slot-title]").textContent = `Start times on ${pretty(S.date)}`;
      const list = e.times || ([0, 6].includes(S.date.getDay()) ? WEEKEND : WEEKDAY);
      const now = new Date();
      list.forEach((t) => {
        const [h, m] = t.split(":").map(Number);
        const at = new Date(S.date); at.setHours(h, m);
        const b = document.createElement("button");
        b.type = "button"; b.className = "slot"; b.setAttribute("role", "radio");
        b.innerHTML = `<strong>${t}</strong>`;
        b.disabled = at - now < 60 * 60 * 1000;
        b.setAttribute("aria-checked", S.time === t ? "true" : "false");
        b.classList.toggle("is-on", S.time === t);
        b.addEventListener("click", () => { S.time = t; $("[data-err=time]").hidden = true; update(); });
        box.append(b);
      });
    }

    form.addEventListener("change", (ev) => {
      const n = ev.target.name;
      if (n === "exp") { S.exp = ev.target.value; S.time = null; $("[data-fit-note]").classList.remove("is-err"); swapImg(); }
      if (n === "pickup") $("[data-resort]").hidden = ev.target.value !== "resort";
      if (n === "visit" && visit() === "cruise" && form.elements.pickup.value === "none") form.elements.pickup.value = "South Pier";
      update();
    });

    function price() {
      if (!S.exp) return null;
      const f = fit(S.exp), e = EXP[S.exp];
      if (!f.ok) return null;
      let t = f.price;
      const p = form.elements.pickup.value;
      const pk = e.pickup && p !== "none" ? p : null;
      if (e.pickup === true && pk) t += 10 * total();
      return { t, pk, f };
    }

    function swapImg() {
      const e = (S.exp && EXP[S.exp]) || EXP.track;
      const a = $("[data-sum-img]"), b2 = $("[data-sum-img2]"), frame = $("[data-sum-frame]");
      if (a.src.endsWith(e.img) && (!e.img2 ? b2.hidden : b2.src.endsWith(e.img2))) return;
      frame.style.opacity = 0;
      setTimeout(() => {
        a.src = e.img;
        b2.hidden = !e.img2;
        if (e.img2) b2.src = e.img2;
        frame.classList.toggle("is-split", !!e.img2);
        frame.style.opacity = 1;
      }, 180);
    }

    // wind forecast for the chosen day (up to 7 days ahead)
    function showWind() {
      const el = $("[data-day-wind]");
      if (!el || !window.TrackWind || !S.date) { if (el) el.hidden = true; return; }
      const iso = `${S.date.getFullYear()}-${String(S.date.getMonth() + 1).padStart(2, "0")}-${String(S.date.getDate()).padStart(2, "0")}`;
      TrackWind.load().then((d) => {
        const w = TrackWind.day(d, iso);
        if (!w) { el.hidden = true; return; }
        const v = TrackWind.verdict(w.avg);
        el.className = `daywind daywind--${v.k}`;
        el.innerHTML = `<i class="ph ph-wind"></i> Forecast for ${pretty(S.date)}: ${w.min} to ${w.max} kn from the ${w.dir}. <strong>${v.t}.</strong>`;
        el.hidden = false;
      }).catch(() => { el.hidden = true; });
    }

    function update() {
      if (S.exp && !fit(S.exp).ok) { S.exp = null; S.time = null; }
      $("[data-out=older]").textContent = S.older;
      $("[data-out=kids]").textContent = S.kids;
      $("[data-out=hours]").textContent = S.hours;
      $$("[data-n]").forEach((b) => {
        const k = b.dataset.n, [lo, hi] = LIMITS[k];
        b.disabled = +b.dataset.d < 0 ? S[k] <= lo || (k !== "hours" && total() <= 1) : S[k] >= hi;
      });
      $("[data-who-note]").textContent = S.kids > 2 ? "More than 2 young children? We have 2 double karts, so the private track works best." : total() > 12 ? "More than 12? The private track lets everyone take turns." : "";
      drawExp(); drawSlots(); showWind();

      const e = S.exp && EXP[S.exp];
      $("[data-hours]").hidden = S.exp !== "private";
      $("[data-pickup-step]").hidden = !(e && e.pickup);
      $$("[data-pk-price]").forEach((s) => (s.textContent = e && e.pickup === "quote" ? "Quoted for your group" : "+US$10 pp"));
      $("[data-local-note]").hidden = !(local() && S.exp === "track");

      const p = price();
      $("[data-sum-title]").textContent = e ? e.name : "Your booking";
      $("[data-sum-date]").textContent = S.date ? pretty(S.date) : "Not chosen";
      $("[data-sum-time]").textContent = S.time || "Not chosen";
      $("[data-sum-group]").textContent = S.kids ? `${S.older} + ${plural(S.kids, "child", "children")}` : plural(S.older, "guest", "guests");
      $("[data-sum-karts-row]").hidden = !(p && p.f.karts) && S.exp !== "private";
      $("[data-sum-karts]").textContent = S.exp === "private" ? plural(S.hours, "hour", "hours") : p?.f.karts || "";
      $("[data-sum-karts-row] dt").lastChild.textContent = S.exp === "private" ? " Track time" : " Karts";
      $("[data-sum-pickup-row]").hidden = !(p && p.pk);
      $("[data-sum-pickup]").textContent = p?.pk === "resort" ? "From your resort" : p?.pk || "";
      $("[data-sum-total]").textContent = p ? fmt(p.t) + (e.pickup === "quote" && p.pk ? " + pickup" : "") : "Pick a session";
      $("[data-bar-what]").textContent = e ? `${e.name}, ${plural(total(), "guest", "guests")}` : `${plural(total(), "guest", "guests")}${S.date ? ", " + pretty(S.date) : ""}`;
      $("[data-bar-total]").textContent = p ? fmt(p.t) : `Step ${S.stage} of 3`;
      $("[data-bar-go]").textContent = S.stage === 3 ? "Pay securely" : "Continue";
    }

    // Stages
    function check(stage) {
      if (stage === 1 && !S.date) { $("[data-err=date]").hidden = false; return $("[data-cal-grid]"); }
      if (stage === 2) {
        if (!S.exp) { $("[data-fit-note]").classList.add("is-err"); return $("[data-exp-list]"); }
        if (!S.time) { $("[data-err=time]").hidden = false; return $("[data-slots]"); }
        const resort = $("#b-resort");
        if (!$("[data-pickup-step]").hidden && !$("[data-resort]").hidden && !resort.value.trim()) { resort.closest(".field").classList.add("is-error"); return resort; }
      }
      return null;
    }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function go(n, focus = true) {
      S.stage = n; S.reached = Math.max(S.reached, n); form.dataset.stage = n;
      $$("[data-stage]").forEach((s) => (s.hidden = +s.dataset.stage !== n));
      $$("[data-goto]").forEach((b) => {
        const k = +b.dataset.goto;
        b.disabled = k > S.reached;
        b.classList.toggle("is-done", k < n);
        k === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current");
      });
      $("[data-pay]").hidden = n !== 3;
      const sn = $("[data-sum-next]");
      sn.hidden = n === 3;
      sn.innerHTML = (n === 1 ? "Show my sessions" : "Continue to checkout") + ' <i class="ph ph-arrow-right"></i>';
      update();
      if (focus) {
        $(".bookhead").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        setTimeout(() => $(`[data-stage="${n}"] [data-stage-h]`).focus({ preventScroll: true }), 350);
      }
    }
    function next() {
      const bad = check(S.stage);
      if (bad) { bad.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); return; }
      if (S.stage === 1 && !S.exp) { S.exp = best(); swapImg(); }
      go(S.stage + 1);
    }
    $$("[data-next], [data-sum-next]").forEach((b) => b.addEventListener("click", next));
    $$("[data-back]").forEach((b) => b.addEventListener("click", () => go(S.stage - 1)));
    $$("[data-goto]").forEach((b) => b.addEventListener("click", () => {
      const n = +b.dataset.goto;
      for (let s = S.stage; s < n; s++) { if (check(s)) { go(s); return; } }
      go(n);
    }));
    $("[data-bar-go]").addEventListener("click", () => (S.stage < 3 ? next() : form.requestSubmit(form.querySelector('[value="pay"]'))));

    // Submit: validate details, then hand off
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      let first = null;
      $$("[data-stage='3'] [required]", form).forEach((el) => {
        const bad = !el.value.trim() || (el.type === "email" && !/^\S+@\S+\.\S+$/.test(el.value));
        el.closest(".field").classList.toggle("is-error", bad);
        el.setAttribute("aria-invalid", bad);
        if (bad) first = first || el;
      });
      if (first) { first.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); setTimeout(() => first.focus({ preventScroll: true }), 400); return; }

      const e = EXP[S.exp], p = price(), f = form.elements;
      const lines = [
        "Hi! I'd like to book:", e.name, `${pretty(S.date)} at ${S.time}`,
        `Group: ${S.older} aged 8+${S.kids ? `, ${S.kids} aged 3 to 7` : ""}`,
        p.f.karts ? `Karts: ${p.f.karts}` : S.exp === "private" ? `Track time: ${plural(S.hours, "hour", "hours")}` : "",
        p.pk ? "Pickup: " + (p.pk === "resort" ? f.resort.value : p.pk) : "",
        visit() === "cruise" ? "Arriving by cruise ship" : "", local() ? "Resident (sedula)" : "",
        `Total: ${fmt(p.t)}`, "|", f.name.value, f.email.value, f.phone.value,
      ].filter(Boolean).map((l) => (l === "|" ? "" : l));
      const done = $("[data-done]"), link = $("[data-done-link]");
      if (ev.submitter?.value === "wa") {
        link.href = `https://wa.me/5997861572?text=${encodeURIComponent(lines.join("\n"))}`;
        $("[data-done-text]").textContent = "Your booking is written out in WhatsApp. Send it and we confirm your slot.";
        link.innerHTML = 'Open WhatsApp <i class="ph ph-arrow-up-right"></i>';
      } else {
        link.href = S.exp === "track" && p.f.doubles && !p.f.singles ? e.rezdyDouble : e.rezdy;
        $("[data-done-text]").textContent = `${e.name}, ${pretty(S.date)} at ${S.time}, ${fmt(p.t)}. Secure checkout opens in a new tab with our booking partner Rezdy.`;
        link.innerHTML = 'Open secure checkout <i class="ph ph-arrow-up-right"></i>';
      }
      done.hidden = false; document.body.classList.add("is-locked"); link.focus();
    });
    const close = () => { $("[data-done]").hidden = true; document.body.classList.remove("is-locked"); };
    $("[data-done-close]").addEventListener("click", close);
    $("[data-done]").addEventListener("click", (e) => e.target.matches("[data-done]") && close());
    document.addEventListener("keydown", (e) => e.key === "Escape" && close());
    form.addEventListener("input", (e) => e.target.value?.trim() && e.target.closest(".field")?.classList.remove("is-error"));

    // Mobile total bar steps aside when the full summary or the footer is on screen
    const bar = $(".sumbar"), seen = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((x) => (x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)));
      bar.classList.toggle("is-hidden", seen.size > 0);
    });
    io.observe($(".sum")); io.observe($("[data-footer]"));

    if (visit() === "cruise") form.elements.pickup.value = "South Pier";
    // show which session they came to book
    if (S.exp) {
      const tag = document.createElement("p");
      tag.className = "booking-for";
      tag.innerHTML = `<i class="ph-fill ph-check-circle"></i> Booking <strong>${EXP[S.exp].name}</strong>. Pick your day and group, the rest is one step away.`;
      $('[data-stage="1"]').prepend(tag);
    }
    drawCal();
    const start = S.date && q.has("date") ? 2 : 1;
    if (start === 2 && !S.exp) S.exp = best();
    swapImg();
    go(start, false);
  });
})();
