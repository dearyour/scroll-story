/* s15 중간 보스 · 느려진 결제사 — 바깥 서버가 느려지면 우리 서버가 다 물린다. 타임아웃으로 끊고 서킷 브레이커로 막는다. */
const ATS = [0, 0.25, 0.5, 0.75];
const FOCUS = [["ext"], ["s1", "s2", "s3"], ["ext"], ["breaker"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[4.9, 1.5, 1.28, 0.52, 0.72]], mob: [[4.9, 1.2, 1.04, 0.52, 0.66]] };
scene({
  id: "s15",
  len: 400,
  safeTop: 64,
  ...T("s15", ATS),
  draw(g, p, bi) {
    const G = g.G;
    const cut = seg(p, 0.6, 0.64); // 타임아웃으로 끊음
    const open = seg(p, 0.84, 0.88); // 서킷 브레이커 열림
    const stuck = seg(p, 0.27, 0.42) * (1 - cut);
    const alarm = (0.3 + 0.4 * seg(p, 0.27, 0.4)) * (1 - cut);
    const V = F.stage(g, p, ATS, CAM, { lit: ["중열"], alarm });
    const Ex = F.s(g, "ext");
    const servers = ["s1", "s2", "s3"];
    const Br = [lerp(F.s(g, "s1")[0], Ex[0], 0.5), lerp(F.s(g, "s1")[1], Ex[1], 0.52)];
    const hub = [Br[0], Br[1], 0.5];
    for (const s of servers) F.lane(V, F.path(g, ["lb", s]), { lit: true });
    F.lane(V, F.path(g, ["s1", Br, "ext"]), { lit: true, col: C_.ext });
    const A = F.army(g, V, {
      ext: { slow: seg(p, 0.03, 0.1) },
      breaker: { at: Br, k: F.rise(p, 0.75, 0.07), open, lit: bi === 3 },
      lb: {},
      s1: { load: stuck, name: null },
      s2: { load: stuck },
      s3: { load: stuck },
    }, FOCUS[bi] ?? undefined);
    const ph = p * 22;
    const ep = F.pt(g, V, "ext", 1.7);
    g.mark("ext", ep[0], ep[1]);
    H.chip(g, ep[0], ep[1] - 34 * V.zs, "답 30초", C_.bad, { align: "center", alpha: seg(p, 0.06, 0.12), px: 13 });
    H.eg(g, ep[0] + 40, ep[1] - 30 * V.zs, { alpha: seg(p, 0.06, 0.12) });
    // 결제사로 가는 호출 선(서버 셋 → 한 줄로)
    const callA = clamp(1 - cut) * (1 - open);
    for (const s of servers) {
      const q = F.s(g, s);
      const P = [[q[0], q[1], 0.9 * US], hub, [Ex[0], Ex[1], 0.9 * US]];
      if (cut < 1 && p < 0.75) {
        I.poly(V, P, 1, { color: hexA(C_.ext, 0.75), w: 1.5 * V.zs, alpha: 1 - cut, glow: 6 });
        F.stream(V, P, { ph: ph * 0.25 + (s === "s2" ? 0.5 : 0), gap: 2.2, shape: "dia", col: C_.ext, r: 4, alpha: 1 - cut, to: I.len(P) * (p < 0.1 ? 1 : 0.9) });
      }
      if (p >= 0.75 && open < 1) I.poly(V, P, 1, { color: hexA(C_.ext, 0.6), w: 1.3 * V.zs, alpha: 1 - open, dash: [5, 5] });
      // 일손 칸(서버 위 점 넷): 기다리는 호출이 차지한다.
      const [x, y] = F.pt(g, V, s, 1.2);
      for (let i = 0; i < 4; i++) {
        const busy = i < Math.round(stuck * 4);
        D.rect(g, x - 21 + i * 11, y - 22 * V.zs, 9, 9, { color: busy ? C_.ext : "rgba(255,255,255,0.12)", stroke: busy ? null : "rgba(255,255,255,0.25)", sw: 1, r: 1.5, glow: busy ? 6 : 0 });
      }
      // 밀리는 요청 / 다시 흐르는 요청
      const IN = F.path(g, ["lb", [q[0] - 0.6, q[1]]], 0.6);
      if (stuck > 0.3) {
        const pile = F.pile(IN, { n: 6, ph: 1 + stuck * 6, gap: 0.5, stop: I.len(IN), pack: 0.3 });
        for (const it of pile) U.orb(V, it.q, { shape: it.i % 3 === 0 ? "dia" : "dot", col: it.stuck ? C_.warn : undefined });
      } else F.stream(V, IN, { ph: ph + servers.indexOf(s) * 0.4, gap: 1.2, shape: (i) => (i % 3 === 0 ? "dia" : "dot") });
      if (open > 0 && s !== "s2") H.chip(g, x, y - 44 * V.zs, s === "s1" ? "결제 · 잠시 뒤 다시" : "상품 보기 · 정상", s === "s1" ? C_.warn : C_.ok, { align: "center", alpha: open, px: 11.5 });
    }
    const sp = F.pt(g, V, "s2", 1.2);
    g.mark("stuck", sp[0], sp[1] - 22 * V.zs);
    if (p > 0.34 && p < 0.6) H.chip(g, sp[0], sp[1] - 44 * V.zs, "일손이 다 물림", C_.bad, { align: "center", alpha: seg(p, 0.36, 0.42) });
    // 타임아웃 시계(호출 선 위)
    const tp = V.P(lerp(Br[0], Ex[0], 0.5), lerp(Br[1], Ex[1], 0.5), 0.7 * US);
    g.mark("cut", tp[0], tp[1]);
    if (p >= 0.46 && p < 0.75) {
      const ta = seg(p, 0.46, 0.5);
      const fillK = seg(p, 0.52, 0.6);
      const c = g.ctx;
      D.dot(g, tp[0], tp[1], 15, { color: "rgba(6,10,22,0.92)", ring: "rgba(255,255,255,0.2)", ringW: 2.5, alpha: ta });
      c.save();
      c.globalAlpha *= ta;
      c.strokeStyle = fillK >= 1 ? C_.bad : C_.warn;
      c.lineWidth = 2.6;
      c.beginPath();
      c.arc(tp[0], tp[1], 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, fillK));
      c.stroke();
      c.restore();
      D.text(g, "3초", tp[0], tp[1] + 4.5, { px: 11.5, w: 850, color: fillK >= 1 ? C_.bad : C_.warn, align: "center", alpha: ta });
      if (cut > 0) H.pop(g, tp[0], tp[1] - 22, "끊음", seg(p, 0.6, 0.7), C_.bad, { px: 15 });
      H.eg(g, tp[0] + 22, tp[1] + 4, { alpha: ta });
    }
    const bp = V.P(Br[0], Br[1], 0.36 * US);
    g.mark("breaker", bp[0], bp[1]);
    if (A.breaker && p >= 0.75) H.card(g, g.m ? G.x : bp[0] - 300, g.m ? bp[1] - 200 : bp[1] - 130, { k: seg(p, 0.8, 0.86), line: "중열", name: "서킷 브레이커", col: C_.breaker, rows: [["하는 일", "실패가 이어지면 호출을 막아요"], ["죽으면", "다시 띄우면 돼요"]], w: g.m ? 206 : 250 });
    U.boss(g, ep[0] - (g.m ? 52 : 70), ep[1] - 4, g.m ? 20 : 26, { glyph: "ext", col: C_.ext, dead: seg(p, 0.88, 0.97) });
    H.bossBar(g, { kind: "mid", name: "느려진 결제사", glyph: "ext", hp: 1 - cut * 0.5 - open * 0.5, weak: "타임아웃 · 서킷 브레이커", weakK: seg(p, 0.5, 0.58) });
    H.stamp(g, G.x + G.w * 0.5, g.m ? G.y + 190 : g.H - 70, "클리어", seg(p, 0.94, 0.995), C_.ok);
    const have = ["server", "db", "lb", "store", "cdn", "cache", "replica", "queue", "worker", "limiter"];
    if (p >= 0.75) have.push("breaker");
    H.roster(g, have, { now: p >= 0.75 ? "breaker" : null, base: 1 - stuck * 0.6 });
  },
});
