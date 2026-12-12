/* s02 첫 병력 — 서버와 데이터베이스가 차례로 내려앉고, 데이터베이스에 왕관이 씌워진다. */
const ATS = [0, 0.34, 0.67];
const FOCUS = [["s2"], ["db"], ["db", "s2"]]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[7.8, 3.5, 1.3, 0.5, 0.47]], mob: [[7.7, 2.3, 1.12, 0.5, 0.5]] };
scene({
  id: "s02",
  len: 300,
  ...T("s02", ATS),
  draw(g, p, bi) {
    const V = F.stage(g, p, ATS, CAM, { lit: [bi === 0 ? "중열" : "본진"] });
    const S = F.s(g, "s2");
    const Db = F.s(g, "db");
    const off = p > 0.55 && p < 0.61; // 전원이 꺼졌다 켜진다
    const dead = p > 0.79 && p < 0.87; // 서버가 죽었다가 새로 뜬다
    F.lane(V, F.path(g, [[2.2, S[1]], "s2", "db"]), { lit: true });
    const A = F.army(g, V, {
      s2: { k: p < 0.87 ? F.rise(p, 0, 0.12) : seg(p, 0.87, 0.96), dead, lit: bi === 0 },
      db: { k: F.rise(p, 0.34, 0.12), lit: bi >= 1, col: off ? "#6b7390" : C_.db, crown: 0.3 * seg(p, 0.62, 0.67) + 0.7 * seg(p, 0.67, 0.76), shield: seg(p, 0.7, 0.8) },
    }, FOCUS[bi] ?? undefined);
    const sv = A.s2;
    const db = A.db;

    // 박자 1: 요청 하나가 들어와 서버가 답을 만들어 돌려보낸다.
    const inPath = F.path(g, [[2.2, S[1]], [S[0] - 0.55, S[1]]]);
    const L = I.len(inPath);
    if (p < 0.34) {
      const go = seg(p, 0.13, 0.21);
      if (go < 1) F.one(V, inPath, go * L, { shape: "dot" });
      if (sv && p > 0.2 && p < 0.28) {
        const [x, y] = sv.top;
        D.dot(g, x, y - 20 * V.zs, 9 * V.zs, { fill: false, ring: C_.server, ringW: 2, dash: [5, 4] });
        H.pop(g, x, y - 30 * V.zs, "계산", seg(p, 0.2, 0.29), C_.server);
      }
      const back = seg(p, 0.26, 0.33);
      if (back > 0 && back < 1) F.one(V, inPath.slice().reverse(), back * L, { shape: "dot", col: C_.ok });
    }
    // 박자 2: 서버가 주문을 데이터베이스에 적는다. 전원이 꺼졌다 켜져도 줄이 남아 있다.
    if (sv && db && p >= 0.34) {
      F.beam(V, [S[0], S[1], 0.9], [Db[0], Db[1], 0.9], seg(p, 0.46, 0.52) * 1.6, { col: C_.write });
      const [x, y] = db.top;
      const rk = seg(p, 0.5, 0.56);
      ["주문", "재고"].forEach((r, i) => {
        const ry = y - 62 * V.zs + i * 19;
        const a = clamp(rk * 2 - i * 0.6) * (off ? 0.45 : 1);
        D.rect(g, x - 44, ry - 8, 88, 15, { color: "rgba(6,10,22,0.9)", stroke: hexA(C_.db, 0.7), sw: 1, r: 2, alpha: a });
        D.text(g, r, x - 37, ry + 4, { px: 11, w: 750, color: C_.db, alpha: a });
        D.rect(g, x - 8, ry - 3, 44, 5, { color: hexA(C_.db, 0.75), r: 1, alpha: a });
      });
      if (off) H.chip(g, x, y - 88 * V.zs, "전원 꺼짐", C_.bad, { align: "center" });
      else if (p >= 0.61 && p < 0.67) H.chip(g, x, y - 88 * V.zs, "다시 켜도 그대로", C_.ok, { align: "center" });
    }
    // 박자 3: 서버는 죽어도 새로 뜬다.
    if (p > 0.79) {
      const [x, y] = F.pt(g, V, "s2", 1.2);
      if (dead) H.chip(g, x, y - 40 * V.zs, "서버 죽음", C_.bad, { align: "center" });
      else H.pop(g, x, y - 20 * V.zs, "새 서버", seg(p, 0.88, 1.02), C_.ok, { px: 14 });
    }
    // 추가 카드
    if (sv && p < 0.34) {
      const [x, y] = sv.mid;
      H.card(g, g.m ? g.G.x : x - 290, g.m ? y - 220 : y - 190, { k: seg(p, 0.05, 0.12), line: "중열", name: "서버", col: C_.server, rows: [["하는 일", "요청을 읽고 답을 만들어요"], ["죽으면", "다시 띄우면 돼요"]] });
    }
    if (db && p >= 0.34) {
      const [x, y] = db.mid;
      H.card(g, g.m ? g.G.x + g.G.w - 206 : x + 78, g.m ? y + 74 : y + 6, { k: seg(p, 0.4, 0.47), line: "본진", name: "데이터베이스", col: C_.db, rows: [["하는 일", "주문 · 재고를 디스크에 적어요"], ["죽으면", "데이터를 잃어요", true]] });
    }
    H.roster(g, p < 0.34 ? ["server"] : ["server", "db"], { now: p < 0.34 ? "server" : "db" });
    const sp = F.pt(g, V, "s2", 1.2);
    const dp = F.pt(g, V, "db", 1.12);
    const kp = F.pt(g, V, "db", 1.62);
    g.mark("server", sp[0], sp[1]);
    g.mark("db", dp[0], dp[1], { up: 116 });
    g.mark("king", kp[0], kp[1], { up: 100 });
  },
});
