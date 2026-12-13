// notes/source.md → src/data.js (TXT · T). 글은 노트 한 곳에서만 고친다.
//   node text.mjs
// 장면 파일: scene({ id: "s05", len: 300, ...T("s05", [0, 0.34, 0.68]), draw(g, p, bi) { … } })
//   T(id, ats, holds?) → { name, ch, kind, beats: [{ at, pin, tag, plain, hold? }] }. ats 개수는 노트의 박자 수와 같아야 한다.
import { readFileSync, writeFileSync } from "node:fs";
const md = readFileSync(new URL("./notes/source.md", import.meta.url), "utf8");
const TXT = {};
let cur = null;
for (const line of md.split("\n")) {
  const h = line.match(/^## (s\d\d[a-z]?) · ch(\d+) · (.+?) · (.+)$/);
  if (h) {
    cur = TXT[h[1]] = { kind: h[3].trim(), name: h[4].trim(), ch: +h[2], beats: [] };
    continue;
  }
  if (line.startsWith("---") || line.startsWith("## ")) cur = null;
  const b = cur && line.match(/^- ([\w]+) \| (.+)$/);
  if (b) cur.beats.push({ pin: b[1], plain: b[2].trim() });
}
const js = `/* 자동 생성(node text.mjs) — 고치지 말고 notes/source.md를 고친다. */
const TXT = ${JSON.stringify(TXT, null, 1)};
function T(id, ats, holds = []) {
  const t = TXT[id];
  if (!t) throw new Error("source.md에 없는 장면: " + id);
  if (ats.length !== t.beats.length) throw new Error(id + ": 박자 " + t.beats.length + "개인데 at " + ats.length + "개");
  return {
    name: t.name,
    kind: t.kind,
    ch: t.ch,
    beats: t.beats.map((b, i) => ({ at: ats[i], pin: b.pin, tag: t.kind + " · " + t.name, plain: b.plain, ...(holds[i] != null ? { hold: holds[i] } : {}) })),
  };
}
`;
writeFileSync(new URL("./src/data.js", import.meta.url), js);
console.log(Object.keys(TXT).length, "장면,", Object.values(TXT).reduce((a, t) => a + t.beats.length, 0), "박자");
const long = Object.entries(TXT).flatMap(([id, t]) => t.beats.filter((b) => b.plain.length > 62).map((b) => `${id}/${b.pin} ${b.plain.length}자`));
if (long.length) console.log("62자 넘는 글:", long.join(", "));
