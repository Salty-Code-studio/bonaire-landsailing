// FAQ: live filter that opens matching answers; topic nav highlights the group in view.
document.addEventListener("DOMContentLoaded", () => {
  const q = document.querySelector("[data-faq-search]");
  const items = [...document.querySelectorAll(".faq details")];
  const groups = [...document.querySelectorAll(".faq__group")];
  const empty = document.querySelector("[data-faq-empty]");
  q?.addEventListener("input", () => {
    const t = q.value.trim().toLowerCase();
    let n = 0;
    items.forEach((d) => {
      const hit = !t || d.textContent.toLowerCase().includes(t);
      d.hidden = !hit;
      d.open = !!t && hit;
      n += hit;
    });
    groups.forEach((g) => (g.hidden = !g.querySelector("details:not([hidden])")));
    empty.hidden = n > 0;
  });
  const links = document.querySelectorAll(".faq__nav a");
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("is-on", a.hash === "#" + e.target.id));
  }), { rootMargin: "-30% 0px -60% 0px" });
  groups.forEach((g) => io.observe(g));
});
