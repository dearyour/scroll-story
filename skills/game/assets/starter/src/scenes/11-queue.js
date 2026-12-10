/* s11 중간 보스 · 9시 정각 — 주문이 한꺼번에 몰린다. 메시지 큐에 줄 세우고 워커가 데이터베이스가 버티는 속도로 처리한다. */
const ATS = [0, 0.25, 0.5, 0.75];
const FOCUS = [["db"], ["queue"], ["w1", "queue"], ["queue", "w2"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[8.0, 4.4, 1.24, 0.5, 0.56]], mob: [[8.1, 2.9, 1.06, 0.54, 0.62]] };
scene({
  id: "s11",
  len: 400,
  safeTop: 64,
  ...T("s11", ATS),
  draw(g, p, bi) {
    const queued = seg(p, 0.3, 0.38); // 주문이 큐로 들어가는 정도
    const alarm = (0.4 + 0.3 * seg(p, 0.03, 0.12)) * (1 - queued);
    const V = F.stage(g, p, ATS, CAM, { lit: ["후열"], alarm });
    const Db = F.s(g, "db");
    const Q = F.s(g, "queue");
    const W1 = F.s(g, "w1");
    const W2 = F.s(g, "w2");
    const kQ = F.rise(p, 0.25, 0.07);
    const kW1 = F.rise(p, 0.5, 0.07);
    const kW2 = p < 0.76 ? 0 : seg(p, 0.76, 0.84);
    const qLen = 1.6 * US;
    const tail = [Q[0] - qLen / 2, Q[1]];
    const head = [Q[0] + qLen / 2, Q[1]];
    const fill = p < 0.3 ? 0 : p < 0.56 ? lerp(0, 8, seg(p, 0.3, 0.48)) : p < 0.84 ? 8 - 1.2 * seg(p, 0.56, 0.74) + 1.2 * seg(p, 0.6, 0.76) : lerp(8, 3, seg(p, 0.84, 0.97));
    const servers = ["s2", "s3"];
    for (const s of servers) F.lane(V, F.path(g, [s, queued > 0 ? tail : "db"]), { lit: true, col: C_.write });
    const A = F.army(g, V, {
      s1: { name: null },
      s2: {},
      s3: {},
      queue: { k: kQ, fill, lit: bi === 1 },
      w1: { k: kW1, busy: p > 0.56, lit: bi === 2 },
      w2: { k: kW2, busy: p > 0.86, name: null },
      db: { crown: 1, hot: seg(p, 0.02, 0.1) * (1 - queued), name: "주 데이터베이스" },
    }, FOCUS[bi] ?? undefined);
    const ph = p * 26;
    const dp = F.pt(g, V, "db", 1.12);
    // 주문 떼: 처음엔 데이터베이스로 곧장, 큐가 서면 큐 뒤로.
    for (const [i, s] of servers.entries()) {
      const from = [F.s(g, s)[0] + 0.6, F.s(g, s)[1]];
      if (queued < 1) F.stream(V, F.path(g, [from, [Db[0] - 0.9, Db[1]]], 0.7), { ph: ph + i * 0.2, gap: 0.42, shape: "dia", alpha: 1 - queued });
      if (queued > 0) {
        F.stream(V, F.path(g, [from, [tail[0] - 0.2, tail[1]]], 0.6), { ph: ph + i * 0.2, gap: 0.7, shape: "dia", alpha: queued });
        const [sx, sy] = F.pt(g, V, s, 1.2);
        if (!Engine.reduce && p < 0.5) H.pop(g, sx, sy - 10, "접수", ((p * 14 + i * 0.5) % 1), C_.ok);
      }
    }
    if (p > 0.06 && p < 0.25 && !Engine.reduce) H.pop(g, dp[0] - 46, dp[1] + 40, "실패", (p * 12) % 1, C_.bad);
    g.mark("rush", dp[0], dp[1], { up: 90 });
    // 시계
    const ca = 1 - seg(p, 0.2, 0.25);
    const cx = g.m ? g.G.x + g.G.w - 122 : g.G.x + g.G.w * 0.14;
    const cy = g.m ? g.B.bottom + 6 : g.G.y + 120;
    fixOn(g);
    H.panel(g, cx, cy, 122, 44, C_.warn, { alpha: ca });
    D.text(g, "21:00", cx + 61, cy + 32, { px: 26, w: 800, fam: "disp", color: C_.warn, align: "center", alpha: ca, glow: 12 });
    fixOff(g);
    // 큐
    const qp = V.P(Q[0], Q[1], 0.5 * US);
    g.mark("queue", qp[0], qp[1] - 8);
    if (A.queue && p >= 0.25 && p < 0.5) H.card(g, g.m ? g.G.x : qp[0] - 330, g.m ? qp[1] - 224 : qp[1] - 190, { k: seg(p, 0.3, 0.36), line: "후열", name: "메시지 큐", col: C_.queue, rows: [["하는 일", "주문을 줄 세워 둬요"], ["죽으면", "디스크에 적어 둬서 줄이 남아요"]], w: g.m ? 206 : 252 });
    // 워커가 하나씩 꺼내 데이터베이스에 넣는다.
    const wp = F.pt(g, V, "w1", 0.8);
    g.mark("worker", wp[0], wp[1]);
    if (kW1 >= 1) {
      const beat = (p - 0.56) * 34;
      const k = beat % 1;
      F.hop(V, [head[0], head[1], 0.4], [W1[0], W1[1], 0.75 * US], clamp(k * 2), { shape: "dia", r: 5, arc: 0.5 });
      F.hop(V, [W1[0], W1[1], 0.75 * US], [Db[0], Db[1], 1.0 * US], clamp(k * 2 - 1), { shape: "dia", r: 5, arc: 0.6 });
      if (kW2 >= 1) {
        const k2 = (beat + 0.5) % 1;
        F.hop(V, [head[0], head[1], 0.4], [W2[0], W2[1], 0.75 * US], clamp(k2 * 2), { shape: "dia", r: 5, arc: 0.5 });
        F.hop(V, [W2[0], W2[1], 0.75 * US], [Db[0], Db[1], 1.0 * US], clamp(k2 * 2 - 1), { shape: "dia", r: 5, arc: 0.6 });
      }
      if (p < 0.75) H.chip(g, dp[0], dp[1] - 36 * V.zs, "버티는 속도", C_.ok, { align: "center", alpha: seg(p, 0.6, 0.66) });
    }
    if (A.w1 && p >= 0.5 && p < 0.75) H.card(g, g.m ? g.G.x : g.G.x + g.G.w - 244, g.m ? wp[1] + 60 : g.G.y + 96, { k: seg(p, 0.55, 0.61), line: "후열", name: "워커", col: C_.worker, rows: [["하는 일", "큐에서 꺼내 처리해요"], ["죽으면", "다시 띄우면 돼요"]] });
    const tp = V.P(tail[0], tail[1], 0.5 * US);
    g.mark("grow", tp[0], tp[1]);
    if (p >= 0.75) {
      H.chip(g, tp[0], tp[1] - 30 * V.zs, p < 0.84 ? "줄이 길어짐" : "줄이 줄어듦", p < 0.84 ? C_.warn : C_.ok, { align: "center", alpha: seg(p, 0.75, 0.78) });
      const w2p = F.pt(g, V, "w2", 0.8);
      H.pop(g, w2p[0], w2p[1] - 14, "워커 추가", seg(p, 0.8, 0.92), C_.worker, { px: 14 });
    }
    // 보스
    const sp = F.pt(g, V, "s2", 1.2);
    {
      const s1 = F.pt(g, V, "s1", 1.2);
      sp[0] = s1[0] + (g.m ? 0 : 150);
      sp[1] = s1[1] + (g.m ? 0 : 150);
    }
    U.boss(g, sp[0], sp[1] - (g.m ? 70 : 84), g.m ? 22 : 28, { glyph: "rush", dead: seg(p, 0.88, 0.97) });
    H.bossBar(g, { kind: "mid", name: "9시 정각 · 주문 폭주", glyph: "rush", hp: 1 - queued * 0.4 - seg(p, 0.56, 0.7) * 0.2 - seg(p, 0.84, 0.92) * 0.4, weak: "메시지 큐 · 워커", weakK: seg(p, 0.27, 0.36) });
    H.stamp(g, g.G.x + g.G.w * (g.m ? 0.5 : 0.2), g.G.y + (g.m ? 190 : 150), "클리어", seg(p, 0.94, 0.995), C_.ok);
    const have = ["server", "db", "lb", "store", "cdn", "cache", "replica"];
    if (p >= 0.25) have.push("queue");
    if (p >= 0.5) have.push("worker");
    H.roster(g, have, { now: p >= 0.5 ? "worker" : p >= 0.25 ? "queue" : null, base: 1 - seg(p, 0.03, 0.2) * 0.5 + queued * 0.5 });
  },
});
