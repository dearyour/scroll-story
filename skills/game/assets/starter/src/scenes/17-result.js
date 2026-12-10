/* s17 결과 · 대열 — 다 채운 대열을 본다. 앞줄은 데이터가 없어 갈아 끼우고, 뒷줄은 데이터를 들고 있어 잃으면 안 된다. */
const ATS = [0, 0.25, 0.5, 0.75];
const FOCUS = [["cdn", "limiter", "lb", "s1", "s2", "s3"], ["db", "r1", "r2", "backup", "cache", "store", "queue", "w1", "w2"], [], ["cdn", "cache", "db"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[6.2, 3.3, 0.86, 0.53, 0.56]], mob: [[6.0, 2.1, 0.74, 0.56, 0.6]] };
scene({
  id: "s17",
  len: 420,
  ...T("s17", ATS),
  draw(g, p, bi) {
    const G = g.G;
    const V = F.stage(g, p, ATS, CAM, { lit: bi === 0 ? ["전열", "중열"] : bi === 1 ? ["후열", "본진"] : [] });
    const Lb = F.s(g, "lb");
    const Db = F.s(g, "db");
    const Cd = F.s(g, "cdn");
    const Ca = F.s(g, "cache");
    const blink = p > 0.1 && p < 0.16; // 서버 하나가 죽었다가 새로 뜬다
    const front = bi === 0;
    const back = bi === 1;
    for (const s of ["s1", "s2", "s3"]) F.lane(V, F.path(g, ["lb", s]), { lit: true });
    F.lane(V, F.path(g, ["gate", "lb"]), { lit: true });
    F.lane(V, F.path(g, ["s2", "db"]), { lit: true });
    const A = F.army(g, V, {
      gate: {},
      cdn: { lit: front },
      limiter: { lit: front },
      lb: { lit: front },
      s1: { name: null, lit: front },
      s2: { lit: front, dead: blink, k: p >= 0.16 && p < 0.24 ? seg(p, 0.16, 0.22) : 1 },
      s3: { lit: front },
      store: { lit: back },
      cache: { lit: back },
      queue: { fill: 3, lit: back },
      w1: { lit: back },
      w2: { name: null },
      db: { crown: 1, shield: back ? 1 : 0.4, lit: back, name: "주 데이터베이스" },
      r1: { lit: back },
      r2: { name: null, lit: back },
      backup: { lit: back },
    }, FOCUS[bi] ?? undefined);
    const lp = F.pt(g, V, "lb", 1.12);
    const dp = F.pt(g, V, "db", 1.12);
    g.mark("front", lp[0], lp[1]);
    g.mark("back", dp[0], dp[1], { up: 86 });
    if (p < 0.25) {
      H.chip(g, lp[0], lp[1] - 30 * V.zs, "데이터 없음 · 새로 띄우면 됨", C_.lb, { align: "center", alpha: seg(p, 0.03, 0.08) });
      const sp = F.pt(g, V, "s2", 1.2);
      if (p > 0.16) H.pop(g, sp[0], sp[1] - 12, "새 서버", seg(p, 0.16, 0.26), C_.ok);
    }
    if (p >= 0.25 && p < 0.5) {
      H.chip(g, dp[0], dp[1] - 44 * V.zs, "데이터 있음 · 잃으면 안 됨", C_.db, { align: "center", alpha: seg(p, 0.28, 0.33) });
      // 앞 → 뒤 화살표(판 가장자리)
      const S = F.S(g);
      const a0 = V.P(0.4, g.m ? S.V + 1.0 : -1.0);
      const a1 = V.P(11.6, g.m ? S.V + 1.0 : -1.0);
      const k = seg(p, 0.3, 0.44);
      D.arrow(g, a0[0], a0[1], lerp(a0[0], a1[0], k), lerp(a0[1], a1[1], k), { color: C_.db, w: 2, glow: 8, alpha: seg(p, 0.28, 0.32) });
      const am = V.P(6, g.m ? S.V + 1.5 : -1.7);
      D.text(g, "뒤로 갈수록 데이터에 가까워요", am[0], am[1] + 4, { px: 12, w: 750, color: C_.db, align: "center", alpha: seg(p, 0.34, 0.4), stroke: 3 });
    }
    // 빠르기 순위판
    const pw = g.m ? G.w : 300;
    const px = g.m ? G.x : G.x + 2;
    const py = g.m ? g.B.bottom + 8 : G.y + 10;
    fixOn(g);
    const ra = seg(p, 0.45, 0.5) * (1 - seg(p, 0.72, 0.76));
    if (ra > 0) {
      H.panel(g, px, py, pw, 132, C_.cache, { alpha: ra });
      D.text(g, "빠르기 순위", px + 14, py + 25, { px: 13, w: 850, color: C_.cache, alpha: ra });
      H.eg(g, px + pw - 14, py + 25, { align: "right", alpha: ra });
      const list = [["1", "메모리에서 답", "1ms", C_.cache, 0.06], ["2", "디스크까지", "5ms", C_.db, 0.16], ["3", "바깥에 물음", "300ms", C_.ext, 1]];
      list.forEach(([n, name, ms, col, len], i) => {
        const y = py + 40 + i * 29;
        const k = clamp(seg(p, 0.52, 0.66) * 3 - i);
        D.text(g, n, px + 16, y + 17, { px: 17, w: 800, fam: "disp", color: col, alpha: ra });
        D.text(g, name, px + 38, y + 12, { px: 12, w: 750, color: C_.ink, alpha: ra });
        D.text(g, ms, px + pw - 14, y + 13, { px: 13, w: 800, fam: "mono", color: col, align: "right", alpha: ra });
        D.rect(g, px + 38, y + 18, pw - 52, 4, { color: "rgba(255,255,255,0.08)", r: 1, alpha: ra });
        D.rect(g, px + 38, y + 18, (pw - 52) * len * k, 4, { color: col, r: 1, alpha: ra, glow: 5 });
      });
    }
    fixOff(g);
    g.mark("rank", g.m ? px : px + pw, g.m ? py : py + 48, { fixed: true });
    // 마지막: 요청이 앞줄에서부터 걸러져 데이터베이스까지 가는 건 조금뿐이다.
    if (p >= 0.75) {
      const ph = p * 22;
      const a = seg(p, 0.75, 0.79);
      const Gt = F.s(g, "gate");
      const IN = F.path(g, ["gate", [Lb[0] - 0.6, Lb[1]]]);
      F.stream(V, F.path(g, ["gate", [Gt[0] + 0.9, Gt[1]], [Cd[0] - 0.2, Cd[1] + 0.75]]), { ph, gap: 0.5, shape: "sq", alpha: a });
      F.stream(V, IN, { ph, gap: 0.7, shape: (i) => (i % 4 === 0 ? "dia" : "dot"), alpha: a });
      for (const [i, s] of ["s1", "s2", "s3"].entries()) F.stream(V, F.path(g, [[Lb[0] + 0.4, Lb[1]], [F.s(g, s)[0] - 0.6, F.s(g, s)[1]]], 0.6), { ph: ph + i * 0.7, gap: 2.1, shape: (n) => (n % 4 === 0 ? "dia" : "dot"), alpha: a });
      F.stream(V, F.path(g, [[F.s(g, "s1")[0] + 0.6, F.s(g, "s1")[1]], [Ca[0] - 0.75, Ca[1]]], 0.7), { ph, gap: 1.0, shape: "dot", r: 3.6, alpha: a });
      F.stream(V, F.path(g, [[F.s(g, "s2")[0] + 0.6, F.s(g, "s2")[1]], [Db[0] - 0.95, Db[1]]], 0.7), { ph, gap: 3.4, shape: "dia", r: 4, alpha: a });
      const cp = F.pt(g, V, "cdn", 1.36);
      const kp = F.pt(g, V, "cache", 0.56);
      H.chip(g, cp[0], cp[1] - 26 * V.zs, "파일은 여기서 끝", C_.cdn, { align: "center", alpha: seg(p, 0.8, 0.84), px: 11.5 });
      H.chip(g, kp[0], kp[1] - 26 * V.zs, "같은 질문은 여기서 끝", C_.cache, { align: "center", alpha: seg(p, 0.84, 0.88), px: 11.5 });
      H.chip(g, dp[0], dp[1] - 44 * V.zs, "여기까지 오는 건 조금", C_.db, { align: "center", alpha: seg(p, 0.88, 0.92), px: 11.5 });
    }
    g.mark("end", dp[0], dp[1], { up: 86 });
    H.stamp(g, G.x + G.w * (g.m ? 0.5 : 0.8), G.y + (g.m ? 120 : 110), "방어 성공", seg(p, 0.94, 0.995), C_.warn, { px: g.m ? 24 : 32 });
    H.roster(g, ["server", "db", "lb", "store", "cdn", "cache", "replica", "queue", "worker", "limiter", "breaker", "backup"], {});
  },
});
