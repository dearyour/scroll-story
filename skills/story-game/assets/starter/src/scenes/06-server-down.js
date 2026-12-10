/* s06 중간 보스 · 서버 다운 — 서버 한 대가 죽는다. 로드 밸런서가 헬스 체크로 빼고, 새 서버가 뜬다. */
const ATS = [0, 0.34, 0.67];
const FOCUS = [["s2"], ["lb"], ["s2"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[4.4, 3.5, 1.24, 0.5, 0.64]], mob: [[4.3, 2.3, 1.06, 0.52, 0.58]] };
scene({
  id: "s06",
  len: 300,
  safeTop: 64,
  ...T("s06", ATS),
  draw(g, p, bi) {
    const alarm = (0.3 + 0.4 * seg(p, 0.04, 0.12)) * (1 - seg(p, 0.6, 0.72));
    const V = F.stage(g, p, ATS, CAM, { lit: ["중열"], alarm });
    const Lb = F.s(g, "lb");
    const S2 = F.s(g, "s2");
    const struck = p > 0.07;
    const cut = seg(p, 0.54, 0.6); // 로드 밸런서가 죽은 서버를 뺀다
    const kNew = seg(p, 0.72, 0.84); // 새 서버
    const gone = seg(p, 0.67, 0.72);
    for (const s of ["s1", "s2", "s3"]) F.lane(V, F.path(g, ["lb", s]), { lit: s !== "s2" || cut <= 0 || kNew >= 1, col: s === "s2" && struck && kNew < 1 ? C_.bad : "#8fb0ff" });
    F.lane(V, F.path(g, ["gate", "lb"]), { lit: true });
    const A = F.army(g, V, {
      lb: { lit: bi === 1 },
      s1: { load: struck && kNew < 1 ? 0.6 : 0.2, name: null },
      s2: kNew > 0 ? { k: kNew, lit: true } : { dead: struck, alpha: 1 - gone },
      s3: { load: struck && kNew < 1 ? 0.6 : 0.2 },
    }, FOCUS[bi] ?? undefined);
    const ph = p * 20;
    F.stream(V, F.path(g, [[Lb[0] - 2.6, Lb[1]], [Lb[0] - 0.55, Lb[1]]]), { ph, gap: 0.8, shape: "dot" });
    for (const [i, s] of ["s1", "s2", "s3"].entries()) {
      const P = F.path(g, [[Lb[0] + 0.4, Lb[1]], [F.s(g, s)[0] - 0.6, F.s(g, s)[1]]], 0.6);
      const dead2 = s === "s2" && struck && kNew < 1;
      if (dead2 && cut >= 1) continue;
      F.stream(V, P, { ph: ph + i * 0.8, gap: cut >= 1 && kNew < 1 ? 1.6 : 2.4, shape: "dot", col: dead2 ? C_.bad : C_.read, alpha: dead2 ? 1 - cut : 1 });
    }
    const top2 = F.pt(g, V, "s2", 1.2);
    if (struck && cut < 1 && !Engine.reduce) H.pop(g, top2[0] - 30, top2[1] + 34, "실패", (p * 9) % 1, C_.bad);
    // 보스 표식 + 벼락
    const bx = top2[0];
    const by = top2[1] - (g.m ? 74 : 86);
    if (p > 0.03 && p < 0.1) D.shape(g, [[bx, by + 20], [bx - 9, by + 46], [bx + 5, by + 48], [bx - 4, top2[1] - 4]], { stroke: "#ffffff", sw: 3, open: true, glow: 16, glowColor: C_.bad, alpha: 1 - seg(p, 0.07, 0.1) });
    U.boss(g, bx, by, g.m ? 24 : 30, { glyph: "down", k: 0.6 + 0.4 * seg(p, 0, 0.05), dead: seg(p, 0.86, 0.97) });
    g.mark("dead", top2[0], top2[1], { up: 112 });
    // 헬스 체크
    const hk = seg(p, 0.38, 0.46);
    const lbTop = F.pt(g, V, "lb", 1.12);
    g.mark("health", lbTop[0], lbTop[1]);
    if (p >= 0.34 && p < 0.67) {
      for (const s of ["s1", "s2", "s3"]) {
        const q = F.s(g, s);
        F.beam(V, [Lb[0], Lb[1], 1.12 * US], [q[0], q[1], 1.25 * US], hk * 1.5, { col: "#ffffff", dash: [3, 4], w: 1.2 });
        const [x, y] = F.pt(g, V, s, 1.2);
        if (s === "s2") {
          if (p > 0.47) H.chip(g, x, y + 20 * V.zs, cut > 0 ? "뺌" : "답 없음", C_.bad, { align: "center", alpha: seg(p, 0.47, 0.51) });
        } else H.pop(g, x, y - 12, "살아 있음", seg(p, 0.45, 0.56), C_.ok);
      }
      H.chip(g, lbTop[0], lbTop[1] - 28 * V.zs, "살아 있어?", C_.lb, { align: "center", alpha: seg(p, 0.34, 0.38) * (1 - seg(p, 0.5, 0.54)) });
    }
    g.mark("respawn", top2[0], top2[1], { up: 112 });
    if (kNew > 0) H.pop(g, top2[0], top2[1] - 16, "새 서버", seg(p, 0.8, 0.94), C_.ok, { px: 15 });
    H.bossBar(g, { kind: "mid", name: "서버 다운", glyph: "down", hp: 1 - cut * 0.5 - seg(p, 0.8, 0.9) * 0.5, weak: "헬스 체크 · 자동 교체", weakK: seg(p, 0.36, 0.46) });
    H.stamp(g, g.G.x + g.G.w * (g.m ? 0.5 : 0.76), g.G.y + (g.m ? 150 : 150), "클리어", seg(p, 0.92, 0.99), C_.ok);
    H.roster(g, ["server", "db", "lb", "store"], { base: 1 - seg(p, 0.07, 0.2) * 0.4 + seg(p, 0.6, 0.8) * 0.4 });
  },
});
