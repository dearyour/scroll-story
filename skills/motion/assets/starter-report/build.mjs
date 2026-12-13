// Assemble src/ into one self-contained HTML page.
//   node build.mjs                          → dist/<folder-name>.html (every chapter in page.html)
//   node build.mjs --only=ch-hero,ch-end    → only those chapters (their sections stay, others drop)
//   node build.mjs --out=dist/hero.html     → custom output path (relative to this folder)
//   node build.mjs --publish=<path.html>    → also copy the result there (any static folder of any site), without src/explain.js
//   node build.mjs --no-explain             → leave out src/explain.js (local "설명 더하기", on only when dist is opened as file://)
// Chapter order and module names come from the <!--ch-x--> markers in src/page.html:
// ch-foo-bar → src/chapters/ch-foo-bar.js defining `const ChFooBar = (() => …)()` and an optional
// src/chapters/ch-foo-bar.css that styles only `#ch-foo-bar`. Files starting with "_" are never built.
// Optional src/claims.js · src/report.js (data), src/app.js (scene runtime) + src/scenes.js (scene({...}) calls)
// and src/app.css. Loaded in that order after data.js and before the chapters; boot.js comes last.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
// 로컬 설명 더하기(src/explain.js + explain.mjs): dist를 파일로 열었을 때만 켜진다. --publish 사본에는 넣지 않는다.
const SKILL = "scroll-story:motion";
const explain = !process.argv.includes("--no-explain") && existsSync(join(dir, "src/explain.js"));
const read = (p) => readFileSync(join(dir, p), "utf8");
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const moduleName = (id) =>
  `Ch${id
    .replace(/^ch-/, "")
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("")}`;

let page = read("src/page.html");
const ORDER = [...page.matchAll(/<!--(ch-[\w-]+)-->/g)].map((m) => m[1]);
const only = arg("only")?.split(",").filter(Boolean);
const chapters = ORDER.filter((id) => (!only || only.includes(id)) && existsSync(join(dir, `src/chapters/${id}.js`)));

// Drop the sections of chapters that are not built so the engine never sees an empty scene.
for (const id of ORDER) {
  if (chapters.includes(id)) continue;
  page = page.replace(new RegExp(`<!--${id}-->[\\s\\S]*?<!--/${id}-->\\n?`), "");
}
const chapterCss = chapters
  .map((id) => (existsSync(join(dir, `src/chapters/${id}.css`)) ? `/* ── ${id}.css ── */\n${read(`src/chapters/${id}.css`)}` : ""))
  .join("\n");
const optional = (p) => (existsSync(join(dir, p)) ? read(p) : "");
const appCss = optional("src/app.css");
const css = `${read("src/base.css")}\n${appCss ? `/* ── app.css ── */\n${appCss}\n` : ""}${chapterCss}`;
const registry = chapters
  .map((id) => `  ["${id}", typeof ${moduleName(id)} !== "undefined" ? ${moduleName(id)} : null],`)
  .join("\n");
const parts = [
  ["engine", read("src/engine.js")],
  ["kit", read("src/kit.js")],
  ["data", read("src/data.js")],
  ...(optional("src/claims.js") ? [["claims", optional("src/claims.js")]] : []),
  ...(optional("src/report.js") ? [["report", optional("src/report.js")]] : []),
  ...(optional("src/app.js") ? [["app", optional("src/app.js")]] : []),
  ...(optional("src/scenes.js") ? [["scenes", optional("src/scenes.js")]] : []),
  ...chapters.map((id) => [id, read(`src/chapters/${id}.js`)]),
  ["boot", read("src/boot.js").replace("/*__CHAPTERS__*/", () => registry)],
  ...(explain
    ? [["explain", `${read("src/explain.js").replace("/*__EXPLAIN__*/ null", () => JSON.stringify({ name: basename(dir), skill: SKILL }))}\n/* ── /explain.js ── */`]]
    : []),
];
const js = `(() => {\n"use strict";\n${parts.map(([name, src]) => `/* ── ${name}.js ── */\n${src}`).join("\n")}\n})();`;
if (/<\/script/i.test(js)) throw new Error("script contains </script>");
if (/<\/style/i.test(css)) throw new Error("css contains </style>");
const html = page.replace("/*__CSS__*/", () => css).replace("/*__JS__*/", () => js);
const out = resolve(dir, arg("out") || `dist/${basename(dir)}.html`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(`${out} · ${(html.length / 1024).toFixed(1)} KB · chapters: ${chapters.join(", ") || "none"}`);
const target = arg("publish");
if (process.argv.includes("--publish")) throw new Error("--publish needs a path: --publish=<file.html>");
if (target) {
  mkdirSync(dirname(resolve(target)), { recursive: true });
  // 배포 사본에는 로컬 설명 더하기를 넣지 않는다(파일로 열 때만 켜지지만 코드째 뺀다).
  writeFileSync(resolve(target), html.replace(/\/\* ── explain\.js ── \*\/[\s\S]*?\/\* ── \/explain\.js ── \*\/\n?/, ""));
  console.log("published →", resolve(target));
}
