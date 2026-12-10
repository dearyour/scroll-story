/* s07 웨이브 3 · 파일 떼 — 요청의 대부분인 파일을 CDN이 맨 앞에서 대신 준다. */
const ATS = [0, 0.34, 0.67];
const FOCUS = [["gate"], ["cdn"], ["cdn"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[1.9, 2.9, 1.34, 0.5, 0.55]], mob: [[1.7, 1.9, 1.14, 0.54, 0.56]] };
scene({
  id: "s07",
  len: 300,
  ...T("s07", ATS),
  draw(g, p, bi) {
    const V = F.stage(g, p, ATS, CAM, { lit: ["전열"] });
    const Gt = F.s(g, "gate");
    const Lb = F.s(g, "lb");
    const Cd = F.s(g, "cdn");
    const IN = F.path(g, ["gate", [Lb[0] - 0.6, Lb[1]]]);
    const GC = F.path(g, ["gate", [Gt[0] + 0.9, Gt[1]], [Cd[0] - 0.2, Cd[1] + 0.75]]);
    const dv = seg(p, 0.69, 0.8); // 파일이 CDN 쪽으로 빠지는 정도
    F.lane(V, IN, { lit: true });
    if (p > 0.6) F.lane(V, GC, { lit: true, col: C_.cdn, alpha: seg(p, 0.6, 0.67) });
    const A = F.army(g, V, { gate: {}, cdn: { k: F.rise(p, 0.34, 0.1), lit: bi >= 1 }, lb: {}, s1: { name: null, load: 0.6 - dv * 0.4 }, s2: { load: 0.6 - dv * 0.4 }, s3: { load: 0.6 - dv * 0.4 } }, FOCUS[bi] ?? undefined);
    const ph = p * 19;
    // 요청 셋 중 둘이 파일(네모), 하나가 읽기(동그라미)
    F.stream(V, IN, { ph, gap: 0.56, shape: "dot", keep: (i) => i % 3 === 0 });
    if (dv < 1) F.stream(V, IN, { ph, gap: 0.56, shape: "sq", keep: (i) => i % 3 !== 0, alpha: 1 - dv });
    if (dv > 0) {
      F.stream(V, GC, { ph, gap: 0.56, shape: "sq", keep: (i) => i % 3 !== 0, alpha: dv });
      F.stream(V, GC.slice().reverse().map((q) => [q[0] + 0.3, q[1] - 0.3, q[2]]), { ph: ph + 0.2, gap: 1.12, shape: "sq", col: C_.ok, r: 3.6, alpha: dv });
    }
    // 파일 이름표
    const names = ["이미지", "글꼴", "스크립트"];
    names.forEach((s, i) => {
      const q = I.at(IN, 1.0 + i * 0.95);
      const [x, y] = V.P(q[0], q[1], 0.42);
      const a = seg(p, 0.02 + i * 0.03, 0.08 + i * 0.03) * (1 - seg(p, 0.6, 0.67));
      H.chip(g, x, y - (26 + (i % 2) * 20) * V.zs, s, C_.file, { align: "center", alpha: a, px: 11.5 });
    });
    const fq = I.at(IN, 1.9);
    const fp = V.P(fq[0], fq[1], 0.42);
    g.mark("files", fp[0], fp[1] - 40 * V.zs);
    const cp = F.pt(g, V, "cdn", 1.36);
    g.mark("cdn", cp[0], cp[1]);
    if (A.cdn && p >= 0.34 && p < 0.67) {
      const [x, y] = A.cdn.mid;
      H.card(g, g.m ? g.G.x + g.G.w - 206 : x + 70, g.m ? y - 196 : y - 150, { k: seg(p, 0.4, 0.47), line: "전열", name: "CDN", col: C_.cdn, rows: [["하는 일", "파일 복사본을 가까이서 줘요"], ["죽으면", "파일 요청이 서버로 와요"]] });
    }
    if (dv > 0.5) {
      const [x, y] = A.cdn ? A.cdn.top : cp;
      H.pop(g, x, y - 26 * V.zs, "여기서 끝", seg(p, 0.8, 0.94), C_.ok, { px: 14 });
    }
    const sq = I.at(IN, I.len(IN) - 0.7);
    const sp = V.P(sq[0], sq[1], 0.42);
    g.mark("saved", cp[0], cp[1] - 26 * V.zs);
    if (p >= 0.67) H.chip(g, sp[0], sp[1] - 30 * V.zs, "서버로 가는 요청", C_.read, { align: "center", alpha: seg(p, 0.8, 0.86) });
    H.stamp(g, g.G.x + g.G.w * (g.m ? 0.5 : 0.74), g.G.y + (g.m ? 150 : 96), "웨이브 3 클리어", seg(p, 0.92, 0.99), C_.ok, { px: g.m ? 18 : 22 });
    H.roster(g, p < 0.34 ? ["server", "db", "lb", "store"] : ["server", "db", "lb", "store", "cdn"], { now: p >= 0.34 ? "cdn" : null });
  },
});
