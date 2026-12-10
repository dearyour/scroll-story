/* s12 정예 · 두 번 눌린 결제 — 같은 결제가 두 번 나간다. 멱등 키와 장부로 한 번만 처리한다. */
const ATS = [0, 0.25, 0.5, 0.75];
const FOCUS = [["s2"], ["s2"], ["s2"], ["s2"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[4.5, 3.5, 1.36, 0.4, 0.68]], mob: [[4.4, 2.3, 1.0, 0.5, 0.84]] };
scene({
  id: "s12",
  len: 400,
  safeTop: 64,
  ...T("s12", ATS),
  draw(g, p, bi) {
    const G = g.G;
    const alarm = seg(p, 0.2, 0.24) * (1 - seg(p, 0.25, 0.3)) * 0.6;
    const V = F.stage(g, p, ATS, CAM, { lit: ["중열"], alarm });
    const S2 = F.s(g, "s2");
    const IN = F.path(g, ["lb", [S2[0] - 0.7, S2[1]]], 0.6);
    const L = I.len(IN);
    F.lane(V, IN, { lit: true, col: C_.write });
    const A = F.army(g, V, { lb: {}, s1: { name: null }, s2: { load: p < 0.25 ? 0.7 : 0.2 }, s3: {} }, FOCUS[bi] ?? undefined);
    const keyed = p >= 0.25;
    // 결제 요청 둘(같은 결제)
    const t1 = keyed ? seg(p, 0.3, 0.42) : seg(p, 0.03, 0.1);
    const t2 = keyed ? seg(p, 0.58, 0.68) : seg(p, 0.12, 0.2);
    const drawPay = (t, n) => {
      if (t >= 1) return null;
      const d = (keyed && n === 1 ? Math.max(t, 0.0) : t) * L;
      const xy = F.one(V, IN, d, { shape: "dia", r: 7 });
      if (!xy) return null;
      H.note(g, xy[0], xy[1] - 15 * V.zs, n === 1 ? "결제" : "결제 · 한 번 더", C_.write, { px: 11.5 });
      if (keyed) H.chip(g, xy[0], xy[1] - 36 * V.zs, "키 a1b2", C_.ok, { align: "center", fam: "mono", px: 11.5, glow: 6 });
      return xy;
    };
    if (!keyed || p >= 0.25) drawPay(t1, 1);
    if ((!keyed && p > 0.12) || (keyed && p > 0.58)) drawPay(t2, 2);
    const tp = V.P(...I.at(IN, L * 0.35));
    g.mark("twice", tp[0], tp[1]);
    const kp = V.P(...I.at(IN, 0.02));
    g.mark("key", kp[0], kp[1] - 36 * V.zs);
    const sp = F.pt(g, V, "s2", 1.2);
    if (!keyed && p > 0.08 && p < 0.25) H.chip(g, sp[0], sp[1] - 26 * V.zs, "처리 중 · 답이 늦음", C_.warn, { align: "center", alpha: seg(p, 0.08, 0.11) });
    if (keyed && p < 0.3) H.chip(g, sp[0], sp[1] - 26 * V.zs, "키를 붙여 다시", C_.ok, { align: "center", alpha: 1 - seg(p, 0.27, 0.3) });

    // 장부(서버 위)
    const la = seg(p, 0.44, 0.5);
    const lw = 168;
    const lx = sp[0] - lw / 2;
    const ly = sp[1] - (g.m ? 96 : 104);
    if (la > 0) {
      H.panel(g, lx, ly, lw, 62, C_.ok, { alpha: la });
      D.text(g, "장부", lx + 12, ly + 21, { px: 11.5, w: 850, color: C_.ok, alpha: la });
      const same = seg(p, 0.67, 0.71);
      D.rect(g, lx + 10, ly + 31, lw - 20, 22, { color: same > 0 ? hexA(C_.ok, 0.22) : "rgba(255,255,255,0.06)", stroke: same > 0 ? C_.ok : null, sw: 1, r: 2, alpha: la, glow: same > 0 && same < 1 ? 12 : 0 });
      D.text(g, "a1b2", lx + 18, ly + 46, { px: 12, w: 700, fam: "mono", color: C_.ink, alpha: la });
      D.text(g, "결제 완료", lx + lw - 18, ly + 46, { px: 11.5, w: 750, color: C_.ok, align: "right", alpha: la });
      if (same > 0 && p < 0.75) H.pop(g, lx + lw / 2, ly - 4, "같은 키", seg(p, 0.67, 0.76), C_.ok, { px: 14 });
    }
    g.mark("ledger", lx, ly + 31, { up: 60 });

    // 손님 통장(화면 오른쪽)
    const pw = g.m ? G.w : 250;
    const px = g.m ? G.x : G.x + G.w - pw - 6;
    const py = g.m ? g.B.bottom + 8 : G.y + 150;
    const showAcc = !(g.m && p >= 0.25 && p < 0.75); // 모바일: 키 · 장부 박자에서는 통장을 접는다
    fixOn(g);
    if (!showAcc) g.ctx.globalAlpha = 0;
    H.panel(g, px, py, pw, 104, C_.write, { alpha: showAcc ? 1 : 0 });
    D.text(g, "손님 통장", px + 14, py + 24, { px: 12.5, w: 850, color: C_.write });
    const paid1 = keyed ? p > 0.44 : p > 0.1;
    const paid2 = !keyed && p > 0.21;
    const row = (i, on, bad, k) => {
      const y = py + 38 + i * 28;
      D.rect(g, px + 12, y, pw - 24, 22, { color: on ? (bad ? hexA(C_.bad, 0.18) : "rgba(255,255,255,0.07)") : "rgba(255,255,255,0.03)", stroke: on && bad ? C_.bad : null, sw: 1, r: 2 });
      if (on) {
        D.text(g, "결제 12,900원", px + 22, y + 15.5, { px: 12.5, w: 750, color: bad ? C_.bad : C_.ink });
        D.text(g, bad ? "또 나감" : "나감", px + pw - 22, y + 15.5, { px: 11.5, w: 750, color: bad ? C_.bad : C_.ink3, align: "right" });
      }
    };
    row(0, paid1, false);
    row(1, paid2, true);
    if (keyed && p > 0.7) D.text(g, "한 번만 나감", px + pw / 2, py + 82, { px: 12.5, w: 800, color: C_.ok, align: "center", alpha: seg(p, 0.86, 0.9), glow: 6 });
    fixOff(g);
    g.mark("once", px, g.m ? py : py + 49, { fixed: true });
    if (g.m) g.mark("twice", px, py, { fixed: true });
    // 같은 결과를 그대로 돌려준다.
    if (p >= 0.75) {
      const back = seg(p, 0.79, 0.88);
      if (back > 0 && back < 1) {
        const xy = F.one(V, IN.slice().reverse().map((q) => [q[0], q[1] + 0.4, q[2]]), back * L, { shape: "dia", r: 6, col: C_.ok });
        if (xy) H.note(g, xy[0], xy[1] - 14 * V.zs, "아까 결과", C_.ok, { px: 11.5 });
      }
    }
    H.bossBar(g, { kind: "elite", name: "두 번 눌린 결제", glyph: "×2", hp: 1 - seg(p, 0.44, 0.5) * 0.4 - seg(p, 0.86, 0.92) * 0.6, weak: "멱등 키", weakK: seg(p, 0.27, 0.34) });
    H.stamp(g, g.m ? G.x + G.w / 2 : px + pw / 2 - 10, g.m ? G.y + G.h - 110 : py + 160, "클리어", seg(p, 0.93, 0.995), C_.ok);
    H.roster(g, ["server", "db", "lb", "store", "cdn", "cache", "replica", "queue", "worker"], { base: 1 - (paid2 ? 0.4 : 0) });
  },
});
