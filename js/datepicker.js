// Branded date picker. Enhances <input type="date" data-dp>: the input becomes hidden
// (still submits yyyy-mm-dd), a button shows the chosen day, a popover holds the calendar.
(() => {
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const parse = (s) => (s ? new Date(s + "T00:00") : null);
  const nice = (d) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

  function enhance(input) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const id = input.id;
    const wrap = document.createElement("div");
    wrap.className = "dp";
    input.parentNode.insertBefore(wrap, input);
    input.type = "hidden";
    input.removeAttribute("id");
    const btn = document.createElement("button");
    btn.type = "button"; btn.id = id; btn.className = "dp__btn input";
    btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<span data-dp-label>Pick a day</span><i class="ph ph-calendar-blank" aria-hidden="true"></i>';
    const pop = document.createElement("div");
    pop.className = "dp__pop"; pop.hidden = true;
    pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Choose a day");
    wrap.append(btn, pop, input);

    if (!input.value && input.dataset.dpDefault) input.value = iso(add(today, +input.dataset.dpDefault));
    let sel = parse(input.value);
    let view = new Date((sel || today).getFullYear(), (sel || today).getMonth(), 1);
    const sat = add(today, (6 - today.getDay() + 7) % 7);

    function setValue(d, close) {
      sel = d; input.value = iso(d);
      btn.querySelector("[data-dp-label]").textContent = nice(d);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      btn.closest(".field")?.classList.remove("is-error");
      if (close) hide(); else draw();
    }

    function draw() {
      const first = (view.getDay() + 6) % 7;
      const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      const atMin = view <= new Date(today.getFullYear(), today.getMonth(), 1);
      let cells = "";
      for (let i = 0; i < first; i++) cells += "<span></span>";
      for (let n = 1; n <= days; n++) {
        const d = new Date(view.getFullYear(), view.getMonth(), n);
        const past = d < today, wk = d.getDay() === 0 || d.getDay() === 6;
        const cls = ["dp__d", wk ? "is-wk" : "", +d === +today ? "is-today" : "", sel && +d === +sel ? "is-on" : ""].join(" ");
        cells += `<button type="button" class="${cls}" data-d="${iso(d)}" ${past ? "disabled" : ""} aria-label="${d.toDateString()}${wk ? ", from 10 AM" : ", from 1 PM"}"${sel && +d === +sel ? ' aria-pressed="true"' : ""}>${n}</button>`;
      }
      pop.innerHTML = `
        <div class="dp__quick">
          <button type="button" data-q="0">Today</button>
          <button type="button" data-q="1">Tomorrow</button>
          <button type="button" data-q="sat">This weekend</button>
        </div>
        <div class="dp__head">
          <button type="button" class="dp__nav" data-m="-1" aria-label="Previous month" ${atMin ? "disabled" : ""}><i class="ph ph-caret-left"></i></button>
          <strong aria-live="polite">${MONTHS[view.getMonth()]} ${view.getFullYear()}</strong>
          <button type="button" class="dp__nav" data-m="1" aria-label="Next month"><i class="ph ph-caret-right"></i></button>
        </div>
        <div class="dp__dow" aria-hidden="true">${DOW.map((x, i) => `<span${i > 4 ? ' class="is-wk"' : ""}>${x}</span>`).join("")}</div>
        <div class="dp__grid">${cells}</div>
        <p class="dp__key"><span><i class="dp__dot"></i> Weekdays from 1 PM</span><span><i class="dp__dot dp__dot--wk"></i> Weekends from 10 AM</span></p>`;
    }

    function show() {
      view = new Date((sel || today).getFullYear(), (sel || today).getMonth(), 1);
      draw(); pop.hidden = false; btn.setAttribute("aria-expanded", "true");
      (pop.querySelector(".dp__d.is-on") || pop.querySelector(".dp__d.is-today") || pop.querySelector(".dp__d:not([disabled])"))?.focus();
    }
    function hide(focusBtn) { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); if (focusBtn) btn.focus(); }

    btn.addEventListener("click", () => (pop.hidden ? show() : hide()));
    pop.addEventListener("click", (e) => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.d) setValue(parse(t.dataset.d), true);
      else if (t.dataset.m) { view = new Date(view.getFullYear(), view.getMonth() + +t.dataset.m, 1); draw(); pop.querySelector(`[data-m="${t.dataset.m}"]`)?.focus(); }
      else if (t.dataset.q) setValue(t.dataset.q === "sat" ? sat : add(today, +t.dataset.q), true);
    });
    pop.addEventListener("keydown", (e) => {
      const f = document.activeElement;
      if (e.key === "Escape") { e.preventDefault(); hide(true); return; }
      if (!f?.dataset?.d) return;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!step) return;
      e.preventDefault();
      const n = add(parse(f.dataset.d), step);
      if (n < today) return;
      if (n.getMonth() !== view.getMonth()) { view = new Date(n.getFullYear(), n.getMonth(), 1); draw(); }
      pop.querySelector(`[data-d="${iso(n)}"]`)?.focus();
    });
    document.addEventListener("click", (e) => { if (!pop.hidden && !wrap.contains(e.target)) hide(); });

    if (sel) setValue(sel, true);
  }

  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("input[type=date][data-dp]").forEach(enhance));
})();
