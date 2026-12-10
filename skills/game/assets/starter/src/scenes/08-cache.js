/* s08 웨이브 4 · 같은 질문 — 캐시가 한 번 찾은 답을 메모리에 적어 둔다. 빠르지만 꺼지면 사라지고 옛 답을 줄 때가 있다. */
const ATS = [0, 0.2, 0.4, 0.6, 0.8];
const FOCUS = [null, ["cache"], ["cache", "db"], ["cache", "db"], ["cache"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[7.7, 2.7, 1.3, 0.5, 0.54]], mob: [[7.7, 1.7, 1.1, 0.52, 0.58]] };
scene({
  id: "s08",
  len: 460,
  ...T("s08", ATS),
  draw(g, p, bi) {
    const V = F.stage(g, p, ATS, CAM, { lit: ["후열"] });
    const Ca = F.s(g, "cache");
    const Db = F.s(g, "db");
    const kC = F.rise(p, 0.2, 0.07);
    const viaCache = seg(p, 0.42, 0.48); // 질문이 캐시에서 끝나는 정도
    const off = p > 0.63 && p < 0.68; // 캐시가 꺼졌다 켜진다
    const expired = p > 0.89; // 유효 시간이 끝나 버렸다
    const refill = seg(p, 0.93, 0.98);
    const servers = ["s1", "s2", "s3"];
    for (const s of servers) F.lane(V, F.path(g, [s, "db"]), { lit: viaCache < 1 });
    if (kC > 0) for (const s of servers) F.lane(V, F.path(g, [s, "cache"]), { lit: true, col: C_.cache });
    const fill = p < 0.3 ? 0 : off ? 0 : p < 0.68 ? 0.34 + viaCache * 0.66 : 0.4 + seg(p, 0.68, 0.74) * 0.6;
    const A = F.army(g, V, {
      s1: { name: null },
      s2: {},
      s3: {},
      cache: { k: kC, lit: bi >= 1, fill, off },
      db: { crown: 1, hot: seg(p, 0.02, 0.14) * (1 - viaCache) },
    }, FOCUS[bi] ?? undefined);
    const ph = p * 24;
    // 데이터베이스로 가는 같은 질문들
    if (viaCache < 1) for (const [i, s] of servers.entries()) F.stream(V, F.path(g, [[F.s(g, s)[0] + 0.6, F.s(g, s)[1]], [Db[0] - 0.9, Db[1]]], 0.7), { ph: ph + i * 0.3, gap: 0.62, shape: "dot", r: 3.4, alpha: 1 - viaCache });
    // 캐시에서 바로 돌아오는 답
    if (viaCache > 0 && !off) for (const [i, s] of servers.entries()) {
      const P = F.path(g, [[F.s(g, s)[0] + 0.6, F.s(g, s)[1]], [Ca[0] - 0.75, Ca[1] + (i - 1) * 0.3]], 0.7);
      F.stream(V, P, { ph: ph + i * 0.3, gap: 0.9, shape: "dot", r: 3.4, alpha: viaCache });
      F.stream(V, P.slice().reverse().map((q) => [q[0], q[1] + 0.22, q[2]]), { ph: ph + i * 0.3 + 0.4, gap: 0.9, shape: "dot", r: 3.4, col: C_.ok, alpha: viaCache });
    }
    const dp = F.pt(g, V, "db", 1.12);
    const cp = F.pt(g, V, "cache", 0.56);
    // 박자 1: 같은 질문 이름표
    if (p < 0.2) for (let i = 0; i < 3; i++) {
      const s = F.s(g, servers[i]);
      const [x, y] = V.P(lerp(s[0], Db[0], 0.36 + i * 0.1), lerp(s[1], Db[1], 0.36 + i * 0.1), 0.7);
      H.chip(g, x, y - 20 * V.zs, "특가 상품 조회", C_.read, { align: "center", px: 11, alpha: seg(p, 0.02 + i * 0.03, 0.07 + i * 0.03) });
    }
    {
      const s = F.s(g, "s2");
      const q = V.P(lerp(F.s(g, "s1")[0], Db[0], 0.36), lerp(F.s(g, "s1")[1], Db[1], 0.36), 0.7);
      g.mark("same", q[0], q[1] - 20 * V.zs);
    }
    // 박자 2: 처음 한 번은 데이터베이스에서 찾아 캐시에 적어 둔다.
    if (p >= 0.2 && p < 0.4) {
      F.beam(V, [Db[0], Db[1], 0.9], [Ca[0], Ca[1], 0.7], seg(p, 0.3, 0.36) * 1.5, { col: C_.cache });
      H.pop(g, cp[0], cp[1] - 16, "적어 둠", seg(p, 0.34, 0.42), C_.cache, { px: 14 });
      if (A.cache) H.card(g, g.m ? g.G.x : cp[0] - 120, g.m ? cp[1] - 230 : cp[1] - 196, { k: seg(p, 0.24, 0.3), line: "후열", name: "캐시", col: C_.cache, rows: [["하는 일", "찾은 답을 메모리에 적어 둬요"], ["죽으면", "적어 둔 답이 사라져요", true]] });
    }
    g.mark("cache", cp[0], cp[1]);
    // 박자 3: 빠르기
    const fa = seg(p, 0.38, 0.42) * (1 - seg(p, 0.58, 0.61));
    H.chip(g, cp[0], cp[1] - 34 * V.zs, "캐시 1ms", C_.cache, { align: "center", alpha: fa, fam: null, px: 14, glow: 8 });
    H.chip(g, dp[0], dp[1] - 34 * V.zs, "데이터베이스 5ms", C_.db, { align: "center", alpha: fa, px: 12 });
    H.eg(g, cp[0] + 44, cp[1] - 30 * V.zs, { alpha: fa });
    const fp = [cp[0], cp[1] - 34 * V.zs];
    g.mark("fast", fp[0], fp[1] + 14);
    // 박자 4: 꺼지면 사라지고, 값이 바뀌어도 옛 답을 준다.
    if (p >= 0.6) {
      if (off) H.chip(g, cp[0], cp[1] - 62 * V.zs, "꺼지면 다 사라짐", C_.bad, { align: "center" });
      const changed = seg(p, 0.7, 0.73);
      const pa = seg(p, 0.68, 0.71);
      H.chip(g, dp[0], dp[1] - 34 * V.zs, changed >= 1 ? "가격 9,900원" : "가격 12,900원", C_.db, { align: "center", alpha: pa, glow: changed > 0 && changed < 1 ? 14 : 0 });
      const fresh = refill >= 1;
      if (!expired || refill > 0) {
        const stale = changed >= 1 && !fresh;
        H.chip(g, cp[0], cp[1] - 34 * V.zs, fresh ? "가격 9,900원" : "가격 12,900원", stale ? C_.bad : C_.cache, { align: "center", alpha: fresh ? 1 : pa });
        if (stale && p < 0.8) H.note(g, cp[0], cp[1] - 54 * V.zs, "옛 답", C_.bad, { alpha: seg(p, 0.74, 0.77) });
      }
    }
    g.mark("stale", cp[0], cp[1] - 34 * V.zs + 14, { up: 60 });
    // 박자 5: 유효 시간
    if (p >= 0.78) {
      const left = 1 - seg(p, 0.81, 0.89);
      const tx = cp[0] + (g.m ? 58 : 78);
      const ty = cp[1] - 34 * V.zs;
      const c = g.ctx;
      const ta = seg(p, 0.78, 0.8) * (refill > 0 ? 1 : 1);
      D.dot(g, tx, ty, 13, { color: "rgba(6,10,22,0.92)", ring: "rgba(255,255,255,0.18)", ringW: 2.5, alpha: ta });
      const rem = refill > 0 ? refill : left;
      c.save();
      c.globalAlpha *= ta;
      c.strokeStyle = rem < 0.3 && refill <= 0 ? C_.bad : C_.warn;
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(tx, ty, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, rem));
      c.stroke();
      c.restore();
      D.text(g, "유효 시간", tx, ty + 28, { px: 10.5, w: 750, color: C_.warn, align: "center", alpha: ta, stroke: 3 });
      g.mark("ttl", tx, ty);
      if (expired) {
        H.pop(g, cp[0], cp[1] - 50 * V.zs, "버림", seg(p, 0.89, 0.95), C_.bad, { px: 14 });
        F.beam(V, [Ca[0], Ca[1], 0.7], [Db[0], Db[1], 0.9], seg(p, 0.9, 0.93) * 1.4, { col: C_.read });
        F.beam(V, [Db[0], Db[1], 0.9], [Ca[0], Ca[1], 0.7], seg(p, 0.93, 0.96) * 1.4, { col: C_.cache });
      }
    } else {
      g.mark("ttl", cp[0] + (g.m ? 58 : 78), cp[1] - 34 * V.zs);
    }
    H.stamp(g, g.G.x + g.G.w * (g.m ? 0.5 : 0.24), g.G.y + (g.m ? 150 : 120), "웨이브 4 클리어", seg(p, 0.965, 0.995), C_.ok, { px: g.m ? 18 : 22 });
    H.roster(g, p < 0.2 ? ["server", "db", "lb", "store", "cdn"] : ["server", "db", "lb", "store", "cdn", "cache"], { now: p >= 0.2 ? "cache" : null, base: 1 - seg(p, 0.02, 0.14) * 0.3 + viaCache * 0.3 });
  },
});
