// Live wind at the track (Open-Meteo, free, no key). Used on Plan your visit
// ([data-wind] widget) and on the booking page (forecast for the chosen day).
(() => {
  const LAT = 12.2372, LON = -68.2833;
  const URL = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
    "&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m" +
    "&hourly=wind_speed_10m,wind_direction_10m&wind_speed_unit=kn&timezone=America%2FKralendijk&forecast_days=7";
  const OPEN = [10, 11, 12, 13, 14, 15, 16]; // session start hours shown in the strip
  const DIRS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const compass = (deg) => DIRS[Math.round(deg / 22.5) % 16];
  const verdict = (kn) => (kn < 8 ? { k: "low", t: "Too light" } : kn <= 22 ? { k: "ok", t: "Good sailing" } : { k: "hi", t: "Strong wind" });
  let promise = null;
  const load = () => (promise ||= fetch(URL).then((r) => (r.ok ? r.json() : Promise.reject(r.status))));

  // average wind in opening hours for a given yyyy-mm-dd
  function day(data, iso) {
    const h = data.hourly, pick = [];
    h.time.forEach((t, i) => { if (t.startsWith(iso) && +t.slice(11, 13) >= 10 && +t.slice(11, 13) <= 17) pick.push(i); });
    if (!pick.length) return null;
    const sp = pick.map((i) => h.wind_speed_10m[i]);
    const dir = h.wind_direction_10m[pick[Math.floor(pick.length / 2)]];
    return { min: Math.round(Math.min(...sp)), max: Math.round(Math.max(...sp)), avg: sp.reduce((a, b) => a + b, 0) / sp.length, dir: compass(dir) };
  }
  window.TrackWind = { load, day, verdict, compass };

  document.addEventListener("DOMContentLoaded", () => {
    const box = document.querySelector("[data-wind]");
    if (!box) return;
    load().then((d) => {
      const c = d.current, v = verdict(c.wind_speed_10m);
      box.querySelector("[data-wind-now]").innerHTML =
        `<span class="wind-now__kn">${Math.round(c.wind_speed_10m)}<small>knots</small></span>` +
        `<span class="wind-now__dir"><i class="ph ph-arrow-up" style="transform:rotate(${(c.wind_direction_10m + 180) % 360}deg)"></i> from the ${compass(c.wind_direction_10m)}</span>` +
        `<span class="wind-now__gust">Gusts ${Math.round(c.wind_gusts_10m)} kn</span>` +
        `<span class="pill wind-pill wind-pill--${v.k}">${v.t}</span>`;
      const fmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
      const days = [...new Set(d.hourly.time.map((t) => t.slice(0, 10)))].slice(0, 3);
      box.querySelector("[data-wind-days]").innerHTML = days.map((iso, n) => {
        const cells = OPEN.map((hr) => {
          const i = d.hourly.time.indexOf(`${iso}T${String(hr).padStart(2, "0")}:00`);
          const kn = d.hourly.wind_speed_10m[i], vv = verdict(kn);
          return `<span class="wind-cell wind-cell--${vv.k}" title="${hr}:00, ${Math.round(kn)} kn, ${vv.t}"><b>${Math.round(kn)}</b><i>${hr}</i></span>`;
        }).join("");
        const label = n === 0 ? "Today" : n === 1 ? "Tomorrow" : fmt.format(new Date(iso + "T12:00Z"));
        return `<div class="wind-day"><span class="wind-day__l">${label}</span><div class="wind-day__cells">${cells}</div></div>`;
      }).join("");
      box.classList.add("is-live");
    }).catch(() => {
      box.querySelector("[data-wind-now]").innerHTML = `<span class="muted">Live wind is unavailable right now. Check the forecast on Windfinder.</span>`;
    });
  });
})();
