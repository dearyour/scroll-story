/* s13 서비스 — 두꺼운 service/ 방 안에 OrderService 카드가 있어요. create 메서드의 줄이 재고 확인 → 값 계산 → 저장 순서로 밝고,
   줄 끝에 그 이름이 붙어요. 위에는 얇은 controller/ 통로가 있어요.
   두 번째 박자에 주문 요청 알약이 얇은 통로를 비집고 내려와 방 안의 create 줄에 앉아요(컨트롤러는 넘기기만, 일은 서비스가).
   세 번째 박자에 `@Service` 알약이 카드에서 떠올라 「빈」 꼬리표를 달고 통로 옆 컨트롤러 카드의 `private final OrderService service;` 줄에 꽂혀요. */

const SVC13_D = [
  "@Service",
  "public class OrderService {",
  "  @Transactional",
  "  public OrderResponse create(",
  "      OrderCreateRequest req) {",
  "    Menu menu =",
  "      menus.findByName(req.menu());",
  "    stock.decrease(menu, req.qty());",
  "    Order order = orders.save(",
  "        Order.of(menu, req.qty()));",
  "  }",
];
const SVC13_M = [
  "@Service",
  "class OrderService {",
  " @Transactional",
  " OrderResponse create(",
  "   OrderCreateRequest req) {",
  "  Menu menu =",
  "   menus.findByName(req.menu());",
  "  stock.decrease(",
  "   menu, req.qty());",
  "  Order order = orders.save(",
  "   Order.of(",
  "    menu, req.qty()));",
];
/* 순서 라벨: [이름, 데스크톱 줄, 모바일 줄] — 밝는 순서대로 */
const STEPS13 = [
  ["재고 확인", 7, 7],
  ["값 계산", 9, 10],
  ["저장", 8, 9],
];
const CTRL13_D = ["private final OrderService service;"];
const CTRL13_M = ["OrderService service;"];
const LAND13 = { d: 3, m: 11 }; // 요청이 앉는 줄(데스크톱 create · 모바일은 메서드 끝, 위 글 자리를 비운다)

function mw13(g, s, px, wgt = 600) {
  const c = g.ctx;
  c.save();
  D.font(g, px, wgt, MONO);
  const w = c.measureText(s).width;
  c.restore();
  return w;
}
function codeW13(g, lines, px) {
  return Math.max(...lines.map((l) => mw13(g, l, px)), 60) + 32;
}

function lay13(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      px: 13,
      tube: { x: G.x + G.w / 2, y0: G.y, y1: G.y + 46, w: 40 },
      room: { x: G.x, y: G.y + 56, w: G.w, h: 404 },
      card: { x: G.x + 8, y: G.y + 78, w: G.w - 16 },
      ctrl: { x: G.x + 8, y: G.y + 6 },
    };
  }
  const px = 15;
  const cw = codeW13(g, SVC13_D, px);
  const tubeX = G.x + 600;
  return {
    m,
    px,
    tube: { x: tubeX, y0: G.y, y1: G.y + 94, w: 44 },
    room: { x: G.x, y: G.y + 95, w: G.w, h: G.h - 95 },
    card: { x: G.x + 30, y: G.y + 267, w: cw },
    ctrl: { x: tubeX + 40, y: G.y + 22 },
  };
}

scene({
  id: "s13",
  len: 330,
  ...T("s13", [0, 0.33, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay13(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.2) * 0.5 + 0.5;
    // 박자 1: 세 줄이 순서대로 밝고 라벨이 붙는다(첫 줄은 시작부터)
    const stk = STEPS13.map((_, i) => (i === 0 ? 1 : seg(p, 0.03 + i * 0.1, 0.11 + i * 0.1)));
    const ark = seg(p, 0.24, 0.3); // 순서 화살
    const dim2 = m ? seg(p, 0.29, 0.33) : 0; // 모바일: 박자 2부터 카드가 흐려진다
    // 박자 2: 요청이 통로를 비집고 내려와 create 줄에 앉는다
    const q1 = E.inOut(seg(p, 0.35, 0.41)); // 통로 속
    const q2 = E.inOut(seg(p, 0.41, 0.49)); // 방 안으로 · 카드 줄로
    const q3 = seg(p, 0.5, 0.56); // 줄이 밝음
    // 박자 3: @Service가 떠올라 빈이 되어 컨트롤러 줄에 꽂힌다
    const b1 = E.inOut(seg(p, 0.69, 0.76)); // 떠오름 + 「빈」
    const b2 = E.inOut(seg(p, 0.77, 0.86)); // 옆으로 · 위로
    const b3 = E.inOut(seg(p, 0.86, 0.93)); // 컨트롤러 줄에 꽂힘
    const b4 = seg(p, 0.93, 0.98);

    D.grid(g, 0.45);

    // ── 두꺼운 방 service/ ──
    const roomA = m ? 0.3 : 1;
    W.box(g, L.room.x, L.room.y, L.room.w, L.room.h, m ? "service/" : "", C_.svc, { sw: m ? 2 : 4, alpha: roomA, px: m ? 14 : 16, glow: q2 >= 1 && q3 < 1 ? 18 : 0 });
    if (!m) {
      D.text(g, "service/", L.room.x + L.room.w - 14, L.room.y + 26, { px: 16, w: 800, color: C_.svc, align: "right" });
      D.text(g, "두꺼운 방", L.room.x + L.room.w - 14, L.room.y + 48, { px: 14, w: 700, color: C_.svc, align: "right", alpha: 0.8 });
    }

    // ── 얇은 통로 controller/ ──
    const tube = L.tube;
    const tcol = C_.ctrl;
    D.rect(g, tube.x - tube.w / 2, tube.y0, tube.w, tube.y1 - tube.y0 + 6, { color: tint(tcol, 0.08), stroke: tcol, sw: 1.4, r: 6, alpha: m ? 0.9 : 1 });
    const tubeLabA = p >= 0.66 ? 1 - seg(p, 0.66, 0.7) : 1; // 박자 3에는 그 자리에 컨트롤러 카드가 온다
    if (m) D.text(g, "controller/", tube.x + tube.w / 2 + 10, tube.y0 + 26, { px: 14, w: 800, color: tcol, alpha: tubeLabA });
    else {
      D.text(g, "controller/", tube.x + tube.w / 2 + 12, tube.y0 + 28, { px: 16, w: 800, color: tcol, alpha: tubeLabA });
      D.text(g, "얇은 통로", tube.x + tube.w / 2 + 12, tube.y0 + 50, { px: 14, w: 700, color: C_.ink2, alpha: 0.85 * tubeLabA });
    }

    // ── OrderService 카드 ──
    const lines = m ? SVC13_M : SVC13_D;
    const land = m ? LAND13.m : LAND13.d;
    const hi = [];
    STEPS13.forEach(([, dl, ml], i) => {
      if (stk[i] > 0) hi.push(m ? ml : dl);
    });
    if (q2 >= 1) hi.push(land);
    if (p >= 0.66) hi.push(0);
    const cardA = m ? 1 - dim2 * 0.8 : 1;
    const card = W.code(g, L.card.x, L.card.y, lines, { title: "OrderService.java", color: C_.svc, px: L.px, w: m ? L.card.w : undefined, hi: hi.length ? hi : undefined, dim: 0.42, alpha: cardA });
    // 모바일: 흐려진 카드 위에 봐야 할 줄만 다시 밝게
    if (m && dim2 > 0) {
      const bright = p >= 0.66 ? [0] : q2 >= 1 ? [land] : [];
      for (const i of bright) {
        const ln = card.lines[i];
        D.rect(g, card.x + 6, ln.y, card.w - 12, ln.h, { color: tint(C_.svc, 0.12), r: 4 });
        D.text(g, lines[i], ln.x, ln.cy + L.px * 0.35, { px: L.px, w: i === 0 ? 800 : 600, fam: "mono", color: i === 0 ? C_.svc : C_.ink });
      }
    }

    // ── 순서 라벨: 줄 끝에 붙는다(데스크톱은 카드 오른쪽, 모바일은 줄 끝 바로 옆) ──
    const labAt = [];
    STEPS13.forEach(([name, dl, ml], i) => {
      const k = stk[i];
      const ln = card.lines[m ? ml : dl];
      const lx = m ? ln.x + ln.w + 14 : card.x + card.w + 22;
      labAt.push({ x: lx, y: ln.cy });
      if (k <= 0) return;
      const st = E.stamp(k);
      const a = Math.min(1, k * 2) * (m ? cardA : 1);
      if (!m) D.line(g, ln.x + ln.w + 6, ln.cy, lx - 6, ln.cy, { color: C_.svc, w: 1.2, alpha: 0.7 * a, dash: [3, 4] });
      D.text(g, name, lx, ln.cy + (m ? 4.5 : 5), { px: (m ? 13 : 15) * (0.8 + 0.2 * st), w: 800, color: C_.svc, alpha: a, glow: 10 * (1 - k) });
    });
    // 순서 화살: 재고 확인 → 값 계산 → 저장
    if (ark > 0 && !m) {
      const ax = labAt[0].x + mw13(g, "재고 확인", 15, 800) + 16;
      const pts = [[ax, labAt[0].y], [ax + 26, labAt[0].y], [ax + 26, labAt[1].y], [ax + 44, labAt[1].y], [ax + 44, labAt[2].y], [ax + 62, labAt[2].y]];
      D.poly(g, pts, ark, { color: C_.svc, w: 1.6, alpha: 0.8, dash: [4, 4] });
      if (ark >= 1) D.text(g, "순서", ax + 70, labAt[2].y + 5, { px: 14, w: 700, color: C_.ink2 });
    }

    // ── 박자 2: 요청 알약이 통로를 비집고 내려와 create 줄에 앉는다 ──
    const landLn = card.lines[land];
    const landAt = m ? { x: landLn.x + mw13(g, lines[land], L.px) + 60, y: landLn.cy } : { x: landLn.x + landLn.w + 90, y: landLn.cy };
    if (q1 > 0) {
      const sq = m ? 0.62 : 0.66; // 통로 안에서 작게
      let x = tube.x;
      let y = lerp(tube.y0 - 10, tube.y1 - 6, q1);
      let s = sq;
      let txt = REQ.menu;
      if (q2 > 0) {
        const kk = q2;
        const via = { x: tube.x, y: L.room.y + (m ? 30 : 60) };
        if (kk < 0.4) {
          const t = E.out(kk / 0.4);
          x = lerp(tube.x, via.x, t);
          y = lerp(tube.y1 - 6, via.y, t);
          s = lerp(sq, 1, t);
        } else {
          const t = (kk - 0.4) / 0.6;
          x = lerp(via.x, landAt.x, t);
          y = lerp(via.y, landAt.y, t);
          s = 1;
        }
        txt = m ? REQ.menu : s > 0.9 ? `${REQ.line}  ${REQ.menu}` : REQ.menu;
      }
      const half = W.reqHalf(g, s, txt);
      x = clamp(x, G.x + half + 2, G.x + G.w - half - 2);
      W.req(g, x, y, { s, text: txt, glow: 12 + 10 * pulse + 16 * q3 });
    }

    // ── 박자 3: @Service 알약이 떠올라 빈이 되어 컨트롤러 줄에 꽂힌다 ──
    const l0 = card.lines[0];
    const annoW = mw13(g, "@Service", L.px, 800);
    const anno0 = { x: l0.x + annoW / 2, y: l0.cy };
    let ctrlCard = null;
    const ctrlA = p >= 0.66 ? Math.min(1, b1 * 2) : 0;
    if (ctrlA > 0) {
      const cl = m ? CTRL13_M : CTRL13_D;
      ctrlCard = W.code(g, L.ctrl.x, L.ctrl.y, cl, { title: m ? undefined : "OrderController.java", color: C_.ctrl, px: L.px, alpha: ctrlA, hi: b3 >= 1 ? [0] : undefined, dim: 0.8 });
    }
    if (b1 > 0) {
      // 자리: 줄 위로 떠오름 → 방 위쪽을 지나 통로 아래로 → 컨트롤러 줄로
      const up = { x: anno0.x, y: anno0.y - (m ? 36 : 26) };
      const tgt = ctrlCard ? { x: ctrlCard.lines[0].x + mw13(g, m ? "" : "private final ", L.px) + mw13(g, "OrderService", L.px) / 2, y: ctrlCard.lines[0].cy } : up;
      const via = m ? { x: tube.x, y: L.room.y + 20 } : { x: tube.x, y: up.y }; // 데스크톱: 카드 위 글 자리 아래로 옆걸음한 뒤 통로로 오른다
      let x = lerp(anno0.x, up.x, b1);
      let y = lerp(anno0.y, up.y, b1);
      if (b2 > 0) {
        x = lerp(up.x, via.x, b2);
        y = lerp(up.y, via.y, b2);
      }
      if (b3 > 0) {
        const t = b3;
        if (m) {
          x = lerp(via.x, tgt.x, t);
          y = lerp(via.y, tgt.y, t);
        } else {
          // 통로 아래 → 통로 위(y) → 카드 줄
          const k1 = clamp(t / 0.6);
          const k2 = clamp((t - 0.6) / 0.4);
          x = lerp(via.x, tgt.x, k2);
          y = lerp(via.y, tube.y0 + 40, k1);
          if (k2 > 0) y = lerp(tube.y0 + 40, tgt.y, k2);
        }
      }
      const col = b3 >= 1 ? C_.ctrl : C_.svc;
      const glow = 12 + 10 * pulse + 20 * E.stamp(b4);
      W.anno(g, "@Service", x, y, col, { px: L.px, glow, alpha: b4 >= 1 ? 0 : 1 });
      // 꼬리표 「빈」: 떠오르면 붙어서 같이 간다
      if (b1 >= 1 && b4 < 1) {
        const tw = W.anno(g, "빈", x + annoW / 2 + 36, y - 2, C_.svc, { px: m ? 13 : 14, fill: tint(C_.svc, 0.22), glow: 8 });
        D.line(g, x + annoW / 2 + 12, y, x + annoW / 2 + 36 - tw / 2, y - 2, { color: C_.svc, w: 1.2 });
      }
      // 꽂힌 뒤: 컨트롤러 줄의 OrderService 낱말이 서비스 색으로 켜진다
      if (ctrlCard && b4 > 0) {
        const ln = ctrlCard.lines[0];
        const cl = m ? CTRL13_M[0] : CTRL13_D[0];
        const pre = m ? "" : "private final ";
        const wx = ln.x + mw13(g, pre, L.px);
        const ww = mw13(g, "OrderService", L.px);
        D.rect(g, wx - 4, ln.cy - L.px * 0.75 - 2, ww + 8, L.px * 1.5 + 4, { color: tint(C_.svc, 0.2), stroke: C_.svc, sw: 1.3, r: 5, alpha: b4, glow: 14 * E.stamp(b4) });
        D.text(g, "OrderService", wx, ln.cy + L.px * 0.35, { px: L.px, w: 800, fam: "mono", color: C_.svc, alpha: b4 });
        void cl;
      }
    }

    /* 시선 자리 */
    const s0 = card.lines[m ? STEPS13[0][2] : STEPS13[0][1]];
    g.mark("svc", m ? s0.x + s0.w + 8 : labAt[0].x + mw13(g, "재고 확인", 15, 800) + 4, s0.cy);
    g.mark("pass", tube.x, m ? (tube.y0 + tube.y1) / 2 : tube.y1 - 10);
    g.mark("anno", m ? anno0.x : l0.x + annoW + 2, anno0.y);
  },
});
