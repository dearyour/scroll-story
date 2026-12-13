// 장면 파일의 T("sNN", [at, …])에서 박자마다 읽기(at+0.03) · 보기 끝(다음 at−0.02) 촬영 지점을 만든다.
//   node spec.mjs [--only=02,03] [--mode=both|read|end|mid] → check.mjs의 넷째 인자
import { readdirSync, readFileSync } from "node:fs";
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const only = arg("only")?.split(",");
const mode = arg("mode") || "both";
const out = [];
for (const f of readdirSync(new URL("./src/scenes", import.meta.url)).filter((f) => /^\d\d[a-z]?-.*\.js$/.test(f)).sort()) {
  if (only && !only.some((n) => f.startsWith(n))) continue;
  const src = readFileSync(new URL(`./src/scenes/${f}`, import.meta.url), "utf8");
  const id = src.match(/T\("(s\d\d[a-z]?)"/)?.[1];
  const at = src.match(/const ATS = \[([^\]]+)\]/)?.[1];
  if (!id || !at) continue;
  const m = [0, id];
  const ats = at.split(",").map((x) => +x.trim());
  const pts = [];
  ats.forEach((a, i) => {
    const b = ats[i + 1] ?? 1;
    if (mode === "both" || mode === "read") pts.push(+(a + 0.03).toFixed(3));
    if (mode === "mid") pts.push(+(a + (b - a) * 0.66).toFixed(3));
    if (mode === "both" || mode === "end") pts.push(+(b - 0.02).toFixed(3));
  });
  out.push(`${m[1]}:${pts.join(",")}`);
}
console.log(out.join(";"));
