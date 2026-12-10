/* s01 요청 한 통을 따라가요 — 화면 가운데에 주문 요청 알약 하나가 떠 있어요(프론트에서 막 보낸 것).
   두 번째 박자에 알약이 오른쪽 위로 올라가고, 왼쪽에서 cafe-api 폴더 트리가 한 줄씩 타자처럼 펼쳐지고,
   오른쪽에는 요청이 지나갈 층 일곱 개가 서류철로 위에서 아래로 쌓여요. 트리의 폴더 줄과 같은 색 서류철이 가는 선으로 이어져요.
   세 번째 박자에 알약이 서류철을 위에서 아래로 한 층씩 뚫고 내려가요. 지나는 층은 그 층 색으로 밝아지고,
   맨 아래 DB 통에 닿으면 통이 빛나요. */

function lay01(g) {
  const { G, m } = g;
  if (m) {
    const y0 = G.y + 200;
    return {
      m,
      req: { x: G.x + G.w / 2, y: G.y + G.h * 0.42, s: 1 },
      tree: { x: G.x + 2, y: y0, rowH: 22, px: 12.5, indent: 12 },
      col: { x: G.x + G.w - 118, w: 112, h: 42, gap: 10, y0 },
      db: { x: G.x + G.w - 62, y: G.y + G.h - 46 },
      top: y0 - 30,
    };
  }
  const y0 = G.y + 200;
  return {
    m,
    req: { x: G.x + G.w * 0.5, y: G.y + G.h * 0.42, s: 1.15 },
    tree: { x: G.x + 24, y: G.y + 150, rowH: 18.5, px: 13.5, indent: 18 },
    col: { x: G.x + G.w * 0.58, w: 292, h: 46, gap: 12, y0 },
    db: { x: G.x + G.w * 0.58 + 292 + 86, y: y0 + 6 * 58 + 23 },
    top: y0 - 36,
  };
}

/* 트리에서 보여 줄 줄. 데스크톱은 폴더마다 대표 파일 하나, 모바일은 폴더만(긴 파일 이름이 넘친다). */
const TREE01_D = TREE.filter((t) => !/^(compose\.yaml|KafkaConfig\.java|OrderResponse\.java|OrderStatus\.java|OrderCreatedEvent\.java|global\/|GlobalExceptionHandler\.java|OrderControllerTest\.java)$/.test(t.name));
const TREE01_M = TREE.filter((t) => (t.dir && t.name !== "global/") || /^(build\.gradle|application\.yml|CafeApplication\.java)$/.test(t.name)).map((t) => ({ ...t, name: t.name.replace("/com/example/cafe/", "/…/cafe/") }));

scene({
  id: "s01",
  len: 340,
  ...T("s01", [0, 0.3, 0.62]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay01(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.2) * 0.5 + 0.5;
    const uk = E.inOut(seg(p, 0.31, 0.4)); // 알약이 오른쪽 위로
    const tk = E.reveal(seg(p, 0.38, 0.52)); // 트리 펼침
    const fk = seg(p, 0.44, 0.6); // 서류철 쌓임
    const lk = seg(p, 0.52, 0.61); // 이음선
    const dk = E.inOut(seg(p, 0.64, 0.9)); // 알약이 내려감
    const bk = E.stamp(seg(p, 0.9, 0.96)); // DB에 닿음

    // 배경: 옅은 격자(밝기 70 아래)
    D.grid(g, 0.45);

    // ── 트리(왼쪽) ──
    const items = m ? TREE01_M : TREE01_D;
    const tree = tk > 0 ? W.tree(g, L.tree.x, L.tree.y, { items, k: tk, rowH: L.tree.rowH, px: L.tree.px, indent: L.tree.indent }) : null;

    // ── 층 서류철(오른쪽) ──
    LAYERS.forEach((ly, i) => {
      const a = clamp(fk * LAYERS.length - i);
      if (a <= 0) return;
      const y = L.col.y0 + i * (L.col.h + L.col.gap) - (1 - E.out(a)) * 26;
      // 알약이 지나는 층은 밝게
      const pass = dk > 0 ? clamp((dk * (LAYERS.length + 0.6) - i) * 1.6) : 0;
      const here = pass > 0 && pass < 1;
      const box = W.folder(g, L.col.x, y, L.col.w, L.col.h, ly.name, ly.c, { alpha: a * (0.72 + 0.28 * pass), glow: here ? 22 : pass >= 1 ? 8 : 0, sub: m ? "" : ly.sub, px: m ? 13 : 14, fill: tint(ly.c, 0.06 + 0.16 * pass) });
      // 트리의 폴더 줄 → 서류철 이음선
      const row = tree?.rows[ly.name];
      if (row && lk > 0 && !m) {
        const x1 = row.x + row.w + 10;
        const y1 = row.y + row.h / 2;
        const x2 = L.col.x - 2;
        const y2 = y + box.tab + (L.col.h - box.tab) / 2;
        D.poly(g, [[x1, y1], [lerp(x1, x2, 0.45), y1], [lerp(x1, x2, 0.55), y2], [x2, y2]], lk, { color: ly.c, w: 1.2, alpha: 0.55 * a, dash: [3, 5] });
      }
    });

    // ── DB 통(맨 아래) ──
    if (fk > 0.9) {
      W.db(g, L.db.x, L.db.y, "DB", { alpha: clamp((fk - 0.9) * 10), glow: 10 + 26 * bk, color: C_.db });
      if (!m) D.line(g, L.col.x + L.col.w / 2, L.col.y0 + 7 * 58 - 12 + 6, L.db.x - 50, L.db.y, { color: C_.db, w: 1.2, dash: [3, 5], alpha: 0.6 });
    }

    // ── 요청 알약: 가운데서 맥박 → 서류철 위로 → 층을 뚫고 내려감 ──
    const colX = L.col.x + L.col.w / 2;
    let rx = lerp(L.req.x, colX, uk);
    let ry = lerp(L.req.y, L.top, uk);
    let rs = lerp(L.req.s, m ? 0.8 : 0.92, uk);
    let text = m && uk > 0.5 ? REQ.menu : null;
    if (dk > 0) {
      const bottom = m ? L.db.y - 44 : L.col.y0 + 6 * 58 + 23;
      rx = m ? colX : lerp(colX, L.db.x, seg(dk, 0.88, 1));
      ry = lerp(L.top, bottom, dk);
      if (m) text = REQ.menu;
    }
    const half = W.reqHalf(g, rs, text);
    rx = clamp(rx, G.x + half, G.x + G.w - half);
    // 알약이 지나는 층 색으로 테두리를 물들인다
    let col = C_.row;
    if (dk > 0 && dk < 1) {
      const idx = Math.min(LAYERS.length - 1, Math.floor(dk * (LAYERS.length + 0.6)));
      col = LAYERS[idx].c;
    }
    if (bk > 0) col = C_.db;
    W.req(g, rx, ry, { s: rs, glow: 18 + 14 * pulse + 20 * bk, text, color: col });
    if (uk < 1) D.text(g, "프론트에서", L.req.x, L.req.y - (m ? 30 : 38), { px: m ? 13 : 15, w: 700, color: C_.ink3, align: "center", alpha: 1 - uk });

    /* 시선 자리 */
    g.mark("req", L.req.x, L.req.y);
    g.mark("tree", L.tree.x + (m ? 40 : 60), L.tree.y);
    g.mark("down", colX, L.top);
  },
});
