/* s05 추가 · 로드 밸런서 — 로드 밸런서가 서고 서버가 세 대가 된다. 로그인 정보는 저장소로 옮긴다. */
const ATS = [0, 0.25, 0.5, 0.75];
const FOCUS = [["lb", "gate"], ["s1", "s2", "s3"], ["s1"], ["store", "s3"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = {
  desk: [[4.3, 4.0, 1.16, 0.5, 0.54]],
  mob: [[4.3, 2.5, 0.98, 0.52, 0.52]],
};
scene({
  id: "s05",
  len: 380,
  ...T("s05", ATS),
  draw(g, p, bi) {
    const V = F.stage(g, p, ATS, CAM, { lit: [p < 0.5 ? "전열" : "중열"] });
    const Lb = F.s(g, "lb");
    const kLb = F.rise(p, 0, 0.09);
    const kS = F.rise(p, 0.25, 0.09);
    const kSt = F.rise(p, 0.75, 0.08);
    const IN = F.path(g, ["gate", [Lb[0] - 0.55, Lb[1]]]);
    F.lane(V, IN, { lit: true });
    for (const s of ["s1", "s2", "s3"]) if (s === "s2" || p > 0.22) F.lane(V, F.path(g, ["lb", s]), { lit: true });
    const A = F.army(g, V, {
      gate: {},
      lb: { k: kLb, lit: bi === 0 },
      s1: { k: kS, lit: bi === 1 },
      s2: { load: p < 0.3 ? 0.9 * (1 - seg(p, 0.12, 0.3)) : 0.1, lit: bi === 1 },
      s3: { k: kS, lit: bi === 1 },
      store: { k: kSt, lit: bi === 3 },
    }, FOCUS[bi] ?? undefined);
    // 흐름: 문 → 로드 밸런서 → 서버(한 대 → 세 대)
    const ph = p * 20;
    F.stream(V, IN, { ph, gap: 0.8, shape: "dot" });
    const split = seg(p, 0.3, 0.36);
    for (const [i, s] of ["s1", "s2", "s3"].entries()) {
      if (s !== "s2" && split <= 0) continue;
      const P = F.path(g, [[Lb[0] + 0.4, Lb[1]], [F.s(g, s)[0] - 0.6, F.s(g, s)[1]]], 0.6);
      F.stream(V, P, { ph: ph + i * 0.8, gap: split > 0 ? 2.4 : 0.8, shape: "dot", alpha: s === "s2" ? 1 : split });
    }
    const lp = F.pt(g, V, "lb", 1.22);
    g.mark("lb", lp[0], lp[1]);
    if (A.lb && p < 0.25) {
      const [x, y] = A.lb.mid;
      H.card(g, g.m ? g.G.x : x - 280, g.m ? y - 226 : y - 196, { k: seg(p, 0.04, 0.1), line: "전열", name: "로드 밸런서", col: C_.lb, rows: [["하는 일", "요청을 서버들에게 나눠요"], ["죽으면", "다시 띄우면 돼요"]] });
    }
    const mp = F.pt(g, V, "s2", 1.2);
    g.mark("many", mp[0], mp[1] - 30 * V.zs);
    if (p >= 0.3 && p < 0.5) H.chip(g, mp[0], mp[1] - 30 * V.zs, "똑같은 서버 세 대", C_.server, { align: "center", alpha: seg(p, 0.3, 0.36) });

    // 로그인 정보: 서버 1의 메모리에만 있다 → 저장소로.
    const s1 = F.s(g, "s1");
    const s3 = F.s(g, "s3");
    const St = F.s(g, "store");
    const moved = seg(p, 0.86, 0.93);
    const tagA = [s1[0], s1[1], 1.2 * US + 0.42];
    const tagB = [St[0], St[1], 0.9 * US + 0.3];
    const tg = [lerp(tagA[0], tagB[0], moved), lerp(tagA[1], tagB[1], moved), lerp(tagA[2], tagB[2], moved) + Math.sin(moved * Math.PI) * 0.9];
    const ta = seg(p, 0.46, 0.5);
    const [tx, ty] = V.P(tg[0], tg[1], tg[2]);
    if (ta > 0) {
      H.chip(g, tx, ty, "로그인 정보", C_.store, { align: "center", alpha: ta, glow: 8 });
      if (moved <= 0) I.seg(V, [s1[0], s1[1], 1.2 * US], [s1[0], s1[1], 1.2 * US + 0.3], { color: C_.store, w: 1.5, alpha: ta });
    }
    const m1 = V.P(tagA[0], tagA[1], tagA[2]);
    g.mark("memo", m1[0], m1[1]);
    // 박자 3: 손님 A의 요청이 서버 1로 → 알아본다.
    if (p >= 0.5 && p < 0.75) {
      const P1 = F.path(g, ["lb", [s1[0] - 0.6, s1[1]]], 0.6);
      const k1 = seg(p, 0.58, 0.67);
      if (k1 > 0 && k1 < 1) F.one(V, P1, k1 * I.len(P1), { shape: "dot", r: 6, col: C_.store });
      H.pop(g, m1[0], m1[1] - 22, "아는 손님", seg(p, 0.66, 0.76), C_.ok, { px: 14 });
    }
    // 박자 4: 같은 손님의 다음 요청이 서버 3으로 → 처음엔 모른다 → 저장소를 보고 안다.
    if (p >= 0.75) {
      const P3 = F.path(g, ["lb", [s3[0] - 0.6, s3[1]]], 0.6);
      const k3 = seg(p, 0.77, 0.83);
      if (k3 < 1) F.one(V, P3, k3 * I.len(P3), { shape: "dot", r: 6, col: C_.store });
      const [x3, y3] = F.pt(g, V, "s3", 1.2);
      H.pop(g, x3, y3 - 12, "누구세요?", seg(p, 0.82, 0.9), C_.bad, { px: 14 });
      if (moved >= 1) {
        F.beam(V, [s3[0], s3[1], 0.9], [St[0], St[1], 0.6], seg(p, 0.93, 0.96) * 1.2, { col: C_.store, hold: true });
        F.beam(V, [s1[0], s1[1], 0.9], [St[0], St[1], 0.6], seg(p, 0.93, 0.96) * 1.2, { col: C_.store, hold: true, alpha: 0.5 });
        H.pop(g, x3, y3 - 12, "아는 손님", seg(p, 0.95, 1.06), C_.ok, { px: 14 });
      }
    }
    const stp = F.pt(g, V, "store", 0.62);
    g.mark("store", stp[0], stp[1]);
    H.roster(g, p < 0.75 ? ["server", "db", "lb"] : ["server", "db", "lb", "store"], { now: p < 0.5 ? "lb" : p >= 0.75 ? "store" : null, base: 0.55 + seg(p, 0.3, 0.45) * 0.45 });
  },
});
