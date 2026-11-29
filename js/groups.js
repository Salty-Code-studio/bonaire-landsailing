// Group enquiry: validate, then hand off to WhatsApp or email with a prefilled message.
document.addEventListener("DOMContentLoaded", () => {
  const f = document.querySelector("[data-enquiry]");
  if (!f) return;
  const d = f.querySelector("#g-date");
  d.min = new Date().toISOString().slice(0, 10);
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    f.querySelectorAll("[required]").forEach((el) => {
      const bad = !el.value.trim();
      el.closest(".field").classList.toggle("is-error", bad);
      el.setAttribute("aria-invalid", bad);
      if (bad && ok) { el.focus(); ok = false; }
    });
    if (!ok) return;
    const v = (n) => f.elements[n].value.trim();
    const msg = `Hi! Group enquiry for the private track.\nName: ${v("name")}\nDate: ${v("date")}\nGroup size: ${v("size")}\nOccasion: ${v("type")}\nAges: ${v("ages") || "-"}\n${v("msg")}`;
    const via = e.submitter?.value || "wa";
    location.href = via === "mail"
      ? `mailto:bonaire@landsailingadventures.com?subject=${encodeURIComponent("Group enquiry: " + v("type"))}&body=${encodeURIComponent(msg)}`
      : `https://wa.me/5997861572?text=${encodeURIComponent(msg)}`;
  });
  f.addEventListener("input", (e) => e.target.value.trim() && e.target.closest(".field")?.classList.remove("is-error"));
});
