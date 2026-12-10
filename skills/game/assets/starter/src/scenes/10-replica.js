/* s10 웨이브 5 · 읽기 폭주 — 복제본이 읽기를 나눠 받는다. 복제본은 조금 늦게 따라온다. */
const ATS = [0, 0.34, 0.67];
const FOCUS = [["db"], ["r1", "r2", "db"], ["db", "r1"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[9.0, 3.5, 1.3, 0.5, 0.56]], mob: [[9.2, 2.3, 1.08, 0.52, 0.58]] };
scene({
  id: "s10",
  len: 300,
  ...T("s10", ATS),
  draw(g, p, bi) {
    const V = F.stage(g, p, ATS, CAM, { lit: ["본진"] });
    const Db = F.s(g, "db");
    const R1 = F.s(g, "r1");
    const R2 = F.s(g, "r2");
    const kR = F.rise(p, 0.34, 0.09);
    const split = seg(p, 0.46, 0.54);
    const servers = ["s1", "s2", "s3"];
    const targets = [R1, Db, R2];
    for (const s of servers) F.lane(V, F.path(g, [s, "db"]), { lit: true });
    if (kR > 0) {
      F.lane(V, F.path(g, ["s1", "r1"]), { lit: true, col: C_.replica });
      F.lane(V, F.path(g, ["s3", "r2"]), { lit: true, col: C_.replica });
    }
    const A = F.army(g, V, {
      s1: { name: null },
      s2: {},
      s3: {},
      db: { crown: 1, hot: seg(p, 0.03, 0.2) * (1 - split), name: p >= 0.34 ? "주 데이터베이스" : "데이터베이스" },
      r1: { k: kR, lit: bi === 1 },
      r2: { k: kR, lit: bi === 1 },
    }, FOCUS[bi] ?? undefined);
    const ph = p * 22;
    // 읽기(동그라미) 넷에 쓰기(마름모) 하나
    for (const [i, s] of servers.entries()) {
      const from = [F.s(g, s)[0] + 0.6, F.s(g, s)[1]];
      const toDb = F.path(g, [from, [Db[0] - 0.9, Db[1]]], 0.7);
      F.stream(V, toDb, { ph: ph + i * 0.3, gap: 0.6, shape: "dia", keep: (n) => n % 5 === 0 });
      if (split < 1) F.stream(V, toDb, { ph: ph + i * 0.3, gap: 0.6, shape: "dot", keep: (n) => n % 5 !== 0, alpha: 1 - split, r: 3.8 });
      if (split > 0) {
        const t = i === 1 ? (Math.floor(ph) % 2 ? R1 : R2) : targets[i];
        const toR = F.path(g, [from, [(i === 1 ? targets[0] : t)[0] - 0.7, (i === 1 ? targets[0] : t)[1]]], 0.7);
        const toR2 = F.path(g, [from, [R2[0] - 0.7, R2[1]]], 0.7);
        F.stream(V, i === 2 ? toR2 : toR, { ph: ph + i * 0.3, gap: 0.6, shape: "dot", keep: (n) => n % 5 !== 0, alpha: split, r: 3.8 });
      }
    }
    // 복제 선
    if (kR >= 1) for (const R of [R1, R2]) F.beam(V, [Db[0], Db[1], 0.6], [R[0], R[1], 0.5], seg(p, 0.42, 0.47) * 1.2, { col: C_.db, dash: [5, 5], hold: true, w: 1.3, alpha: 0.8 });
    // 범례
    const mid = V.P(lerp(F.s(g, "s2")[0], Db[0], 0.42), Db[1], 0.7);
    g.mark("read", mid[0], mid[1], { up: 104 });
    const la = 1 - seg(p, 0.3, 0.34);
    const lx = mid[0] - 60;
    const ly = mid[1] - (g.m ? 70 : 84);
    H.panel(g, lx, ly, 120, 46, C_.read, { alpha: la });
    D.dot(g, lx + 18, ly + 16, 4.5, { color: C_.read, alpha: la });
    D.text(g, "읽기", lx + 30, ly + 20, { px: 11.5, w: 750, color: C_.read, alpha: la });
    D.shape(g, [[lx + 18, ly + 26], [lx + 23, ly + 33], [lx + 18, ly + 40], [lx + 13, ly + 33]], { color: C_.write, alpha: la });
    D.text(g, "쓰기", lx + 30, ly + 37, { px: 11.5, w: 750, color: C_.write, alpha: la });
    D.text(g, "훨씬 많음", lx + 108, ly + 20, { px: 10.5, w: 700, color: C_.ink3, align: "right", alpha: la });
    const rp = F.pt(g, V, "r1", 0.8);
    g.mark("replica", rp[0], rp[1]);
    if (A.r1 && p >= 0.34 && p < 0.67) H.card(g, g.m ? g.G.x : rp[0] - 300, g.m ? rp[1] - 190 : rp[1] - 150, { k: seg(p, 0.4, 0.46), line: "본진", name: "복제본", col: C_.replica, rows: [["하는 일", "읽기를 나눠 받아요"], ["죽으면", "다시 복사하면 돼요"]] });
    // 박자 3: 방금 쓴 후기가 복제본에는 조금 늦게 온다.
    const dp = F.pt(g, V, "db", 1.12);
    const lag = seg(p, 0.76, 0.93);
    const lp = V.P(lerp(Db[0], R1[0], 0.5), lerp(Db[1], R1[1], 0.5), 1.0);
    {
      const q = F.pt(g, V, "r1", 0.8);
      g.mark("lag", q[0], q[1] - 30 * V.zs);
    }
    if (p >= 0.67) {
      const wr = seg(p, 0.69, 0.75);
      if (wr < 1) F.one(V, F.path(g, ["s2", [Db[0] - 0.9, Db[1]]], 0.7), wr * 4.2, { shape: "dia", r: 6.5 });
      if (wr >= 1) H.chip(g, dp[0], dp[1] - 34 * V.zs, "후기 있음", C_.ok, { align: "center" });
      F.hop(V, [Db[0], Db[1], 0.9], [R1[0], R1[1], 0.8], lag, { shape: "dia", r: 5.5, arc: 0.7 });
      const r1p = F.pt(g, V, "r1", 0.8);
      H.chip(g, r1p[0], r1p[1] - 30 * V.zs, lag >= 1 ? "후기 있음" : "후기 아직 없음", lag >= 1 ? C_.ok : C_.warn, { align: "center", alpha: seg(p, 0.7, 0.74) });
    }
    H.stamp(g, g.G.x + g.G.w * (g.m ? 0.5 : 0.2), g.G.y + (g.m ? 150 : 110), "웨이브 5 클리어", seg(p, 0.95, 0.995), C_.ok, { px: g.m ? 18 : 22 });
    H.roster(g, p < 0.34 ? ["server", "db", "lb", "store", "cdn", "cache"] : ["server", "db", "lb", "store", "cdn", "cache", "replica"], { now: p >= 0.34 ? "replica" : null, base: 1 - seg(p, 0.03, 0.2) * 0.3 + split * 0.3 });
  },
});
