/* s09 중간 보스 · 느린 쿼리 — 1,000만 줄을 처음부터 끝까지 읽는 쿼리가 연결을 붙잡는다. 인덱스로 서너 번 만에 찾는다. */
const ATS = [0, 0.25, 0.5, 0.75];
const FOCUS = [["db"], ["db"], [], []]; // 모바일에서 박자마다 밝게 둘 병력
const CAM = { desk: [[9.5, 3.6, 1.36, 0.3, 0.66]], mob: [[9.9, 2.3, 1.0, 0.5, 0.88]] };
const ROWS = 14;
const TARGET = 9; // 찾는 줄
scene({
  id: "s09",
  len: 400,
  safeTop: 64,
  ...T("s09", ATS),
  draw(g, p, bi) {
    const alarm = 0.35 * (1 - seg(p, 0.8, 0.9));
    const V = F.stage(g, p, ATS, CAM, { lit: ["본진"], alarm });
    const G = g.G;
    const Db = F.s(g, "db");
    const S2 = F.s(g, "s2");
    const indexed = seg(p, 0.5, 0.58);
    const done = seg(p, 0.9, 0.96);
    const IN = F.path(g, [[Db[0] - 5, Db[1]], [Db[0] - 2.3, Db[1]]], 0.6);
    F.lane(V, IN, { lit: true });
    const A = F.army(g, V, { db: { crown: 1, hot: (0.5 + 0.5 * seg(p, 0.27, 0.4)) * (1 - seg(p, 0.86, 0.92)) } }, FOCUS[bi] ?? undefined);
    const dp = F.pt(g, V, "db", 1.12);

    // 연결 구멍: 데이터베이스 앞에 늘어선 소켓. 느린 쿼리가 붙잡으면 보라색.
    const NS = g.m ? 6 : 8;
    const held = p < 0.25 ? 1 : Math.round(lerp(1, NS, seg(p, 0.27, 0.42)));
    const free = done > 0 ? NS : 0;
    let sock0 = null;
    for (let i = 0; i < NS; i++) {
      const sv = Db[1] + (i - (NS - 1) / 2) * 0.42;
      const su = Db[0] - 1.95;
      const isHeld = i < held && free === 0;
      const col = isHeld ? C_.ext : C_.ok;
      I.disc(V, su, sv, 0.03, 0.15, isHeld ? hexA(col, 0.85) : shade(col, 0.2), { stroke: col, sw: 1.4 * V.zs, glow: isHeld ? 8 : 0, glowCol: col, n: 12 });
      if (i === Math.floor(NS / 2)) sock0 = V.P(su, sv, 0.03);
    }
    const [lx, ly] = V.P(Db[0] - 1.95, Db[1] + ((NS - 1) / 2) * 0.42 + 0.5, 0.03);
    D.text(g, "연결", lx, ly + 14, { px: 11.5, w: 750, color: C_.ink2, align: "center", stroke: 3 });
    g.mark("pool", sock0[0], sock0[1], { up: 96 });
    // 밀려 있는 요청
    const wait = F.pile(IN, { n: 9, ph: lerp(0.5, 9, seg(p, 0.27, 0.46)), gap: 0.5, stop: I.len(IN) - 0.05, pack: 0.3 });
    for (const it of wait) {
      if (done > 0 && it.i < 9) {
        const q = I.at(IN, it.d + done * 3);
        if (it.d + done * 3 < I.len(IN) + 0.3) U.orb(V, q, { shape: "dot", col: C_.ok, alpha: 1 - done });
        continue;
      }
      if (p >= 0.25) U.orb(V, it.q, { shape: "dot", col: it.stuck ? C_.warn : C_.read });
    }
    if (p > 0.4 && p < 0.5) H.chip(g, sock0[0], sock0[1] - 30 * V.zs, "연결이 다 찼어요", C_.bad, { align: "center", alpha: seg(p, 0.4, 0.44) });

    // 주문 표(홀로그램 패널)
    const pw = g.m ? G.w : 330;
    const phh = g.m ? 214 : 372;
    const px = g.m ? G.x : G.x + G.w - pw - 6;
    const py = g.m ? g.B.bottom + 8 : G.y + 74;
    const pa = g.m ? 1 - seg(p, 0.22, 0.25) * (1 - seg(p, 0.47, 0.5)) : 1; // 모바일: 연결 박자에서는 표를 접는다
    fixOn(g);
    g.ctx.globalAlpha *= pa;
    H.panel(g, px, py, pw, phh, C_.db, { fill: "rgba(6,10,22,0.86)", alpha: pa > 0.3 ? 1 : 0 });
    D.text(g, "주문", px + 14, py + 24, { px: 13, w: 850, color: C_.db });
    D.text(g, "1,000만 줄", px + pw - 14, py + 24, { px: 12.5, w: 750, fam: "mono", color: C_.ink2, align: "right" });
    D.line(g, px + 12, py + 34, px + pw - 12, py + 34, { color: hexA(C_.db, 0.4), w: 1 });
    const treeH = (g.m ? 86 : 122) * indexed;
    const ry0 = py + 46 + treeH;
    const rh = (py + phh - 14 - ry0) / ROWS;
    const scan = seg(p, 0.02, 0.24) * ROWS; // 훑는 머리(줄 번호)
    const rowY = (i) => ry0 + rh * (i + 0.5);
    for (let i = 0; i < ROWS; i++) {
      const y = rowY(i);
      const seen = indexed <= 0 && i < scan;
      const hit = p > 0.86 && i === TARGET;
      const wv = 0.35 + ((hash(i * 7 + 2) % 100) / 100) * 0.5;
      D.rect(g, px + 14, y - rh * 0.28, 34, rh * 0.56, { color: hit ? C_.ok : seen ? hexA(C_.ext, 0.7) : "rgba(255,255,255,0.12)", r: 1 });
      D.rect(g, px + 54, y - rh * 0.28, (pw - 82) * wv, rh * 0.56, { color: hit ? hexA(C_.ok, 0.7) : seen ? hexA(C_.ext, 0.35) : "rgba(255,255,255,0.07)", r: 1 });
    }
    D.text(g, "손님 번호", px + 14, ry0 - 4, { px: 9.5, w: 700, color: C_.ink3, alpha: 1 - indexed });
    // 훑는 선
    const scanY = ry0 + rh * clamp(scan, 0.5, ROWS);
    if (p < 0.5) {
      D.line(g, px + 8, scanY, px + pw - 8, scanY, { color: C_.ext, w: 2, glow: 10, alpha: 1 - seg(p, 0.46, 0.5) });
      const tk = seg(p, 0.02, 0.24);
      D.text(g, tk >= 1 ? "5초" : "읽는 중", px + pw - 14, py + phh + 18, { px: 13, w: 800, color: C_.ext, align: "right", alpha: 1 - seg(p, 0.46, 0.5) });
      if (tk >= 1) H.eg(g, px + pw - 48, py + phh + 18, { align: "right", alpha: 1 - seg(p, 0.46, 0.5) });
    }
    g.mark("scan", px, g.m ? py : Math.min(scanY, py + phh * 0.3), { fixed: true });
    // 인덱스 나무
    const tx = px + pw / 2;
    const ty = py + 52;
    const lv = [[[tx, ty]], [], []];
    for (let i = 0; i < 3; i++) lv[1].push([tx + (i - 1) * pw * 0.28, ty + (g.m ? 30 : 44)]);
    for (let i = 0; i < 9; i++) lv[2].push([tx + (i - 4) * pw * 0.098, ty + (g.m ? 60 : 88)]);
    const path = [lv[0][0], lv[1][1], lv[2][5]]; // 뿌리 → 가운데 → 여섯째 잎
    const hop = seg(p, 0.78, 0.88) * 4; // 짚은 횟수
    if (indexed > 0) {
      for (let i = 0; i < 3; i++) D.line(g, tx, ty, lv[1][i][0], lv[1][i][1], { color: hexA(C_.index, 0.5), w: 1, alpha: indexed });
      for (let i = 0; i < 9; i++) D.line(g, lv[1][Math.floor(i / 3)][0], lv[1][Math.floor(i / 3)][1], lv[2][i][0], lv[2][i][1], { color: hexA(C_.index, 0.5), w: 1, alpha: clamp(indexed * 2 - 0.6) });
      lv.forEach((nodes, d) => nodes.forEach((n, i) => {
        const onPath = path[d] === n && hop > d;
        D.rect(g, n[0] - (d === 2 ? 9 : 14), n[1] - 6, d === 2 ? 18 : 28, 12, { color: onPath ? C_.ok : shade(C_.index, 0.3), stroke: onPath ? C_.ok : C_.index, sw: 1, r: 2, alpha: clamp(indexed * 2 - d * 0.5), glow: onPath ? 10 : 0 });
      }));
      if (hop > 0) {
        const chain = [...path, [px + 30, rowY(TARGET)]];
        for (let i = 0; i < 3; i++) if (hop > i + 1) D.line(g, chain[i][0], chain[i][1], chain[i + 1][0], chain[i + 1][1], { color: C_.ok, w: 2, glow: 8, alpha: clamp(hop - i - 1) });
      }
      D.text(g, "인덱스 · 손님 번호 순", px + 14, ry0 - 6, { px: 10.5, w: 750, color: C_.index, alpha: indexed });
    }
    g.mark("index", px, g.m ? py : ty + 30, { fixed: true });
    g.mark("found", px, g.m ? py : rowY(TARGET), { fixed: true });
    if (p > 0.86) {
      D.text(g, "5ms", px + pw - 14, py + phh + 20, { px: 18, w: 800, fam: "disp", color: C_.ok, align: "right", alpha: seg(p, 0.86, 0.9), glow: 8 });
      H.eg(g, px + pw - 70, py + phh + 18, { align: "right", alpha: seg(p, 0.86, 0.9) });
    }
    fixOff(g);
    if (p >= 0.5 && p < 0.75) H.card(g, g.m ? G.x : px - 250, g.m ? py + phh + 10 : py + phh - 96, { k: seg(p, 0.56, 0.62), badge: "강화", line: "본진", name: "인덱스", col: C_.index, rows: [["하는 일", "정렬해 둔 찾아보기"], ["값", "쓰기가 조금 느려져요"]] });

    // 느린 쿼리(보스) — 데이터베이스 위에 떠서 표를 훑는다.
    const bx = dp[0];
    const by = dp[1] - (g.m ? 62 : 80);
    U.boss(g, bx, by, g.m ? 22 : 28, { glyph: "slow", col: C_.ext, dead: done });
    if (p < 0.5 && !g.m) D.line(g, bx + 24, by, px + 8, scanY, { color: hexA(C_.ext, 0.5), w: 1.2, dash: [4, 5], alpha: 1 - seg(p, 0.46, 0.5) });
    H.bossBar(g, { kind: "mid", name: "느린 쿼리", glyph: "slow", hp: 1 - indexed * 0.4 - seg(p, 0.8, 0.9) * 0.6, weak: "인덱스", weakK: seg(p, 0.5, 0.58) });
    H.stamp(g, g.m ? G.x + G.w * 0.72 : dp[0] + 20, g.m ? dp[1] - 96 : dp[1] - 150, "클리어", seg(p, 0.94, 0.995), C_.ok);
    H.roster(g, ["server", "db", "lb", "store", "cdn", "cache"], { base: 1 - seg(p, 0.27, 0.46) * 0.5 + done * 0.5 });
  },
});
