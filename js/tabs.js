// Accessible tabs: [data-tabs] > [role=tablist] > [role=tab][aria-controls]
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-tabs]").forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const select = (t, focus) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute("aria-selected", on);
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) t.focus();
      if (root.dataset.tabs === "hash") history.replaceState(null, "", "#" + t.id.replace(/^t-/, ""));
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) select(tabs[(i + k + tabs.length) % tabs.length], true);
      });
    });
    const pre = location.hash && tabs.find((t) => t.id === "t-" + location.hash.slice(1));
    if (pre) select(pre);
  });
});
