/* s16 최종 보스 · 주 데이터베이스 다운 — 본진이 쓰러진다. 복제본을 올리고, 복제본이 따라 지운 것은 백업으로 되살린다. */
const ATS = [0, 0.25, 0.5, 0.75];
const FOCUS = [["db"], ["r1"], ["r1", "r2"], ["backup", "r1"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[11.3, 3.6, 1.22, 0.46, 0.66]], mob: [[11.5, 2.3, 1.0, 0.54, 0.6]] };
scene({
  id: "s16",
  len: 420,
  safeTop: 64,
  ...T("s16", ATS),
  draw(g, p, bi) {
    const G = g.G;
    const down = p > 0.05;
    const promoted = seg(p, 0.3, 0.42); // 왕관이 복제본으로 옮겨 간다
    const wiped = seg(p, 0.56, 0.6); // 새 주 데이터베이스에서 지워짐
    const mirrored = seg(p, 0.6, 0.7); // 복제본이 따라 지움
    const restored = seg(p, 0.86, 0.93);
    const alarm = (0.5 + 0.4 * seg(p, 0.04, 0.1)) * (1 - promoted) + wiped * (1 - restored) * 0.6;
    const V = F.stage(g, p, ATS, CAM, { lit: ["본진"], alarm });
    const Db = F.s(g, "db");
    const R1 = F.s(g, "r1");
    const R2 = F.s(g, "r2");
    const Bk = F.s(g, "backup");
    const IN1 = F.path(g, [[Db[0] - 4.6, Db[1]], [Db[0] - 0.95, Db[1]]], 0.7);
    const IN2 = F.path(g, [[Db[0] - 4.6, Db[1]], [Db[0] - 2.4, Db[1]], [R1[0] - 0.9, R1[1] + 0.2]], 0.7);
    F.lane(V, promoted >= 1 ? IN2 : IN1, { lit: true, col: C_.write });
    const A = F.army(g, V, {
      db: { dead: down, crown: down ? 1 - promoted : 1, crownTilt: down ? 0.5 : 0, name: down ? "주 데이터베이스 · 고장" : "주 데이터베이스" },
      r1: promoted >= 1 ? { col: C_.db, r: 0.4, stack: 3, crown: 1, lit: bi === 1, name: "새 주 데이터베이스" } : { lit: bi === 1 },
      r2: {},
      backup: { k: F.rise(p, 0.75, 0.07), lit: bi === 3, name: "백업 · 다른 지역" },
    }, FOCUS[bi] ?? undefined);
    const ph = p * 22;
    const dp = F.pt(g, V, "db", 1.12);
    const r1p = F.pt(g, V, "r1", promoted >= 1 ? 1.12 : 0.8);
    const r2p = F.pt(g, V, "r2", 0.8);
    g.mark("down", dp[0], dp[1], { up: 124 });
    // 쓰기 요청: 주 데이터베이스가 죽어 실패 → 새 주 데이터베이스로.
    if (promoted < 1) {
      F.stream(V, IN1, { ph, gap: 0.8, shape: "dia", col: down ? C_.bad : C_.write });
      if (down && !Engine.reduce) H.pop(g, dp[0] - 60, dp[1] + 50, "쓰기 실패", (p * 10) % 1, C_.bad);
    } else F.stream(V, IN2, { ph, gap: 0.8, shape: "dia" });
    // 왕관이 옮겨 간다.
    if (promoted > 0 && promoted < 1) {
      const k = promoted;
      U.crown(V, lerp(Db[0], R1[0], k), lerp(Db[1], R1[1], k), 1.6 * US + Math.sin(k * Math.PI) * 1.2, C_.db, 1, (1 - k) * 0.5);
    }
    g.mark("promote", r1p[0], r1p[1], { up: 96 });
    if (p >= 0.25 && p < 0.5) {
      H.pop(g, r1p[0], r1p[1] - 30 * V.zs, "승격", seg(p, 0.4, 0.5), C_.db, { px: 16 });
      H.chip(g, r1p[0], r1p[1] - 52 * V.zs, "1분 안에 다시 쓰기", C_.ok, { align: "center", alpha: seg(p, 0.44, 0.48) });
      H.eg(g, r1p[0] + 66, r1p[1] - 48 * V.zs, { alpha: seg(p, 0.44, 0.48) });
    }
    // 복제 선(새 주 → 복제본)
    if (promoted >= 1) F.beam(V, [R1[0], R1[1], 0.7], [R2[0], R2[1], 0.6], 1, { col: C_.db, dash: [5, 5], hold: true, w: 1.3, alpha: 0.8 });
    // 줄 묶음(데이터): 새 주 · 복제본 위
    const rows = (x, y, lost, back, col) => {
      for (let i = 0; i < 4; i++) {
        const gone = clamp(lost * 4 - i) * (1 - clamp(back * 4 - i));
        D.rect(g, x - 30, y + i * 9, 60, 6, { color: gone > 0.5 ? hexA(C_.bad, 0.28) : hexA(back > 0 && clamp(back * 4 - i) >= 1 ? C_.ok : col, 0.85), r: 1, glow: gone > 0 && gone < 1 ? 10 : 0, glowColor: C_.bad });
      }
    };
    if (p >= 0.46) {
      const ra = seg(p, 0.46, 0.5);
      g.ctx.save();
      g.ctx.globalAlpha *= ra;
      rows(r1p[0], r1p[1] - 78 * V.zs, wiped, restored, C_.db);
      rows(r2p[0], r2p[1] - 64 * V.zs, mirrored > 0.7 ? seg(p, 0.67, 0.71) : 0, seg(p, 0.92, 0.97), C_.replica);
      D.text(g, "주문", r1p[0] - 36, r1p[1] - 82 * V.zs, { px: 10.5, w: 750, color: C_.ink2, align: "right" });
      D.text(g, "주문", r2p[0] - 36, r2p[1] - 68 * V.zs, { px: 10.5, w: 750, color: C_.ink2, align: "right" });
      g.ctx.restore();
      if (p >= 0.52 && p < 0.75) {
        H.chip(g, r1p[0], r1p[1] - 100 * V.zs, "실수 · 주문 전부 삭제", C_.bad, { align: "center", alpha: seg(p, 0.52, 0.56) });
        F.hop(V, [R1[0], R1[1], 1.0 * US], [R2[0], R2[1], 0.8 * US], mirrored, { shape: "dia", col: C_.bad, r: 5.5, arc: 0.7 });
        if (p > 0.69) H.chip(g, r2p[0], r2p[1] - 84 * V.zs, "그대로 따라 지움", C_.bad, { align: "center", alpha: seg(p, 0.69, 0.72) });
      }
    }
    const mp = V.P(lerp(R1[0], R2[0], 0.5), lerp(R1[1], R2[1], 0.5), 0.9 * US);
    {
      const q = V.P(lerp(R1[0], R2[0], 0.5), lerp(R1[1], R2[1], 0.5), 0.25 * US);
      g.mark("mirror", q[0], q[1], { up: 130 });
    }
    // 백업에서 되살림
    const bp = F.pt(g, V, "backup", 0.8);
    g.mark("backup", bp[0], bp[1]);
    if (p >= 0.75) {
      H.chip(g, bp[0], bp[1] - 40 * V.zs, "어젯밤에 떠 둔 것", C_.backup, { align: "center", alpha: seg(p, 0.8, 0.84) });
      F.beam(V, [Bk[0], Bk[1], 0.8 * US], [R1[0], R1[1], 1.0 * US], seg(p, 0.84, 0.9) * 1.2, { col: C_.ok, hold: true, w: 2 });
      if (restored >= 1) H.pop(g, r1p[0], r1p[1] - 100 * V.zs, "되살림", seg(p, 0.92, 1.02), C_.ok, { px: 15 });
      if (A.backup) H.card(g, g.m ? G.x : bp[0] - 280, g.m ? bp[1] + 60 : bp[1] + 40, { k: seg(p, 0.8, 0.86), line: "본진", name: "백업", col: C_.backup, rows: [["하는 일", "매일 밤 통째로 떠 둬요"], ["잃으면", "진짜 끝이에요", true]] });
    }
    U.boss(g, dp[0] - (g.m ? 0 : 6), dp[1] - (g.m ? 80 : 104), g.m ? 28 : 38, { glyph: "king", k: 0.6 + 0.4 * seg(p, 0, 0.05), dead: seg(p, 0.9, 0.98) });
    H.bossBar(g, { kind: "boss", name: "주 데이터베이스 다운", glyph: "king", hp: 1 - promoted * 0.5 - restored * 0.5, weak: "복제본 승격 · 백업", weakK: seg(p, 0.27, 0.36) });
    H.stamp(g, G.x + G.w * (g.m ? 0.5 : 0.24), G.y + (g.m ? 200 : 170), "최종 보스 클리어", seg(p, 0.95, 0.995), C_.warn, { px: g.m ? 20 : 26 });
    const have = ["server", "db", "lb", "store", "cdn", "cache", "replica", "queue", "worker", "limiter", "breaker"];
    if (p >= 0.75) have.push("backup");
    H.roster(g, have, { now: p >= 0.75 ? "backup" : null, base: Math.max(0.08, 1 - (down ? 0.9 : 0) + promoted * 0.6 - wiped * 0.5 + restored * 0.72) });
  },
});
