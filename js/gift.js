// Gift page: the preview card follows the chosen gift; WhatsApp message carries the choice.
document.addEventListener("DOMContentLoaded", () => {
  const amt = document.querySelector("[data-gift-amt]"), what = document.querySelector("[data-gift-what]"), wa = document.querySelector("[data-gift-wa]");
  const set = (r) => {
    amt.textContent = r.value === "any" ? "Your amount" : "US$" + r.value;
    what.textContent = r.dataset.what;
    const msg = `Hi! I'd like to buy a gift certificate: ${r.value === "any" ? "my own amount" : "US$" + r.value} (${r.dataset.what}).`;
    wa.href = "https://wa.me/5997861572?text=" + encodeURIComponent(msg);
  };
  document.querySelectorAll('input[name="gift"]').forEach((r) => { r.addEventListener("change", () => set(r)); if (r.checked) set(r); });
});
