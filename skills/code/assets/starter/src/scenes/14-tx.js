/* s14 트랜잭션 — OrderService.create 코드 카드. 첫 박자에 @Transactional 줄에서 알약이 떠올라 카드 옆으로 내려가고,
   그 자리에서 큰 괄호가 재고 차감 · 주문 저장 두 줄을 감싸며 오른쪽에 두 상자(재고 차감 · 주문 저장)가 떠요.
   둘째 박자에 요청 알약이 첫 상자에 들어가 ✓, 둘째 상자에서 빨갛게 ✕. 그러자 첫 상자의 ✓가 빠져나가고 알약이 왔던 길로 되돌아가요(롤백).
   셋째 박자에 메서드 끝 } 줄에 「커밋」 도장이 찍히고, 알약이 두 상자를 모두 ✓로 지난 뒤 두 줄이 DB 통으로 날아가 확정돼요. */

const CODE14_D = [
  "@Transactional",
  "public OrderResponse create(",
  "    OrderCreateRequest req) {",
  "  stock.decrease(menu, req.qty());",
  "  Order order = orders.save(",
  "      Order.of(menu, req.qty()));",
  "  return OrderResponse.from(order);",
  "}",
];
const CODE14_M = [
  "@Transactional",
  "public OrderResponse create(",
  "    OrderCreateRequest req) {",
  "  stock.decrease(",
  "      menu, req.qty());",
  "  Order order = orders.save(",
  "      Order.of(menu, req.qty()));",
  "}",
];
/* 괄호가 감싸는 줄(재고 차감 · 주문 저장)과 끝 줄 */
const SPAN14_D = [3, 5];
const SPAN14_M = [3, 6];
const BOX14 = ["재고 차감", "주문 저장"];

function lay14(g) {
  const { G, m } = g;
  if (m) {
    const bw = Math.floor((G.w - 12) / 2);
    return {
      m,
      card: { x: G.x, y: G.y + 102, px: 13 },
      box: { w: bw, h: 44, y: G.y + 500, x1: G.x, x2: G.x + bw + 12 },
      db: { x: G.x + G.w / 2, y: G.y + 616 },
    };
  }
  return { m, card: { x: G.x, y: G.y + 200, px: 16 }, box: { w: 240, h: 48, gap: 200 } };
}

/** ✓ 표 */
function check14(g, x, y, k, col) {
  if (k <= 0) return;
  D.poly(
    g,
    [
      [x - 9, y],
      [x - 3, y + 7],
      [x + 10, y - 8],
    ],
    k,
    { color: col, w: 3, glow: 10 },
  );
}
/** ✕ 표 */
function cross14(g, x, y, k, col) {
  if (k <= 0) return;
  D.poly(
    g,
    [
      [x - 8, y - 8],
      [x + 8, y + 8],
    ],
    clamp(k * 2),
    { color: col, w: 3, glow: 10 },
  );
  D.poly(
    g,
    [
      [x + 8, y - 8],
      [x - 8, y + 8],
    ],
    clamp(k * 2 - 1),
    { color: col, w: 3, glow: 10 },
  );
}
/** 작업 상자. fill 0..1 왼쪽부터 차고, 색은 col. */
function box14(g, x, y, w, h, name, fill, col, o = {}) {
  D.rect(g, x, y, w, h, {
    color: "rgba(243,239,228,0.03)",
    stroke: col,
    sw: 1.6,
    r: 10,
    alpha: o.alpha ?? 1,
    glow: o.glow ?? 0,
  });
  if (fill > 0) D.rect(g, x + 2, y + 2, (w - 4) * fill, h - 4, { color: tint(col, 0.22), r: 8 });
  D.text(g, name, x + 16, y + h / 2 + 5, { px: g.m ? 14 : 15, w: 800, color: C_.ink });
}

scene({
  id: "s14",
  len: 330,
  ...T("s14", [0, 0.34, 0.67], [0.3, 0.32, 0.3]),
  draw(g, p, bi) {
    const { G, m } = g;
    const L = lay14(g);
    const rd = Engine.reduce;
    // ── 시간표 ──
    const a1 = seg(p, 0.11, 0.17); // 알약이 줄에서 떠오름
    const a2 = E.inOut(seg(p, 0.17, 0.24)); // 알약이 카드 옆 자리로
    const bk = E.out(seg(p, 0.22, 0.29)); // 괄호
    const xk = seg(p, 0.27, 0.33); // 상자 둘
    const r1 = E.inOut(seg(p, 0.45, 0.5)); // 요청이 첫 상자로
    const f1 = E.out(seg(p, 0.49, 0.53)); // 첫 상자 ✓
    const r2 = E.inOut(seg(p, 0.53, 0.57)); // 둘째 상자로
    const x2 = E.stamp(seg(p, 0.57, 0.6)); // 둘째 상자 ✕
    const rb = E.inOut(seg(p, 0.6, 0.66)); // 되감기
    const st = E.stamp(seg(p, 0.78, 0.83)); // 커밋 도장
    const c1 = E.inOut(seg(p, 0.83, 0.87)); // 첫 상자 ✓
    const c2 = E.inOut(seg(p, 0.87, 0.91)); // 둘째 상자 ✓
    const fl = E.inOut(seg(p, 0.91, 0.98)); // 두 줄이 DB로
    const hi = bi === 0 ? [0] : bi === 1 ? (m ? [3, 4, 5, 6] : [3, 4, 5]) : [7];

    D.grid(g, 0.45);

    // ── 코드 카드 ──
    const lines = m ? CODE14_M : CODE14_D;
    const cd = W.code(g, L.card.x, L.card.y, lines, {
      title: "OrderService.java",
      color: C_.svc,
      hi,
      px: L.card.px,
      dim: 0.42,
    });
    const [s0, s1] = m ? SPAN14_M : SPAN14_D;
    const top = cd.lines[s0].cy - 15;
    const bot = cd.lines[s1].cy + 15;

    // ── 상자 자리 ──
    let b1;
    let b2;
    let park; // @Transactional 알약이 머무는 자리
    let brace; // 괄호
    if (m) {
      b1 = { x: L.box.x1, y: L.box.y, w: L.box.w, h: L.box.h };
      b2 = { x: L.box.x2, y: L.box.y, w: L.box.w, h: L.box.h };
      park = { x: G.x + 78, y: L.box.y - 26 };
      brace = { x0: G.x + 2, x1: G.x + G.w - 2, y: L.box.y - 12 };
    } else {
      const bx = cd.x + cd.w + L.box.gap;
      b1 = { x: bx, y: cd.lines[3].cy - L.box.h / 2, w: L.box.w, h: L.box.h };
      b2 = {
        x: bx,
        y: (cd.lines[4].cy + cd.lines[5].cy) / 2 - L.box.h / 2,
        w: L.box.w,
        h: L.box.h,
      };
      park = { x: cd.x + cd.w + 112, y: bot + 34 };
      brace = { x: cd.x + cd.w + 36, top, bot };
    }
    const dbAt = m ? { x: L.db.x, y: L.db.y } : { x: b2.x + b2.w + 150 + 48, y: (b1.y + b2.y + b2.h) / 2 };

    // ── 괄호(한 묶음) ──
    if (bk > 0) {
      if (m) {
        const xm = lerp(brace.x0, brace.x1, bk);
        D.line(g, brace.x0, brace.y, xm, brace.y, { color: C_.svc, w: 2, alpha: 0.9 });
        D.line(g, brace.x0, brace.y, brace.x0, brace.y + 8, { color: C_.svc, w: 2 });
        if (bk >= 1) D.line(g, brace.x1, brace.y, brace.x1, brace.y + 8, { color: C_.svc, w: 2 });
      } else {
        const { x } = brace;
        D.poly(
          g,
          [
            [x + 12, top],
            [x, top],
            [x, bot],
            [x + 12, bot],
          ],
          bk,
          { color: C_.svc, w: 2.2, alpha: 0.95 },
        );
        D.line(g, x, (top + bot) / 2, x - 7, (top + bot) / 2, { color: C_.svc, w: 2.2, alpha: bk });
        // 괄호 → 상자 이음선
        if (xk > 0) {
          D.line(g, x + 12, (top + bot) / 2, b1.x - 10, (top + bot) / 2, {
            color: C_.svc,
            w: 1.2,
            dash: [3, 5],
            alpha: 0.5 * xk,
          });
        }
      }
    }

    // ── 상자 둘 ──
    // 상태: 둘째 박자(되감기) · 셋째 박자(둘 다 ✓)
    const fill1 = bi === 1 ? f1 * (1 - rb) : bi === 2 ? c1 : 0;
    const fill2 = bi === 2 ? c2 : 0;
    const bad2 = bi === 1 ? x2 * (1 - rb) : 0;
    const ok = C_.svc;
    [b1, b2].forEach((b, i) => {
      const a = clamp(xk * 2 - i);
      if (a <= 0) return;
      const fill = i === 0 ? fill1 : fill2;
      const col = i === 1 && bad2 > 0 ? C_.bad : ok;
      const sh = i === 1 && bad2 > 0 && bad2 < 1 ? D.shake(g, 3) : 0;
      box14(g, b.x + sh, b.y + (1 - E.out(a)) * 16, b.w, b.h, BOX14[i], i === 1 ? 0 : fill, col, {
        alpha: a,
        glow: fill > 0.5 || bad2 > 0.5 ? 14 : 0,
      });
      if (i === 1 && bad2 > 0)
        D.rect(g, b.x + 2, b.y + 2, b.w - 4, b.h - 4, { color: tint(C_.bad, 0.22 * bad2), r: 8 });
      const mx = b.x + b.w - 26;
      const my = b.y + b.h / 2;
      if (i === 0 && fill > 0) check14(g, mx, my, fill, ok);
      if (i === 1 && fill2 > 0) check14(g, mx, my, fill2, ok);
      if (i === 1 && bad2 > 0) cross14(g, mx, my, bad2, C_.bad);
    });

    // ── 되감기 화살표 · 롤백 ──
    if (bi === 1 && rb > 0) {
      const ax = m ? b1.x + b1.w / 2 : b2.x + b2.w + 28;
      const ay = m ? b1.y + b1.h + 26 : (b1.y + b2.y + b2.h) / 2;
      if (m)
        D.arrow(g, b2.x + 20, ay, lerp(b2.x + 20, b1.x + 30, rb), ay, {
          color: C_.amber,
          w: 2,
          head: 10,
        });
      else
        D.arrow(g, ax, b2.y + b2.h / 2, ax, lerp(b2.y + b2.h / 2, b1.y + b1.h / 2, rb), {
          color: C_.amber,
          w: 2,
          head: 10,
        });
      D.text(g, "롤백", m ? ax : ax + 14, m ? ay + 24 : (b1.y + b2.y + b2.h) / 2 + 5, {
        px: m ? 14 : 16,
        w: 900,
        color: C_.amber,
        align: m ? "center" : "left",
        alpha: seg(rb, 0.3, 0.8),
      });
    }

    // ── DB 통(셋째 박자) ──
    if (bi === 2) {
      W.db(g, dbAt.x, dbAt.y, "DB", { glow: 8 + 26 * seg(fl, 0.8, 1), color: C_.db });
      // 두 줄이 상자에서 DB로 날아간다
      if (fl > 0) {
        [b1, b2].forEach((b, i) => {
          const k = clamp(fl * 1.5 - i * 0.4);
          const sx = b.x + b.w / 2;
          const sy = b.y + b.h / 2;
          const ex = dbAt.x;
          const ey = dbAt.y - 8 + i * 12;
          const x = lerp(sx, ex, k);
          const y = lerp(sy, ey, k);
          const w = lerp(b.w - 20, m ? 56 : 76, k);
          D.rect(g, x - w / 2, y - 5, w, 10, {
            color: tint(C_.svc, 0.5),
            stroke: C_.svc,
            sw: 1,
            r: 5,
            alpha: k > 0 ? 1 : 0,
            glow: 10,
          });
        });
      }
    }

    // ── 요청 알약(둘째 · 셋째 박자) ──
    const start = m
      ? { x: b1.x + b1.w / 2, y: b1.y + b1.h / 2 }
      : { x: brace.x + 18 + W.reqHalf(g, 0.8, REQ.menu), y: cd.lines[3].cy };
    const c1p = { x: b1.x + b1.w / 2, y: b1.y + b1.h / 2 };
    const c2p = { x: b2.x + b2.w / 2, y: b2.y + b2.h / 2 };
    let rp = null;
    let ra = 1;
    if (bi === 1) {
      if (rb > 0) {
        rp = { x: lerp(c2p.x, start.x, rb), y: lerp(c2p.y, start.y, rb) };
        if (m) ra = 1 - rb;
      } else if (r2 > 0) rp = { x: lerp(c1p.x, c2p.x, r2), y: lerp(c1p.y, c2p.y, r2) };
      else rp = { x: lerp(start.x, c1p.x, r1), y: lerp(start.y, c1p.y, r1) };
      if (m && rb <= 0) ra = r1;
    } else if (bi === 2 && st > 0.5) {
      if (c2 > 0) rp = { x: lerp(c1p.x, c2p.x, c2), y: lerp(c1p.y, c2p.y, c2) };
      else rp = { x: lerp(start.x, c1p.x, c1), y: lerp(start.y, c1p.y, c1) };
      if (m) ra = c1;
      if (fl > 0) ra = 1 - fl;
    }
    if (rp && ra > 0)
      W.req(g, rp.x, rp.y, {
        s: 0.8,
        text: REQ.menu,
        glow: 16,
        alpha: ra,
        color: bad2 > 0 && rb <= 0 ? C_.bad : C_.row,
      });

    // ── @Transactional 알약: 줄에서 떠올라 카드 옆에 머문다 ──
    if (a1 > 0) {
      const l0 = cd.lines[0];
      const c = g.ctx;
      c.save();
      D.font(g, L.card.px, 800, MONO);
      const tw = c.measureText("@Transactional").width;
      c.restore();
      const from = { x: l0.x + tw / 2, y: l0.cy - 14 * E.out(a1) };
      const ax = lerp(from.x, park.x, a2);
      const ay = lerp(from.y, park.y, a2);
      W.anno(g, "@Transactional", ax, ay, C_.svc, {
        px: m ? 13 : 15,
        alpha: Math.min(1, a1 * 2),
        glow: 14,
      });
    }

    // ── 커밋 도장(셋째 박자, } 줄 옆) ──
    if (bi === 2 && st > 0) {
      const l7 = cd.lines[7];
      const sx = l7.x + 64;
      const sy = l7.cy;
      const c = g.ctx;
      c.save();
      c.translate(sx, sy);
      c.scale(0.6 + 0.4 * st, 0.6 + 0.4 * st);
      c.rotate(-0.08);
      D.rect(g, -30, -15, 60, 30, {
        stroke: C_.svc,
        sw: 2.2,
        r: 6,
        color: tint(C_.svc, 0.14),
        alpha: Math.min(1, st * 2),
        glow: 12,
      });
      D.text(g, "커밋", 0, 6, {
        px: 16,
        w: 900,
        color: C_.svc,
        align: "center",
        alpha: Math.min(1, st * 2),
      });
      c.restore();
        // 도장 → 상자로 가는 가는 선
      const k = seg(p, 0.82, 0.85);
      if (k > 0 && !m)
        D.poly(
          g,
          [
            [sx + 34, sy],
            [brace.x, sy],
            [brace.x, bot],
          ],
          k,
          { color: C_.svc, w: 1.2, dash: [3, 5], alpha: 0.55 },
        );
    }

    // ── 시선 자리 ──
    g.mark("tx", cd.lines[0].x + 20, cd.lines[0].cy);
    g.mark("rollback", b2.x + b2.w / 2, b2.y + b2.h / 2);
    g.mark("commit", cd.lines[7].x + 20, cd.lines[7].cy);
  },
});
