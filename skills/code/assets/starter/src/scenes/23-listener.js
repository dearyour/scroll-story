/* s23 리스너 — 왼쪽 위 카프카 토픽 칸(order.created)에 이벤트 봉투 셋이 놓여 있고, 오른쪽 OrderCreatedListener 코드 카드의
   @KafkaListener 줄에서 점선 눈길이 토픽 칸까지 뻗어요(지켜보기). 봉투 하나가 그 눈길을 거슬러 on(...) 줄 옆으로 끌려와요(꺼내 가기).
   둘째 박자: 왼쪽 아래 두 줄 — 「응답」 줄은 201이 이미 프론트에 가 있고(흐리게), 「리스너」 줄에서 notifier.send 줄 → 알림 보내기,
   points.add 줄 → 포인트 적립 상자가 차례로 켜져요. 셋째 박자: @RetryableTopic 줄이 밝고 알림 보내기 상자에 빨간 × 셋이 찍힌 뒤,
   봉투가 아래 DLT 칸(order.created-dlt)으로 떨어져요. */

const CODE23_D = ['@RetryableTopic(attempts = "3")', '@KafkaListener(topics = "order.created",', '               groupId = "notify")', "public void on(OrderCreatedEvent event) {", "  notifier.send(event.orderId());", "  points.add(event.orderId());", "}"];
const CODE23_M = ['@RetryableTopic(attempts = "3")', "@KafkaListener(", '  topics = "order.created")', "public void on(...) {", "  notifier.send(event.orderId());", "  points.add(event.orderId());"];

function lay23(g) {
  const { G, m } = g;
  if (m) {
    const topic = { x: G.x + 4, y: G.y + 6, w: G.w - 8, h: 46 };
    const card = { x: G.x, y: G.y + 60, w: Math.min(300, G.w) };
    return {
      m,
      topic,
      card,
      envs: [topic.x + 196, topic.x + 234, topic.x + 272].map((x) => [x, topic.y + 23]),
      respY: G.y + 437,
      boxes: [
        { x: G.x + 60, y: G.y + 462, w: 126, h: 46, name: "알림 보내기" },
        { x: G.x + 196, y: G.y + 462, w: 126, h: 46, name: "포인트 적립" },
      ],
      laneX1: G.x + G.w,
      dlt: { x: G.x + 4, y: G.y + 547, w: G.w - 8, h: 70 },
      li: { listen: 1, on: 3, notify: 4, points: 5, retry: 0 },
    };
  }
  const topic = { x: G.x, y: G.y + 36, w: 280, h: 140 };
  const card = { x: G.x + G.w - 410, y: G.y + 216, w: 410 };
  return {
    m,
    topic,
    card,
    envs: [topic.x + 44, topic.x + 100, topic.x + 156].map((x) => [x, topic.y + 100]),
    respY: G.y + 276,
    boxes: [
      { x: G.x + 64, y: G.y + 341, w: 170, h: 50, name: "알림 보내기" },
      { x: G.x + 272, y: G.y + 341, w: 170, h: 50, name: "포인트 적립" },
    ],
    laneX1: G.x + 480,
    dlt: { x: G.x, y: G.y + 456, w: 280, h: 100 },
    li: { listen: 1, on: 3, notify: 4, points: 5, retry: 0 },
  };
}

function env23(g, x, y, s, o = {}) {
  const w = 30 * s;
  const h = 20 * s;
  const a = o.alpha ?? 1;
  const col = o.color ?? C_.kafka;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: tint(col, 0.22), stroke: col, sw: 1.5, r: 3, alpha: a, glow: o.glow ?? 10 });
  D.poly(g, [[x - w / 2, y - h / 2], [x, y + h * 0.15], [x + w / 2, y - h / 2]], 1, { color: col, w: 1.4, alpha: a });
}

/** 빨간 × 하나. */
function cross23(g, x, y, r, k, a = 1) {
  if (k <= 0) return;
  const s = E.stamp(k);
  D.line(g, x - r * s, y - r * s, x + r * s, y + r * s, { color: C_.bad, w: 2.4, alpha: a, glow: 10 });
  D.line(g, x + r * s, y - r * s, x - r * s, y + r * s, { color: C_.bad, w: 2.4, alpha: a, glow: 10 });
}

/** 초록 체크 하나. */
function check23(g, x, y, r, k) {
  if (k <= 0) return;
  D.poly(g, [[x - r, y], [x - r * 0.25, y + r * 0.7], [x + r, y - r * 0.7]], E.out(k), { color: C_.ok, w: 2.4, glow: 10 });
}

scene({
  id: "s23",
  len: 340,
  ...T("s23", [0, 0.33, 0.66], [0.3, 0.3, 0.36]),
  draw(g, p) {
    const { m } = g;
    const L = lay23(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.6) * 0.5 + 0.5;
    const px = m ? 13 : 15;

    // ── 시간표 ──
    const beam = E.reveal(seg(p, 0.1, 0.17)); // 눈길이 토픽까지
    const pull = E.inOut(seg(p, 0.19, 0.29)); // 봉투가 on(...) 줄로
    const landed = E.stamp(seg(p, 0.29, 0.325));
    const lanesIn = seg(p, 0.29, 0.33); // 아래 두 줄
    const ray1 = E.reveal(seg(p, 0.43, 0.49)); // notifier.send → 알림 보내기
    const on1 = E.stamp(seg(p, 0.49, 0.52));
    const ray2 = E.reveal(seg(p, 0.53, 0.59)); // points.add → 포인트 적립
    const on2 = E.stamp(seg(p, 0.59, 0.62));
    const xs = [seg(p, 0.77, 0.8), seg(p, 0.81, 0.84), seg(p, 0.85, 0.88)]; // 빨간 × 셋
    const drop = E.inOut(seg(p, 0.89, 0.96)); // 봉투가 DLT로
    const dltOn = E.stamp(seg(p, 0.96, 0.995));
    const beat = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;

    D.grid(g, 0.45);

    // ── 카프카 토픽 칸 ──
    const T3 = L.topic;
    W.box(g, T3.x, T3.y, T3.w, T3.h, "카프카", C_.kafka, { px, glow: beam >= 1 && pull <= 0 ? 16 : 0 });
    D.text(g, "order.created", T3.x + (m ? 72 : 14), T3.y + (m ? 28 : 56), { px, w: 800, fam: "mono", color: C_.kafka });
    const es = m ? 0.8 : 1;
    L.envs.forEach(([ex, ey], i) => {
      if (i === 0 && pull > 0) return; // 첫 봉투는 끌려 나간다
      env23(g, ex, ey, es, { alpha: 0.9 });
    });

    // ── 코드 카드 ──
    const hi = beat === 0 ? [L.li.listen] : beat === 1 ? (ray2 > 0 ? [L.li.points] : [L.li.notify]) : [L.li.retry];
    const card = W.code(g, L.card.x, L.card.y, m ? CODE23_M : CODE23_D, { title: "event/OrderCreatedListener.java", color: C_.kafka, hi, dim: 0.42, px, w: L.card.w });
    const lnListen = card.lines[L.li.listen];
    const lnOn = card.lines[L.li.on];
    const lnNotify = card.lines[L.li.notify];
    const lnPoints = card.lines[L.li.points];
    const lnRetry = card.lines[L.li.retry];

    // ── 눈길: @KafkaListener 줄 → 토픽 칸 ──
    const b0 = m ? [lnListen.x + 24, card.y] : [card.x, lnListen.cy];
    const b1 = m ? [lnListen.x + 24, T3.y + T3.h] : [T3.x + T3.w, T3.y + T3.h / 2];
    if (beam > 0) D.poly(g, [b0, b1], beam, { color: C_.kafka, w: 1.6, dash: [5, 7], alpha: 0.85 });
    // 봉투가 눈길을 거슬러 on(...) 줄 옆으로
    const seat = m ? [lnOn.x + lnOn.w + 28, lnOn.cy] : [card.x - 26, lnOn.cy];
    if (pull > 0 && beat === 0) {
      const [sx, sy] = L.envs[0];
      let x;
      let y;
      if (pull < 0.3) {
        const t = E.out(pull / 0.3);
        x = lerp(sx, b1[0], t);
        y = lerp(sy, b1[1], t);
      } else {
        const t = (pull - 0.3) / 0.7;
        x = lerp(b1[0], seat[0], t);
        y = lerp(b1[1], seat[1], t);
      }
      env23(g, x, y, es, { glow: 14 + 12 * landed });
    } else if (beat > 0 && drop <= 0) env23(g, seat[0], seat[1], es, { alpha: 0.9, glow: 8 });

    // ── 아래 두 줄: 응답 · 리스너 ──
    if (lanesIn > 0) {
      const la = Math.min(1, lanesIn * 1.3);
      const { G } = g;
      const labX = G.x;
      // 응답 줄: 201은 이미 프론트에 가 있다
      D.text(g, "응답", labX, L.respY + 5, { px, w: 800, color: C_.ink3, alpha: la });
      D.line(g, L.boxes[0].x, L.respY, L.laneX1, L.respY, { color: C_.ink3, w: 1.2, dash: [4, 6], alpha: 0.5 * la });
      W.anno(g, "201", L.boxes[0].x + 40, L.respY, C_.ok, { px, alpha: 0.6 * la, glow: 0 });
      D.text(g, "프론트", L.boxes[0].x + 86, L.respY + 5, { px: px - 1, w: 700, color: C_.ink3, alpha: la });
      // 리스너 줄
      const by = L.boxes[0].y + L.boxes[0].h / 2;
      D.text(g, "리스너", labX, by + 5, { px, w: 800, color: C_.kafka, alpha: la });
      L.boxes.forEach((b, i) => {
        const on = i === 0 ? on1 : on2;
        const failed = i === 0 && xs[0] > 0;
        const col = failed ? C_.bad : on > 0 ? C_.ok : C_.ink3;
        D.rect(g, b.x, b.y, b.w, b.h, { color: on > 0 ? tint(col, 0.12 + 0.1 * pulse * (beat === 1 ? 1 : 0)) : "rgba(243,239,228,0.02)", stroke: col, sw: 1.5, r: 10, alpha: la, glow: on > 0 && on < 1 ? 18 : failed ? 14 : 0 });
        D.text(g, b.name, b.x + b.w / 2 - (on > 0 && !failed ? 10 : 0), by + 5, { px, w: 800, color: on > 0 || failed ? col : C_.ink2, align: "center", alpha: la });
        if (on > 0 && !failed) check23(g, b.x + b.w - 26, by, 7, on);
      });
      // 코드 줄 → 상자 빛줄(데스크톱만)
      if (!m) {
        const b1 = L.boxes[0];
        const busY = b1.y + b1.h + 30;
        if (ray1 > 0 && beat === 1) D.poly(g, [[card.x, lnNotify.cy], [card.x - 44, busY], [b1.x + b1.w / 2, busY], [b1.x + b1.w / 2, b1.y + b1.h]], ray1, { color: C_.ok, w: 1.6, dash: [5, 7], alpha: 0.8 });
        if (ray2 > 0 && beat === 1) D.poly(g, [[card.x, lnPoints.cy], [L.boxes[1].x + L.boxes[1].w, by + 12]], ray2, { color: C_.ok, w: 1.6, dash: [5, 7], alpha: 0.8 });
      }
      // 셋째 박자: 다시 하기 × 셋 → DLT
      if (beat === 2) {
        const b = L.boxes[0];
        const tx = b.x + 8;
        const ty = m ? b.y + b.h + 16 : b.y - 18;
        D.text(g, "다시 하기", tx, ty + 4, { px: px - 1, w: 700, color: C_.bad, alpha: Math.min(1, xs[0] * 3) });
        xs.forEach((k, i) => cross23(g, tx + (m ? 70 : 78) + i * 22, ty, 6, k));
        // DLT 칸
        const Dd = L.dlt;
        W.box(g, Dd.x, Dd.y, Dd.w, Dd.h, "DLT", C_.bad, { px, glow: dltOn > 0 ? 10 + 14 * dltOn : 0 });
        D.text(g, "order.created-dlt", Dd.x + 14, Dd.y + (m ? 52 : 56), { px, w: 800, fam: "mono", color: C_.bad, alpha: 0.55 + 0.45 * dltOn });
        if (drop > 0) {
          const dx0 = b.x + b.w / 2;
          const dy0 = b.y + b.h + 14;
          const dx1 = Dd.x + Dd.w - (m ? 60 : 50);
          const dy1 = Dd.y + Dd.h / 2 + (m ? 6 : 8);
          env23(g, lerp(dx0, dx1, drop), lerp(dy0, dy1, E.inOut(drop)), es, { color: C_.bad, glow: 12 + 12 * dltOn });
        }
      }
    }

    /* 시선 자리 */
    const pinX = (ln) => (m ? ln.x + ln.w : card.x + 160);
    g.mark("listen", pinX(lnListen), lnListen.cy);
    g.mark("work", pinX(lnNotify), lnNotify.cy);
    g.mark("dlt", pinX(lnRetry), lnRetry.cy + (m ? 9 : 0));
  },
});
