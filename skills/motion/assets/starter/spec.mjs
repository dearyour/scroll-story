// 장면 파일의 박자 at 배열에서 check.mjs 촬영 지점 목록을 만든다 → check-spec.txt
//   node spec.mjs            → 박자마다 읽기 구간(at + 0.02)과 보기 구간 끝(다음 at − 0.02) 두 곳
//   node spec.mjs --end      → 박자 끝 한 곳만(동작 줄이기 검사용)
// 장면 파일은 ...T("sNN", [0, 0.33, 0.66]) 또는 ...T("sNN", ATS) 꼴을 모두 읽는다(ATS는 같은 파일의 const).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = new URL("./src/scenes/", import.meta.url).pathname;
const endOnly = process.argv.includes("--end");
const out = [];
for (const f of readdirSync(dir).filter((f) => /^\d\d[a-z]?-.*\.js$/.test(f)).sort()) {
  const s = readFileSync(join(dir, f), "utf8");
  const m = s.match(/T\(\s*"(s\d\d[a-z]?)"\s*,\s*([A-Za-z0-9_]+|\[[^\]]*\])/);
  if (!m) {
    console.error("T(...) 호출을 못 찾음:", f);
    continue;
  }
  let ats;
  if (m[2].startsWith("[")) ats = JSON.parse(m[2]);
  else {
    const mm = s.match(new RegExp(`const ${m[2]}\\s*=\\s*(\\[[^\\]]*\\])`));
    if (!mm) {
      console.error(`${f}: ${m[2]} 배열을 못 찾음`);
      continue;
    }
    ats = JSON.parse(mm[1]);
  }
  const ps = [];
  ats.forEach((a, i) => {
    const n = ats[i + 1] ?? 1;
    if (!endOnly) ps.push(+(a + 0.02).toFixed(3));
    ps.push(+(n - 0.02).toFixed(3));
  });
  out.push(`${m[1]}:${ps.join(",")}`);
}
const spec = out.join(";");
writeFileSync(new URL("./check-spec.txt", import.meta.url), spec);
console.log(`${out.length} 장면 · ${spec.split(",").length} 지점 → check-spec.txt`);
