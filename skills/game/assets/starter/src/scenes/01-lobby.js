/* s01 오늘 밤 9시 — 로비. 빈 전장 위에 제목과 시계, 첫 요청 하나, 지는 조건 둘. */
const ATS = [0, 0.36, 0.68];
const CAM = { desk: [[6.3, 3.5, 0.9, 0.55, 0.68]], mob: [[6, 2.3, 0.62, 0.56, 0.74], [2.2, 2.3, 0.95, 0.5, 0.6], [7.8, 2.3, 0.9, 0.5, 0.6]] };
scene({
  id: "s01",
  len: 300,
  ...T("s01", ATS),
  draw(g, p, bi) {
    const V = F.stage(g, p, ATS, CAM, {});
    const G = g.G;
    const S = F.s(g, "s2");
    const Db = F.s(g, "db");
    const A = F.army(g, V, { gate: {} });

    // 제목 + 시계
    const ta = 1 - seg(p, 0.3, 0.36);
    const tx = g.m ? G.x : G.x + 4;
    const ty = g.m ? g.B.bottom + 44 : G.y + 62;
    fixOn(g);
    D.text(g, "9시 특가를 버티기", tx, ty, { px: g.m ? 36 : 56, w: 900, color: C_.ink, alpha: ta, glow: 22, glowColor: "#4fc8ff" });
    D.text(g, "SURVIVE 21:00", tx + 2, ty + (g.m ? 20 : 26), { px: g.m ? 11 : 14, w: 700, fam: "disp", color: "#4fc8ff", alpha: ta, ls: 4 });
    const cy = ty + (g.m ? 38 : 50);
    H.panel(g, tx, cy, 216, 50, C_.warn, { alpha: ta });
    D.text(g, "오늘 밤", tx + 14, cy + 22, { px: 11.5, w: 750, color: C_.ink3, alpha: ta });
    D.text(g, "특가 오픈", tx + 14, cy + 39, { px: 13, w: 850, color: C_.warn, alpha: ta });
    D.text(g, "21:00", tx + 202, cy + 36, { px: 30, w: 800, fam: "disp", color: C_.warn, alpha: ta, align: "right", glow: 12 });
    fixOff(g);
    g.mark("title", g.m ? tx : tx + 216, g.m ? ty - 34 : cy + 25, { fixed: true });

    // 요청 하나가 날아와 답을 받아 돌아간다.
    const IN = F.path(g, ["gate", S]);
    const L = I.len(IN);
    F.lane(V, IN, { lit: p > 0.36 });
    if (p >= 0.36 && p < 0.68) {
      const go = seg(p, 0.42, 0.55);
      const back = seg(p, 0.58, 0.67);
      if (back <= 0) F.one(V, IN, go * L, { shape: "dot", r: 6 });
      else if (back < 1) F.one(V, IN.slice().reverse(), back * L, { shape: "dot", r: 6, col: C_.ok });
      const [sx, sy] = V.P(S[0], S[1], 0.5);
      H.pop(g, sx, sy - 16, "답", seg(p, 0.54, 0.64), C_.ok, { px: 16 });
      if (go > 0 && go < 1) {
        const q = I.at(IN, go * L);
        const [x, y] = V.P(q[0], q[1], 0.42);
        H.note(g, x, y - 16 * V.zs, "요청", C_.read);
      }
    }
    const gp = V.P(F.s(g, "gate")[0], F.s(g, "gate")[1], 1.75);
    g.mark("req", gp[0], gp[1]);

    // 지는 조건 둘
    const la = seg(p, 0.64, 0.7);
    if (la > 0) {
      const late = seg(p, 0.7, 0.84);
      const [sx, sy] = V.P(S[0], S[1], 0.45);
      U.orb(V, [S[0], S[1], 0.45], { shape: "dot", r: 6, col: late >= 1 ? C_.bad : C_.read, alpha: la });
      const c = g.ctx;
      c.save();
      c.globalAlpha *= la;
      c.strokeStyle = late >= 1 ? C_.bad : C_.warn;
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(sx, sy, 15 * V.zs, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.04, late));
      c.stroke();
      c.restore();
      H.chip(g, sx, sy - 34 * V.zs, "답이 늦으면 패배", late >= 1 ? C_.bad : C_.ink2, { align: "center", alpha: la });
      const lost = seg(p, 0.84, 0.94);
      U.db(V, Db[0], Db[1], { alpha: la * 0.7, dead: lost >= 1, pad: false });
      const [dx, dy] = F.pt(g, V, "db", 1.5);
      H.chip(g, dx, dy, "데이터를 잃으면 패배", lost >= 1 ? C_.bad : C_.ink2, { align: "center", alpha: la });
    }
    const lp = V.P((S[0] + Db[0]) / 2, S[1], 1.5);
    g.mark("lose", lp[0], lp[1]);
    H.roster(g, [], {});
  },
});
