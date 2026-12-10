/* s13 정예 · 마지막 한 개 — 두 사람이 같은 순간에 마지막 재고를 산다. 트랜잭션과 줄 잠금으로 한 명만 산다. */
const ATS = [0, 0.25, 0.5, 0.75];
const CAM = { desk: [[9.5, 3.6, 1.36, 0.3, 0.68]], mob: [[9.9, 2.3, 0.9, 0.5, 0.94]] };
scene({
  id: "s13",
  len: 400,
  safeTop: 64,
  ...T("s13", ATS),
  draw(g, p, bi) {
    const G = g.G;
    const alarm = seg(p, 0.42, 0.46) * (1 - seg(p, 0.5, 0.54)) * 0.6;
    const V = F.stage(g, p, ATS, CAM, { lit: ["본진"], alarm });
    const Db = F.s(g, "db");
    const LA = F.path(g, [[Db[0] - 4.4, Db[1] - 1.1], [Db[0] - 0.95, Db[1] - 0.3]], 0.7);
    const LB2 = F.path(g, [[Db[0] - 4.4, Db[1] + 1.1], [Db[0] - 0.95, Db[1] + 0.3]], 0.7);
    F.lane(V, LA, { lit: true, col: C_.write });
    F.lane(V, LB2, { lit: true, col: C_.write });
    const A = F.army(g, V, { db: { crown: 1, name: "주 데이터베이스" } });
    const go = keyOf(p);
    function keyOf(pp) {
      return pp < 0.5 ? seg(pp, 0.04, 0.2) : seg(pp, 0.52, 0.62);
    }
    const tx = p >= 0.5;
    const waitB = tx && p > 0.6 && p < 0.9; // B는 A가 끝날 때까지 기다린다
    for (const [n, P] of [["A", LA], ["B", LB2]]) {
      const L = I.len(P);
      const d = n === "B" && tx ? Math.min(go * L, L - 0.9) : go * L;
      const xy = F.one(V, P, Math.min(d, L), { shape: "dia", r: 7 });
      if (xy) H.note(g, xy[0], xy[1] - 15 * V.zs, n === "B" && waitB ? "손님 B · 기다림" : "손님 " + n, n === "B" && waitB ? C_.warn : C_.write, { px: 11.5 });
    }
    // 재고 판(홀로그램 패널)
    const pw = g.m ? G.w : 330;
    const ph = g.m ? 236 : 300;
    const px = g.m ? G.x : G.x + G.w - pw - 6;
    const py = g.m ? g.B.bottom + 8 : G.y + 96;
    fixOn(g);
    H.panel(g, px, py, pw, ph, C_.db, { fill: "rgba(6,10,22,0.86)" });
    D.text(g, "특가 상품", px + 14, py + 26, { px: 13, w: 850, color: C_.db });
    D.text(g, "재고", px + pw - 74, py + 36, { px: 12, w: 750, color: C_.ink2, align: "right" });
    // 박자별 값
    const aRead = tx ? seg(p, 0.76, 0.79) : seg(p, 0.27, 0.3);
    const bRead = tx ? seg(p, 0.9, 0.93) : seg(p, 0.29, 0.32);
    const aWrite = tx ? seg(p, 0.82, 0.86) : seg(p, 0.35, 0.38);
    const bWrite = tx ? 0 : seg(p, 0.41, 0.44);
    const stock = aWrite >= 1 || bWrite >= 1 ? "0" : "1";
    const locked = tx && p > 0.75 && p < 0.89;
    const bx = px + pw - 62;
    D.rect(g, bx, py + 12, 48, 36, { color: locked ? hexA(C_.warn, 0.16) : "rgba(255,255,255,0.07)", stroke: locked ? C_.warn : hexA(C_.db, 0.8), sw: 1.5, r: 3, glow: locked ? 10 : 0, glowColor: C_.warn });
    D.text(g, stock, bx + 24, py + 39, { px: 24, w: 800, color: stock === "0" ? C_.ink2 : C_.db, align: "center" });
    g.mark("race", px, g.m ? py : py + 30, { fixed: true });
    // 자물쇠
    const lkx = bx - 22;
    const lky = py + 30;
    if (tx) {
      const la = seg(p, 0.72, 0.76);
      const open = p >= 0.89;
      D.rect(g, lkx - 8, lky - 3, 16, 13, { color: open ? C_.ink3 : C_.warn, r: 2, alpha: la, glow: open ? 0 : 8 });
      const c = g.ctx;
      c.save();
      c.globalAlpha *= la;
      c.strokeStyle = open ? C_.ink3 : C_.warn;
      c.lineWidth = 2.4;
      c.beginPath();
      c.arc(lkx + (open ? 6 : 0), lky - 4, 5.5, Math.PI, 0);
      c.stroke();
      c.restore();
      D.text(g, open ? "풀림" : "잠금", lkx - 14, lky + 8, { px: 10.5, w: 750, color: open ? C_.ink3 : C_.warn, align: "right", alpha: la });
    }
    g.mark("lock", px, g.m ? py : lky, { fixed: true });
    D.line(g, px + 12, py + 58, px + pw - 12, py + 58, { color: hexA(C_.db, 0.4), w: 1 });
    // 두 손님의 차례
    const lanes = [["손님 A", aRead, aWrite, "1", "0"], ["손님 B", bRead, bWrite, tx ? "0" : "1", "0"]];
    const sy0 = py + (g.m ? 84 : 96);
    const sh = g.m ? 66 : 84;
    const sw = (pw - 28 - 64 - 16) / 2;
    lanes.forEach(([name, rd, wr, rv, wv], i) => {
      const y = sy0 + i * sh;
      D.text(g, name, px + 14, y + 22, { px: 12.5, w: 800, color: C_.write });
      const sx = px + 14 + 64;
      const step = (j, label, k, val, bad) => {
        const x = sx + j * (sw + 16);
        D.rect(g, x, y, sw, 34, { color: k > 0 ? (bad ? hexA(C_.bad, 0.2) : hexA(C_.db, 0.16)) : "rgba(255,255,255,0.04)", stroke: k > 0 ? (bad ? C_.bad : C_.db) : "rgba(255,255,255,0.14)", sw: 1, r: 3, glow: k > 0 && k < 1 ? 12 : 0, glowColor: C_.db });
        D.text(g, label, x + 10, y + 21.5, { px: 11.5, w: 700, color: k > 0 ? C_.ink : C_.ink3 });
        if (k > 0) D.text(g, val, x + sw - 10, y + 23, { px: 15, w: 800, color: bad ? C_.bad : C_.db, align: "right" });
      };
      const soldOut = tx && i === 1 && rd >= 1;
      step(0, "재고 읽기", rd, rv, false);
      if (soldOut) {
        const x = sx + sw + 16;
        D.rect(g, x, y, sw, 34, { color: hexA(C_.ok, 0.14), stroke: C_.ok, sw: 1, r: 3 });
        D.text(g, "품절 받음", x + sw / 2, y + 22, { px: 12.5, w: 800, color: C_.ok, align: "center" });
      } else step(1, "하나 빼기", wr, wv, !tx && i === 1 && wr >= 1);
      if (i === 1) g.mark("both", px, g.m ? py : y + 17, { fixed: true });
      // 트랜잭션 묶음
      if (tx && i === 0) {
        const ba = seg(p, 0.5, 0.56);
        D.rect(g, sx - 6, y - 8, sw * 2 + 16 + 12, 50, { stroke: C_.ok, sw: 1.6, r: 5, alpha: ba, dash: [6, 4], glow: 6, glowColor: C_.ok });
        D.text(g, "트랜잭션", sx + sw + 8, y - 13, { px: 11.5, w: 850, color: C_.ok, align: "center", alpha: ba, stroke: 3 });
        g.mark("tx", px, g.m ? py : y + 17, { fixed: true });
      }
    });
    if (!tx) g.mark("tx", px, g.m ? py : sy0 + 17, { fixed: true });
    // 결과 줄
    const ry = py + ph - 22;
    if (!tx && bWrite >= 1) D.text(g, "한 개를 두 번 팖", px + pw / 2, ry, { px: 13.5, w: 850, color: C_.bad, align: "center", glow: 8 });
    if (tx && bRead >= 1) D.text(g, "한 명만 삼", px + pw / 2, ry, { px: 13.5, w: 850, color: C_.ok, align: "center", glow: 8 });
    fixOff(g);
    H.bossBar(g, { kind: "elite", name: "마지막 한 개", glyph: "1", hp: 1 - seg(p, 0.5, 0.56) * 0.4 - seg(p, 0.9, 0.95) * 0.6, weak: "트랜잭션 · 줄 잠금", weakK: seg(p, 0.5, 0.58) });
    const dp = F.pt(g, V, "db", 1.12);
    H.stamp(g, g.m ? G.x + G.w / 2 : px + pw / 2, g.m ? G.y + G.h - 120 : py + ph + 50, "클리어", seg(p, 0.94, 0.995), C_.ok);
    H.roster(g, ["server", "db", "lb", "store", "cdn", "cache", "replica", "queue", "worker"], { base: 1 - (!tx && bWrite >= 1 ? 0.4 : 0) });
  },
});
