/* s16 관계 — 왼쪽 위 Order.java 카드(@ManyToOne 줄)에서 시작해요. 가운데에 주문 한 줄(주인공), 오른쪽에 점선 손님 상자.
   첫 박자: 주문에서 손님으로 선이 그어지고 @ManyToOne 알약이 코드 줄에서 떠올라 그 선 위에 앉아요. 주문이 둘 더 생겨 같은 손님 상자에 붙어요(여러 주문 → 손님 한 명).
   둘째 박자: 손님 상자는 점선(LAZY)이에요. 주문이 「꺼내 쓸 때」 손님을 건드리면 그제야 상자에서 DB로 쿼리 점이 내려갔다 올라오고 상자가 실선이 돼요.
   셋째 박자: 주문 셋이 목록 100줄로 길어지고, 줄마다 DB로 가는 가는 쿼리 선이 하나씩 쏟아져요. DB 위에 「목록 1번 + 손님 100번 = 101번」.
   넷째 박자: @Query join fetch 카드에서 「join fetch」 낱말이 떠올라 쿼리 선 다발 위에 앉으면 선이 하나로 합쳐지고 「쿼리 1번」. */

const CODE16_A = ["@ManyToOne(fetch = FetchType.LAZY)", "private Customer customer;"];
const CODE16_B_D = ['@Query("select o from Order o', '        join fetch o.customer")', "List<Order> findAllWithCustomer();"];
const CODE16_B_M = ['@Query("select o from Order o', '  join fetch o.customer")', "List<Order> findAllWithCustomer();"];
const N16 = 14; // 목록의 가는 줄 수(그림용. 숫자는 라벨 「100줄」만)

function lay16(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      cardA: { x: G.x, y: G.y + 112, px: 13 },
      cardB: { x: G.x, y: G.y + 112, px: 13 },
      rows: { x: G.x, y: G.y + 332, w: 140, h: 30, gap: 36, thin: 8, thinGap: 11, bottom: G.y + 478 },
      cust: { x: G.x + G.w - 120, y: G.y + 332, w: 120, h: 50 },
      db: { x: G.x + G.w - 60, y: G.y + 526 },
      pillAt: { x: G.x + G.w - 60, y: G.y + 402 },
      join: { x: G.x + 150, y: G.y + 540 },
    };
  }
  return {
    m,
    cardA: { x: G.x, y: G.y + 130, px: 16, title: "Order.java" },
    cardB: { x: G.x + 542, y: G.y + 446, px: 15, title: "OrderRepository.java" },
    rows: { x: G.x + 412, y: G.y + 146, w: 230, h: 34, gap: 40, thin: 10, thinGap: 14, bottom: G.y + 386 },
    cust: { x: G.x + 802, y: G.y + 128, w: 170, h: 66 },
    db: { x: G.x + 877, y: G.y + 356 },
    pillAt: { x: G.x + 712, y: G.y + 138 },
    join: { x: G.x + 760, y: G.y + 300 },
  };
}

/** 낱말 표(join fetch 같은 코드 낱말). (x, y) = 가운데. */
function chip16(g, s, x, y, col, o = {}) {
  const px = o.px ?? (g.m ? 13 : 15);
  const c = g.ctx;
  c.save();
  D.font(g, px, 800, MONO);
  const w = c.measureText(s).width + 28;
  c.restore();
  const h = px + 14;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: tint(col, 0.16), stroke: col, sw: 1.6, r: h / 2, alpha: o.alpha ?? 1, glow: o.glow ?? 10 });
  D.text(g, s, x, y + px * 0.36, { px, w: 800, fam: "mono", color: col, align: "center", alpha: o.alpha ?? 1 });
  return w;
}

scene({
  id: "s16",
  len: 430,
  ...T("s16", [0, 0.25, 0.5, 0.75]),
  draw(g, p, bi) {
    const { G, m } = g;
    const L = lay16(g);
    const rd = Engine.reduce;
    // ── 시간표 ──
    const l1 = E.out(seg(p, 0.08, 0.14)); // 주문 → 손님 선
    const a1 = E.inOut(seg(p, 0.14, 0.2)); // @ManyToOne 알약
    const r2 = seg(p, 0.19, 0.245); // 주문 둘 더
    const tap = E.stamp(seg(p, 0.33, 0.37)); // 꺼내 쓸 때
    const q1 = seg(p, 0.37, 0.44); // 쿼리 점 왕복
    const solid = E.out(seg(p, 0.44, 0.49)); // 실선
    const grow = E.out(seg(p, 0.58, 0.64)); // 목록이 길어짐
    const fire = seg(p, 0.64, 0.72); // 쿼리 선 쏟아짐
    const cnt = E.stamp(seg(p, 0.72, 0.745)); // 101번
    const jf = E.inOut(seg(p, 0.83, 0.88)); // join fetch 낱말
    const merge = E.inOut(seg(p, 0.88, 0.95)); // 선이 하나로
    const dbOn = bi >= 1;

    D.grid(g, 0.45);

    // ── 코드 카드 A(관계) · B(join fetch) ──
    let cdA = null;
    let cdB = null;
    if (!m || bi < 3) cdA = W.code(g, L.cardA.x, L.cardA.y, CODE16_A, { title: L.cardA.title, color: C_.domain, hi: [0], px: L.cardA.px, dim: 0.42, alpha: bi === 3 ? 0.5 : 1 });
    if (bi === 3) cdB = W.code(g, L.cardB.x, L.cardB.y, m ? CODE16_B_M : CODE16_B_D, { title: L.cardB.title, color: C_.repo, hi: [0, 1], px: L.cardB.px, dim: 0.42 });

    // ── 주문 줄들 ──
    const R = L.rows;
    const rowY = (i) => R.y + i * R.gap;
    const rowRight = R.x + R.w;
    D.text(g, bi >= 2 ? "목록 100줄" : "주문", R.x, R.y - 12, { px: m ? 13 : 15, w: 800, color: C_.row, alpha: bi >= 2 ? Math.min(1, 0.5 + grow) : 1 });
    const rowsN = bi === 0 ? 1 + Math.ceil(r2 * 2) : 3;
    for (let i = 0; i < rowsN; i++) {
      const a = i === 0 ? 1 : clamp(r2 * 2 - (i - 1));
      if (a <= 0) continue;
      const y = rowY(i);
      D.rect(g, R.x, y, R.w, R.h, { color: tint(C_.row, i === 0 ? 0.14 : 0.07), stroke: C_.row, sw: 1.3, r: 8, alpha: a, glow: i === 0 ? 10 : 0 });
      D.text(g, i === 0 ? REQ.menu : "주문", R.x + 12, y + R.h / 2 + 5, { px: m ? 13 : 14, w: 700, fam: "mono", color: C_.row, alpha: a * (i === 0 ? 1 : 0.8) });
    }
    // 목록이 길어짐(셋째 박자부터): 가는 줄들
    const thinY0 = rowY(3) + 2;
    const thinN = Math.floor((R.bottom - thinY0) / R.thinGap);
    if (bi >= 2 && grow > 0) {
      for (let j = 0; j < thinN; j++) {
        const a = clamp(grow * thinN * 1.2 - j);
        if (a <= 0) break;
        D.rect(g, R.x, thinY0 + j * R.thinGap, R.w, R.thin, { color: tint(C_.row, 0.08), stroke: C_.row, sw: 1, r: 4, alpha: a * 0.7 });
      }
    }

    // ── 손님 상자(점선 → 실선) ──
    const C = L.cust;
    const cx = C.x + C.w / 2;
    const cy = C.y + C.h / 2;
    const isSolid = bi >= 2 || solid >= 1;
    const sa = isSolid ? 1 : solid;
    D.rect(g, C.x, C.y, C.w, C.h, { color: tint(C_.domain, 0.04 + 0.1 * sa), stroke: C_.domain, sw: 1.6, r: 10, dash: sa >= 1 ? undefined : [6, 6], alpha: 0.55 + 0.45 * sa, glow: sa > 0 ? 16 * sa : 0 });
    D.text(g, "손님", C.x + 14, C.y + (bi === 1 && tap > 0 ? 22 : C.h / 2 + 5), { px: m ? 14 : 16, w: 800, color: C_.domain, alpha: 0.6 + 0.4 * sa });
    if (bi === 1 && tap > 0) D.text(g, "꺼내 쓸 때", C.x + 14, C.y + C.h - 12, { px: m ? 12 : 13, w: 700, color: C_.ink2, alpha: Math.min(1, tap) });
    if (bi === 1 && tap > 0) D.arrow(g, rowRight + 6, rowY(0) + R.h / 2, C.x - 6, cy - (m ? 0 : 6), { color: C_.row, w: 2, head: 10, alpha: Math.min(1, tap) });

    // ── 주문 → 손님 선(첫 박자) ──
    const lineA = (i, k, a) => {
      const y1 = rowY(i) + R.h / 2;
      const y2 = cy + (m ? 0 : (i - 1) * 8);
      D.poly(g, [[rowRight, y1], [lerp(rowRight, C.x, 0.4), y1], [lerp(rowRight, C.x, 0.6), y2], [C.x, y2]], k, { color: C_.domain, w: 1.6, alpha: a });
    };
    const ln0 = bi === 0 ? l1 : 1;
    if (ln0 > 0) lineA(0, ln0, 0.9);
    for (let i = 1; i < 3; i++) {
      const a = bi === 0 ? clamp(r2 * 2 - (i - 1)) : 1;
      if (a > 0) lineA(i, a, 0.6);
    }

    // ── @ManyToOne 알약: 코드 줄에서 떠올라 선 위에 앉는다 ──
    if (bi === 0 ? a1 > 0 : true) {
      const k = bi === 0 ? a1 : 1;
      let from = L.pillAt;
      if (cdA) {
        const c = g.ctx;
        c.save();
        D.font(g, L.cardA.px, 800, MONO);
        const tw = c.measureText("@ManyToOne(fetch = FetchType.LAZY)").width;
        c.restore();
        from = { x: cdA.lines[0].x + tw / 2, y: cdA.lines[0].cy };
      }
      const x = lerp(from.x, L.pillAt.x, k);
      const y = lerp(from.y, L.pillAt.y, k) - Math.sin(k * Math.PI) * (m ? 10 : 30);
      W.anno(g, "@ManyToOne", x, y, C_.domain, { px: m ? 13 : 14, glow: 12, alpha: Math.min(1, k * 3) * (bi === 3 ? 0.5 : 1) });
    }

    // ── DB 통 ──
    const DBp = L.db;
    const dbGlow = bi === 1 ? 10 + 22 * (q1 > 0 && q1 < 1 ? 1 : 0) : bi === 2 ? 10 + 26 * Math.min(1, fire * 2) : bi === 3 ? 10 + 16 * merge : 8;
    const dbCol = bi === 2 && fire > 0.5 ? C_.amber : bi === 3 && merge > 0.6 ? C_.ok : C_.db;
    if (dbOn) W.db(g, DBp.x, DBp.y, "DB", { glow: dbGlow, color: dbCol, alpha: 1 });
    const dbTop = { x: DBp.x, y: DBp.y - (m ? 30 : 40) };
    const dbIn = m ? { x: dbTop.x - 10, y: dbTop.y - 2 } : { x: DBp.x - 50, y: DBp.y - 6 }; // 쿼리 선이 모이는 곳

    // ── 둘째 박자: 손님 상자 → DB 쿼리 점 왕복 ──
    if (bi === 1 && q1 > 0 && q1 < 1) {
      const t = q1 < 0.5 ? E.inOut(q1 * 2) : 1 - E.inOut((q1 - 0.5) * 2);
      const x = lerp(cx, dbTop.x, t);
      const y = lerp(C.y + C.h, dbTop.y, t);
      D.line(g, cx, C.y + C.h, dbTop.x, dbTop.y, { color: C_.db, w: 1.2, dash: [3, 5], alpha: 0.6 });
      D.dot(g, x, y, m ? 5 : 6, { color: C_.db, glow: 16 });
    }
    if (bi === 1 && solid > 0) D.text(g, "쿼리 1번", cx, m ? dbTop.y - 12 : C.y + C.h + 26, { px: m ? 13 : 14, w: 800, color: C_.db, align: "center", alpha: solid });

    // ── 셋째 박자: 줄마다 쿼리 선이 DB로 쏟아진다 · 넷째 박자: 하나로 합쳐진다 ──
    if (bi >= 2) {
      const srcs = [];
      for (let i = 0; i < 3; i++) srcs.push(rowY(i) + R.h / 2);
      for (let j = 0; j < thinN; j++) srcs.push(thinY0 + j * R.thinGap + R.thin / 2);
      const total = srcs.length;
      const thinA = bi === 3 ? 1 - merge : 1;
      srcs.forEach((y, i) => {
        const k = bi === 2 ? clamp(fire * (total + 2) - i) : 1;
        if (k <= 0 || thinA <= 0) return;
        D.poly(g, [[rowRight, y], [dbIn.x, dbIn.y]], k, { color: C_.amber, w: 1, alpha: 0.42 * thinA });
      });
      // 목록 한 번 읽는 선(굵은 선 하나)
      const mainA = bi === 2 ? clamp(fire * 6) : 1;
      if (mainA > 0 && bi === 2) D.poly(g, [[rowRight, srcs[1]], [dbIn.x, dbIn.y]], 1, { color: C_.db, w: 2.2, alpha: 0.8 * mainA });
      if (bi === 3) D.poly(g, [[rowRight, srcs[1]], [dbIn.x, dbIn.y]], 1, { color: merge > 0.6 ? C_.ok : C_.db, w: 2.2 + 3 * merge, alpha: 0.9, glow: 10 * merge });
      // 셈 라벨
      const lx = m ? DBp.x : DBp.x + 48;
      const ly = m ? DBp.y + 88 : DBp.y - 62;
      const al = m ? "center" : "right";
      if (bi === 2 && cnt > 0) {
        D.text(g, "목록 1번 + 손님 100번", lx, ly - 18, { px: m ? 12 : 13, w: 700, color: C_.ink2, align: al, alpha: Math.min(1, cnt) });
        D.text(g, "쿼리 101번", lx, ly + 4, { px: (m ? 15 : 18) * (0.8 + 0.2 * cnt), w: 900, color: C_.amber, align: al, alpha: Math.min(1, cnt), glow: 10 });
      }
      if (bi === 3) {
        const one = seg(merge, 0.5, 1);
        if (one < 1) D.text(g, "쿼리 101번", lx, ly + 4, { px: m ? 15 : 18, w: 900, color: C_.amber, align: al, alpha: 1 - one });
        if (one > 0) D.text(g, "쿼리 1번", lx, ly + 4, { px: (m ? 15 : 18) * (0.8 + 0.2 * one), w: 900, color: C_.ok, align: al, alpha: one, glow: 12 });
      }
    }

    // ── 넷째 박자: join fetch 낱말이 카드에서 떠올라 선 다발 위에 앉는다 ──
    if (bi === 3 && cdB && jf > 0) {
      const c = g.ctx;
      c.save();
      D.font(g, L.cardB.px, 600, MONO);
      const pre = c.measureText(m ? "  " : "        ").width;
      const tw = c.measureText("join fetch").width;
      c.restore();
      const from = { x: cdB.lines[1].x + pre + tw / 2, y: cdB.lines[1].cy };
      const to = L.join;
      const x = lerp(from.x, to.x, jf);
      const y = lerp(from.y, to.y, jf) - Math.sin(jf * Math.PI) * (m ? 16 : 40);
      chip16(g, "join fetch", x, y, C_.repo, { alpha: Math.min(1, jf * 3), glow: 14 });
    }
    void rd;

    // ── 시선 자리 ──
    const pinA = cdA ? { x: cdA.lines[0].x + 20, y: cdA.lines[0].cy } : { x: L.cardA.x + 36, y: L.cardA.y + 28 };
    const pinB = cdB ? { x: cdB.lines[0].x + 20, y: cdB.lines[0].cy } : { x: L.cardB.x + 36, y: L.cardB.y + (m ? 28 : 58) };
    g.mark("many", pinA.x, pinA.y);
    g.mark("lazy", cx, cy);
    g.mark("nplus", m ? R.x + 10 : DBp.x, m ? R.y + 10 : DBp.y);
    g.mark("fetch", pinB.x, pinB.y);
  },
});
