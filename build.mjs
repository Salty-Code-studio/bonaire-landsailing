// Assembles src/pages/*.html + src/partials into static pages in site/.
// Usage: node build.mjs   (no dependencies)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const root = new URL(".", import.meta.url).pathname;
const part = (n) => readFileSync(`${root}src/partials/${n}.html`, "utf8");
const V = Date.now().toString(36); // cache-bust for css/js

const NAV = [
  ["sessions.html", "Sessions"],
  ["island-days.html", "Island days"],
  ["plan-your-visit.html", "Plan your visit"],
  ["groups.html", "Groups"],
  ["about.html", "Our crew"],
  ["shop.html", "Shop"],
  ["faq.html", "FAQ"],
];

for (const file of readdirSync(`${root}src/pages`).filter((f) => f.endsWith(".html"))) {
  let src = readFileSync(`${root}src/pages/${file}`, "utf8");
  const m = src.match(/^<!--meta\s*([\s\S]*?)-->\s*/);
  const meta = m ? JSON.parse(m[1]) : {};
  src = src.replace(/^<!--meta[\s\S]*?-->\s*/, "");
  const nav = NAV.map(([href, label]) =>
    `<a href="${href}"${href === file ? ' aria-current="page"' : ""}>${label}</a>`
  ).join("\n        ");
  const fill = (s) =>
    s
      .replaceAll("{{title}}", meta.title ?? "Bonaire Landsailing Adventures")
      .replaceAll("{{desc}}", meta.desc ?? "")
      .replaceAll("{{body}}", meta.body ?? "")
      .replaceAll("{{scripts}}", (meta.scripts ?? []).map((s) => `<script src="js/${s}?v=${V}" defer></script>`).join("\n"))
      .replaceAll("{{v}}", V)
      .replaceAll("{{nav}}", nav);
  const html = fill(part("head")) + fill(part("header")) + src + fill(part("footer"));
  writeFileSync(`${root}site/${file}`, html);
  console.log("built", file);
}
