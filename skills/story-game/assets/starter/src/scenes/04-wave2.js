/* s04 웨이브 2 · 요청 열 배 — 서버 한 대 앞에 줄이 생기고, 뒤쪽이 시간 초과로 끊긴다. 서버를 키워도 다시 밀린다. */
const ATS = [0, 0.34, 0.67];
const CAM = { desk: [[3.4, 3.5, 1.26, 0.5, 0.6]], mob: [[2.9, 2.3, 1.12, 0.52, 0.54]] };
scene({
  id: "s04",
  len: 300,
  ...T("s04", ATS),
  draw(g, p, bi) {
    const alarm = seg(p, 0.36, 0.46) * (1 - seg(p, 0.7, 0.78)) * 0.7 + seg(p, 0.9, 0.98) * 0.5;
    const V = F.stage(g, p, ATS, CAM, { lit: ["중열"], alarm });
    const S = F.s(g, "s2");
    const big = seg(p, 0.69, 0.78);
    const IN = F.path(g, ["gate", [S[0] - 0.75, S[1]]]);
    const L = I.len(IN);
    F.lane(V, IN, { lit: true, col: C_.read });
    const load = Math.max(seg(p, 0.04, 0.26), 0) * (1 - big * 0.5) + seg(p, 0.86, 0.96) * 0.5;
    const A = F.army(g, V, { gate: {}, s2: { load, tall: 1.2 + big * 0.75, w: 0.6 + big * 0.2, name: big > 0.5 ? "더 비싼 서버" : "서버" } });

    // 줄: 들어오는 간격은 좁고 서버는 한 번에 하나씩만 받는다.
    const N = 17;
    const ph = lerp(2.4, 15, seg(p, 0, 0.32));
    const line = F.pile(IN, { n: N, ph, gap: 0.42, stop: L - 0.1, pack: 0.31 });
    // 서버를 키우면 줄이 잠깐 줄었다가, 요청이 더 늘면서 다시 찬다.
    const shown = p < 0.69 ? N : Math.round(lerp(N, 7, seg(p, 0.72, 0.82)) + (N - 7) * seg(p, 0.86, 0.97));
    const redFrom = p < 0.34 ? N : p < 0.69 ? Math.round(lerp(N, 8, seg(p, 0.36, 0.58))) : p > 0.9 ? 11 : N;
    let tail = null;
    for (const it of line) {
      if (it.i >= shown) continue;
      const red = it.stuck && it.i >= redFrom;
      const xy = U.orb(V, it.q, { shape: "dot", col: red ? C_.bad : C_.read });
      if (it.i === Math.min(shown, N) - 1) tail = xy;
      if (red && it.i % 3 === 0 && p > 0.4 && p < 0.69) H.pop(g, xy[0], xy[1] - 10, "시간 초과", seg(p, 0.4 + (N - it.i) * 0.012, 0.56 + (N - it.i) * 0.012), C_.bad);
    }
    // 끊긴 요청은 붉게 되돌아간다.
    if (p > 0.44 && p < 0.69) F.stream(V, IN.slice().reverse().map((q) => [q[0], q[1] + 0.5, q[2]]), { ph: p * 14, gap: 1.5, shape: "dot", col: C_.bad, r: 3.6, from: L * 0.45 });
    const fp = V.P(S[0] - 1.1, S[1], 0.42);
    g.mark("flood", fp[0], fp[1] - 6);
    const tp = V.P(lerp(-0.8, S[0], 0.2), S[1], 0.42);
    g.mark("timeout", tp[0], tp[1] - 6);
    if (p > 0.38 && p < 0.69) {
      const [gx, gy] = F.pt(g, V, "gate", 1.4);
      H.chip(g, gx, gy, "손님 화면 · 오류", C_.bad, { align: "center", alpha: seg(p, 0.4, 0.46) });
    }
    const sp = F.pt(g, V, "s2", 1.2 + big * 0.75);
    g.mark("bigger", sp[0], sp[1]);
    if (p > 0.86) H.chip(g, sp[0], sp[1] - 26 * V.zs, "요청이 더 늘어남", C_.bad, { align: "center", alpha: seg(p, 0.86, 0.92) });
    H.roster(g, ["server", "db"], { base: 1 - seg(p, 0.36, 0.6) * 0.45 });
  },
});
