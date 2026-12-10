/* s14 정예 · 봇 떼 — 한 주소에서 쏟아지는 봇을 레이트 리미터가 맨 앞에서 돌려보낸다. */
const ATS = [0, 0.34, 0.67];
const FOCUS = [["gate"], ["limiter"], ["lb", "limiter"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[1.6, 3.5, 1.3, 0.56, 0.5]], mob: [[1.5, 2.3, 1.12, 0.54, 0.66]] };
scene({
  id: "s14",
  len: 300,
  safeTop: 64,
  ...T("s14", ATS),
  draw(g, p, bi) {
    const G = g.G;
    const shut = seg(p, 0.52, 0.56); // 한도를 넘어 막기 시작
    const alarm = (0.3 + 0.3 * seg(p, 0.03, 0.1)) * (1 - shut);
    const V = F.stage(g, p, ATS, CAM, { lit: ["전열"], alarm });
    const Gt = F.s(g, "gate");
    const Lm = F.s(g, "limiter");
    const Lb = F.s(g, "lb");
    const IN = F.path(g, ["gate", [Lb[0] - 0.6, Lb[1]]]);
    const L = I.len(IN);
    const dLim = Lm[0] - Gt[0] - 0.15; // 리미터까지의 거리
    F.lane(V, IN, { lit: true });
    const A = F.army(g, V, { gate: {}, cdn: {}, limiter: { k: F.rise(p, 0.34, 0.09), shut: shut * (0.6 + 0.4 * wob(g, 9)), lit: bi === 1 }, lb: {}, s2: { load: 0.9 * (1 - shut) + 0.1 } }, FOCUS[bi] ?? undefined);
    const ph = p * 22;
    // 봇(가시) 넷에 손님(동그라미) 하나
    F.stream(V, IN, { ph, gap: 0.3, shape: "spike", keep: (i) => i % 5 !== 0, r: 4.2, to: shut > 0 ? lerp(L, dLim, shut) : L, tailLen: 0.2 });
    F.stream(V, IN, { ph, gap: 0.3, shape: "dot", keep: (i) => i % 5 === 0, r: 5 });
    if (shut > 0) {
      const BACK = F.path(g, [[Lm[0] - 0.25, Lm[1] - 0.55], [Gt[0] + 0.2, Gt[1] - 0.55]]);
      F.stream(V, BACK, { ph: ph * 0.9, gap: 0.5, shape: "spike", r: 3.8, col: C_.bad, alpha: shut, tailLen: 0.2 });
      const lt = F.pt(g, V, "limiter", 1.0);
      if (!Engine.reduce) H.pop(g, lt[0] - 34, lt[1] + 6, "429", (p * 11) % 1, C_.bad, { fam: "mono", px: 14 });
      else H.chip(g, lt[0] - 40, lt[1] + 4, "429", C_.bad, { align: "center", fam: "mono" });
    }
    const bp = V.P(...I.at(IN, 2.3));
    g.mark("bot", bp[0], bp[1]);
    const gp = F.pt(g, V, "gate", 1.36);
    const ca = seg(p, 0.02, 0.07);
    H.chip(g, gp[0], gp[1] - 2, "203.0.113.9", C_.bot, { align: "center", fam: "mono", alpha: ca, px: 12 });
    D.text(g, "주소 하나 · 1초에 수천 번", gp[0], gp[1] - 22, { px: 11.5, w: 750, color: C_.bot, align: "center", alpha: ca, stroke: 3 });
    H.eg(g, gp[0] + 56, gp[1] + 2, { alpha: ca });
    // 리미터: 주소마다 세는 눈금
    const lt = F.pt(g, V, "limiter", 1.0);
    g.mark("limit", lt[0], lt[1], { up: 104 });
    if (p >= 0.34) {
      const ga = seg(p, 0.4, 0.44);
      const cnt = seg(p, 0.42, 0.52);
      const w = 150;
      const x0 = lt[0] - w / 2;
      const y0 = lt[1] - 62 * V.zs;
      H.panel(g, x0, y0, w, 44, cnt >= 1 ? C_.bad : C_.limiter, { alpha: ga });
      D.text(g, "이 주소 · 1분", x0 + 10, y0 + 18, { px: 10.5, w: 700, color: C_.ink3, alpha: ga });
      D.text(g, cnt >= 1 ? "100번 넘음" : "세는 중", x0 + w - 10, y0 + 18, { px: 11.5, w: 800, color: cnt >= 1 ? C_.bad : C_.limiter, align: "right", alpha: ga });
      D.rect(g, x0 + 10, y0 + 27, w - 20, 7, { color: "rgba(255,255,255,0.1)", r: 1, alpha: ga });
      D.rect(g, x0 + 10, y0 + 27, (w - 20) * cnt, 7, { color: cnt >= 1 ? C_.bad : C_.limiter, r: 1, alpha: ga, glow: 6 });
      if (A.limiter && p < 0.67) H.card(g, g.m ? G.x : lt[0] + 110, g.m ? lt[1] + 96 : lt[1] - 150, { k: seg(p, 0.4, 0.46), line: "전열", name: "레이트 리미터", col: C_.limiter, rows: [["하는 일", "주소마다 요청 수를 세요"], ["죽으면", "다시 띄우면 돼요"]] });
    }
    const pp = V.P(...I.at(IN, L - 0.5));
    g.mark("pass", pp[0], pp[1]);
    if (p >= 0.67) H.chip(g, pp[0], pp[1] - 28 * V.zs, "진짜 손님", C_.read, { align: "center", alpha: seg(p, 0.72, 0.78) });
    const bx = gp[0] - (g.m ? 0 : 130);
    U.boss(g, bx, gp[1] - (g.m ? 62 : -10), g.m ? 20 : 26, { glyph: "!", col: C_.bot, dead: seg(p, 0.82, 0.93) });
    H.bossBar(g, { kind: "elite", name: "봇 떼", glyph: "!", hp: 1 - shut * 0.6 - seg(p, 0.76, 0.86) * 0.4, weak: "레이트 리미터", weakK: seg(p, 0.36, 0.44) });
    H.stamp(g, G.x + G.w * (g.m ? 0.5 : 0.78), G.y + (g.m ? 190 : 170), "클리어", seg(p, 0.92, 0.99), C_.ok);
    const have = ["server", "db", "lb", "store", "cdn", "cache", "replica", "queue", "worker"];
    if (p >= 0.34) have.push("limiter");
    H.roster(g, have, { now: p >= 0.34 ? "limiter" : null, base: 0.6 + shut * 0.4 });
  },
});
