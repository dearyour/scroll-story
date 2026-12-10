/* s03 웨이브 1 · 요청 한 줄 — 요청이 하나씩 들어와 서버 → 데이터베이스 → 답으로 돌아간다. */
const ATS = [0, 0.5];
const CAM = { desk: [[4.9, 3.5, 1.1, 0.5, 0.6]], mob: [[4.9, 2.3, 0.96, 0.52, 0.54]] };
scene({
  id: "s03",
  len: 240,
  ...T("s03", ATS),
  draw(g, p, bi) {
    const V = F.stage(g, p, ATS, CAM, { lit: ["중열"] });
    const S = F.s(g, "s2");
    const Db = F.s(g, "db");
    const IN = F.path(g, ["gate", [S[0] - 0.6, S[1]]]);
    const OUT = IN.slice().reverse().map((q) => [q[0], q[1] + 0.42, q[2]]);
    const ASK = F.path(g, [[S[0] + 0.55, S[1]], [Db[0] - 0.8, Db[1]]], 0.7);
    const ANS = ASK.slice().reverse().map((q) => [q[0], q[1] + 0.34, q[2]]);
    F.lane(V, IN, { lit: true });
    F.lane(V, ASK, { lit: true });
    const A = F.army(g, V, { gate: {}, s2: { load: 0.1 }, db: { crown: 1 } });
    const ph = p * 17;
    F.stream(V, IN, { ph, gap: 3.6, shape: "dot" });
    F.stream(V, ASK, { ph: ph + 1.2, gap: 3.6, shape: "dot", r: 3.2, col: C_.db });
    F.stream(V, ANS, { ph: ph + 2.6, gap: 3.6, shape: "dot", r: 3.2, col: C_.db });
    F.stream(V, OUT, { ph: ph + 0.6, gap: 3.6, shape: "dot", col: C_.ok });
    const gp = F.pt(g, V, "gate", 1.36);
    g.mark("in", gp[0], gp[1]);

    // 요청 하나가 걸리는 시간
    const [sx, sy] = F.pt(g, V, "s2", 1.2);
    const w = 176;
    const x0 = sx - w / 2;
    const y0 = sy - (g.m ? 96 : 104);
    const ga = seg(p, 0.44, 0.5);
    H.panel(g, x0, y0, w, 62, C_.server, { alpha: ga });
    D.text(g, "요청 하나", x0 + 12, y0 + 21, { px: 11, w: 750, color: C_.ink3, alpha: ga });
    D.text(g, "50ms", x0 + w - 12, y0 + 28, { px: 22, w: 800, fam: "disp", color: C_.ink, align: "right", alpha: ga, glow: 8, glowColor: C_.server });
    H.eg(g, x0 + 68, y0 + 21, { alpha: ga });
    const fk = seg(p, 0.56, 0.86);
    ["받기", "묻기", "답하기"].forEach((s, i) => {
      const bw = (w - 24 - 8) / 3;
      const bx = x0 + 12 + i * (bw + 4);
      D.rect(g, bx, y0 + 38, bw, 5, { color: "rgba(255,255,255,0.1)", alpha: ga, r: 1 });
      D.rect(g, bx, y0 + 38, bw * clamp(fk * 3 - i), 5, { color: i === 1 ? C_.db : C_.server, alpha: ga, r: 1, glow: 5 });
      D.text(g, s, bx + bw / 2, y0 + 56, { px: 10, w: 700, color: C_.ink3, align: "center", alpha: ga });
    });
    g.mark("ms", sx, g.m ? y0 : y0 + 62, { up: 24 });
    H.stamp(g, g.m ? g.G.x + g.G.w / 2 : g.G.x + g.G.w * 0.72, g.G.y + (g.m ? 150 : 110), "웨이브 1 클리어", seg(p, 0.9, 0.98), C_.ok, { px: g.m ? 18 : 22 });
    H.roster(g, ["server", "db"], {});
  },
});
