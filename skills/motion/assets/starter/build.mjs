// Assemble src/ into one self-contained HTML page.
//   node build.mjs                          → dist/<folder-name>.html (every scene, every chapter in page.html)
//   node build.mjs --scenes=02,03 --out=dist/a.html → only src/scenes/02-*.js · 03-*.js (a partial preview; delete it when done)
//   node build.mjs --only=ch-hero,ch-end    → only those chapters (their sections stay, others drop)
//   node build.mjs --out=dist/hero.html     → custom output path (relative to this folder)
//   node build.mjs --publish=<path.html>    → also copy the result there (any static folder of any site), without src/explain.js
//   node build.mjs --no-explain             → leave out src/explain.js (local "설명 더하기", on only when dist is opened as file://)
// Scenes: src/scenes/NN-name.js, one scene({...}) per file, built in file-name order. Each file is wrapped in { }
// so top-level names never collide. Files starting with "_" are never built. A single src/scenes.js also works.
// Chapter order and module names come from the <!--ch-x--> markers in src/page.html:
// ch-foo-bar → src/chapters/ch-foo-bar.js defining `const ChFooBar = (() => …)()` and an optional
// src/chapters/ch-foo-bar.css that styles only `#ch-foo-bar`.
// Load order: engine · kit · data (from notes/source.md via text.mjs) · optional claims · report · app (scene runtime
// and world helpers) · scenes.js · src/scenes/* · chapters · boot. CSS: base.css + optional app.css + chapter CSS.
// The joined script is syntax-checked before writing, so one broken scene file fails the build instead of the page.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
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
  // src/scenes/NN-이름.js: 파일마다 블록 { }으로 감싸 최상위 이름이 서로 부딪히지 않게 한다.
  ...(existsSync(join(dir, "src/scenes"))
    ? readdirSync(join(dir, "src/scenes"))
        .filter((f) => f.endsWith(".js") && !f.startsWith("_"))
        // --scenes=02,03 → 그 번호로 시작하는 장면 파일만(에이전트가 자기 장면만 빌드해 볼 때)
        .filter((f) => !arg("scenes") || arg("scenes").split(",").some((n) => f.startsWith(`${n}-`)))
        .sort()
        .map((f) => [`scenes/${f}`, `{\n${read(`src/scenes/${f}`)}\n}`])
    : []),
  ...chapters.map((id) => [id, read(`src/chapters/${id}.js`)]),
  ["boot", read("src/boot.js").replace("/*__CHAPTERS__*/", () => registry)],
  ...(explain
    ? [["explain", `${read("src/explain.js").replace("/*__EXPLAIN__*/ null", () => JSON.stringify({ name: basename(dir), skill: SKILL }))}\n/* ── /explain.js ── */`]]
    : []),
];
const js = `(() => {\n"use strict";\n${parts.map(([name, src]) => `/* ── ${name}.js ── */\n${src}`).join("\n")}\n})();`;
if (/<\/script/i.test(js)) throw new Error("script contains </script>");
// 합친 스크립트 문법 검사(장면 파일 하나의 오류가 페이지 전체를 멈추지 않게 미리 잡는다)
try {
  new Function(js);
} catch (e) {
  throw new Error(`합친 스크립트 문법 오류: ${e.message}`);
}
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
