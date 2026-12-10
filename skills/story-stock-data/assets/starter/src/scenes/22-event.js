/* s22 이벤트 — 응답 시계 두 줄. 윗줄(알림까지 보내고 답하면): 요청 알약이 저장 → 알림 보내기를 다 지나서야 멀리서 201이 찍히고,
   그 아래 「응답」 자가 길게 늘어나요. 아랫줄(저장만 하고): 저장이 끝난 자리에서 이벤트 한 통이 떨어져 카프카 토픽 order.created 칸에
   들어가고, 201이 바로 찍혀 프론트로 돌아가요(자가 짧아요). 마지막 박자에 OrderService 코드 카드가 켜지고 kafka.send 줄이 밝아지면
   그 줄의 "order.created" 글자가 떠올라 토픽 칸 이름 자리로 날아가 붙어요. */

function lay22(g) {
  const { G, m } = g;
  if (m) {
    const x0 = G.x + 112;
    const x1 = G.x + G.w - 16;
    const L = x1 - x0;
    return { m, x0, x1, L, rowA: G.y + 47, rowB: G.y + 237, xS: x0 + 0.2 * L, xA: x0 + 0.56 * L, topic: { x: x0 + 0.2 * L - 40, y: G.y + 278, w: 200, h: 56, env: 40, name: 62 }, card: { x: G.x, y: G.y + G.h - 106 }, front: G.x };
  }
  const x0 = G.x + 130;
  const x1 = G.x + G.w - 70;
  const L = x1 - x0;
  const xS = x0 + 0.2 * L;
  return { m, x0, x1, L, rowA: G.y + 66, rowB: G.y + 262, xS, xA: x0 + 0.78 * L, topic: { x: xS - 46, y: G.y + 332, w: 250, h: 68, env: 46, name: 72 }, card: { x: G.x, y: G.y + G.h - 148 }, front: G.x + 6 };
}

const CODE22_D = ["Order order = orders.save(", "    Order.of(menu, req.qty()));", 'kafka.send("order.created",', "    new OrderCreatedEvent(order.getId()));"];
const CODE22_M = ['kafka.send("order.created",', "  new OrderCreatedEvent(", "    order.getId()));"];

/** 이벤트 한 통(편지 봉투). (x, y) = 가운데. */
function env22(g, x, y, s, o = {}) {
  const w = 30 * s;
  const h = 20 * s;
  const a = o.alpha ?? 1;
  const col = o.color ?? C_.kafka;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: tint(col, 0.22), stroke: col, sw: 1.5, r: 3, alpha: a, glow: o.glow ?? 10 });
  D.poly(g, [[x - w / 2, y - h / 2], [x, y + h * 0.15], [x + w / 2, y - h / 2]], 1, { color: col, w: 1.4, alpha: a });
  if (o.label) D.text(g, o.label, x + w / 2 + 8, y + 5, { px: g.m ? 13 : 14, w: 700, color: col, alpha: a });
}

scene({
  id: "s22",
  len: 330,
  ...T("s22", [0, 0.33, 0.66]),
  draw(g, p) {
    const { m } = g;
    const L = lay22(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.4) * 0.5 + 0.5;
    const trackC = C_.ink3;
    const segPx = m ? 13 : 14;

    // ── 시간표 ──
    const a1 = E.inOut(seg(p, 0.1, 0.26)); // 윗줄: 알약이 저장 → 알림 보내기를 지나 201 자리까지
    const s1 = E.stamp(seg(p, 0.26, 0.3)); // 윗줄 201
    const r1 = E.reveal(seg(p, 0.27, 0.32)); // 윗줄 응답 자
    const bIn = seg(p, 0.28, 0.33); // 아랫줄 뼈대
    const a2 = E.inOut(seg(p, 0.43, 0.5)); // 아랫줄: 알약이 저장까지
    const dk = E.inOut(seg(p, 0.5, 0.57)); // 이벤트 한 통이 토픽 칸으로
    const s2 = E.stamp(seg(p, 0.57, 0.6)); // 아랫줄 201
    const back = E.inOut(seg(p, 0.6, 0.645)); // 201이 프론트로
    const r2 = E.reveal(seg(p, 0.58, 0.63)); // 아랫줄 응답 자
    const cIn = seg(p, 0.62, 0.66); // 코드 카드
    const hiOn = p >= 0.66;
    const fly = E.inOut(seg(p, 0.78, 0.9)); // "order.created" 글자가 토픽으로
    const land = E.stamp(seg(p, 0.9, 0.95));

    D.grid(g, 0.45);

    const pillS = m ? 1 : 0.8;
    const pillText = REQ.menu;
    const half = W.reqHalf(g, pillS, pillText);
    L.xB = L.xS + half + (m ? 22 : 30);
    // ── 윗줄: 알림까지 보내고 답하면 ──
    const yA = L.rowA;
    D.text(g, "프론트", L.front, yA + 5, { px: segPx, w: 700, color: C_.ink3 });
    D.line(g, L.x0, yA, L.x1, yA, { color: trackC, w: 1.2, alpha: 0.5, dash: [4, 6] });
    // 지난 만큼 색 띠: 저장(DB 파랑) → 알림 보내기(장미)
    const headA = lerp(L.x0, L.xA, a1);
    if (headA > L.x0) {
      D.line(g, L.x0, yA, Math.min(headA, L.xS), yA, { color: C_.db, w: 6, glow: 8 });
      if (headA > L.xS) D.line(g, L.xS, yA, headA, yA, { color: C_.kafka, w: 6, glow: 8 });
    }
    const labY = yA - 14;
    D.text(g, "저장", (L.x0 + L.xS) / 2, labY, { px: segPx, w: 800, color: C_.db, align: "center", alpha: 0.35 + 0.65 * clamp(a1 * 5) });
    D.text(g, "알림 보내기", (L.xS + L.xA) / 2, labY, { px: segPx, w: 800, color: C_.kafka, align: "center", alpha: 0.35 + 0.65 * clamp((a1 - 0.2) * 5) });
    if (s1 > 0) W.anno(g, "201", L.xA + half + (m ? 20 : 34), yA, C_.ok, { px: (m ? 13 : 15) * (0.6 + 0.4 * Math.min(1, s1)), alpha: Math.min(1, s1 * 2), glow: 14 });
    if (r1 > 0) {
      const ry = yA + (m ? 20 : 24);
      const rx1 = lerp(L.x0, L.xA, r1);
      D.line(g, L.x0, ry, rx1, ry, { color: C_.ink2, w: 1.5 });
      D.line(g, L.x0, ry - 5, L.x0, ry + 5, { color: C_.ink2, w: 1.5 });
      D.line(g, rx1, ry - 5, rx1, ry + 5, { color: C_.ink2, w: 1.5 });
      D.text(g, "응답", rx1 + 10, ry + 5, { px: segPx, w: 700, color: C_.ink2, alpha: seg(r1, 0.6, 1) });
    }
    // 요청 알약(윗줄). 아랫줄이 시작되면 아랫줄로 옮겨 간다.
    if (p < 0.33) {
      const col = a1 >= 1 ? C_.ok : headA > L.xS ? C_.kafka : headA > L.x0 ? C_.db : C_.row;
      W.req(g, headA, yA, { s: pillS, text: pillText, color: col, glow: 14 + 10 * pulse });
    } else W.req(g, L.xA, yA, { s: pillS, text: pillText, color: C_.ok, alpha: 0.35, glow: 0 });

    // ── 아랫줄: 저장만 하고 바로 ──
    if (bIn > 0) {
      const yB = L.rowB;
      const ab = Math.min(1, bIn * 1.2);
      D.text(g, "프론트", L.front, yB + 5, { px: segPx, w: 700, color: C_.ink3, alpha: ab });
      D.line(g, L.x0, yB, L.x1, yB, { color: trackC, w: 1.2, alpha: 0.5 * ab, dash: [4, 6] });
      const headB = lerp(L.x0, L.xS, a2);
      if (headB > L.x0) D.line(g, L.x0, yB, headB, yB, { color: C_.db, w: 6, glow: 8 });
      D.text(g, "저장", (L.x0 + L.xS) / 2, yB - 14, { px: segPx, w: 800, color: C_.db, align: "center", alpha: ab * (0.35 + 0.65 * clamp(a2 * 5)) });
      // 카프카 토픽 칸
      const T2 = L.topic;
      W.box(g, T2.x, T2.y, T2.w, T2.h, "카프카", C_.kafka, { alpha: ab, px: segPx, glow: dk >= 1 ? 10 + 16 * land : 0 });
      const slotY = T2.y + T2.h - (m ? 18 : 22);
      D.rect(g, T2.x + 12, slotY - 12, T2.w - 24, 24, { stroke: tint(C_.kafka, 0.5), sw: 1, r: 4, dash: [3, 4], alpha: ab });
      // 이벤트 한 통이 저장 끝에서 떨어져 칸으로 들어간다
      if (a2 > 0.5 || dk > 0) {
        const ex = T2.x + T2.env;
        const ey = lerp(yB + (m ? 16 : 20), slotY, dk);
        env22(g, ex, ey, m ? 0.9 : 1, { alpha: clamp((a2 - 0.5) * 4), label: dk < 1 ? "이벤트" : "", glow: 10 + 12 * land });
      }
      // 토픽 이름: 글자가 날아와 붙으면(fly ≥ 1) 밝아진다
      const nameA = ab * (0.55 + 0.45 * (fly >= 1 ? 1 : 0));
      D.text(g, "order.created", T2.x + T2.name, slotY + 5, { px: m ? 13 : 15, w: 800, fam: "mono", color: C_.kafka, alpha: nameA, glow: fly >= 1 ? 10 + 10 * land : 0 });
      // 201이 바로 찍혀 프론트로 돌아간다
      if (s2 > 0) {
        const sx = lerp(L.xB, L.front + (m ? 34 : 44), back);
        W.anno(g, "201", sx, yB + (back > 0 ? -(m ? 30 : 34) * E.out(back) : 0), C_.ok, { px: (m ? 13 : 15) * (0.6 + 0.4 * Math.min(1, s2)), alpha: Math.min(1, s2 * 2), glow: 14 });
      }
      if (r2 > 0) {
        const ry = yB + (m ? 20 : 24);
        const rx1 = lerp(L.x0, L.xB, r2);
        D.line(g, L.x0, ry, rx1, ry, { color: C_.ink2, w: 1.5 });
        D.line(g, L.x0, ry - 5, L.x0, ry + 5, { color: C_.ink2, w: 1.5 });
        D.line(g, rx1, ry - 5, rx1, ry + 5, { color: C_.ink2, w: 1.5 });
        D.text(g, "응답", rx1 + 10, ry + 5, { px: segPx, w: 700, color: C_.ink2, alpha: seg(r2, 0.6, 1) });
      }
      if (p >= 0.33) {
        const col = a2 >= 1 ? C_.ok : headB > L.x0 ? C_.db : C_.row;
        W.req(g, headB, yB, { s: pillS, text: pillText, color: col, glow: 14 + 10 * pulse, alpha: ab });
      }
    }

    // ── 코드 카드: kafka.send 한 줄 ──
    let lineX = L.card.x + 16;
    let lineY = L.card.y + 60;
    if (cIn > 0) {
      const lines = m ? CODE22_M : CODE22_D;
      const hi = hiOn ? (m ? [0, 1, 2] : [2, 3]) : null;
      const card = W.code(g, L.card.x, L.card.y, lines, { title: "service/OrderService.java", color: C_.svc, hi, dim: 0.4, alpha: cIn, px: m ? 13 : 15 });
      const li = m ? 0 : 2;
      const ln = card.lines[li];
      lineX = m ? ln.x + ln.w : card.x + card.w;
      lineY = ln.cy;
      // "order.created" 글자가 줄에서 떠올라 토픽 칸 이름 자리로 날아간다
      if (fly > 0 && fly < 1) {
        const c = g.ctx;
        c.save();
        D.font(g, m ? 13 : 15, 600, MONO);
        const pre = c.measureText("kafka.send(").width;
        const tw = c.measureText('"order.created"').width;
        c.restore();
        const fx0 = ln.x + pre + tw / 2;
        const fy0 = ln.cy;
        const T2 = L.topic;
        const fx1 = T2.x + T2.name + tw / 2;
        const fy1 = T2.y + T2.h - (m ? 18 : 22);
        const fx = lerp(fx0, fx1, fly);
        const fy = lerp(fy0, fy1, fly) - Math.sin(fly * Math.PI) * (m ? 30 : 60);
        D.text(g, '"order.created"', fx, fy + 5, { px: (m ? 13 : 15) * (1 + 0.25 * Math.sin(fly * Math.PI)), w: 800, fam: "mono", color: C_.amber, align: "center", glow: 16 });
      }
    }

    /* 시선 자리 */
    g.mark("slow", L.x0, L.rowA);
    g.mark("send", m ? L.topic.x + L.topic.w / 2 : L.topic.x + L.topic.w, L.topic.y + L.topic.h / 2);
    g.mark("line", lineX, lineY);
  },
});
