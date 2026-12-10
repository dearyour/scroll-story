/* s05 빈과 주입 — 왼쪽에 s04에서 찾은 클래스 이름표가 줄지어 있고, 오른쪽에 「스프링」 선반(빈 칸 여섯)이 있어요.
   첫 박자: 이름표가 하나씩 선반 칸으로 날아 들어가 상자가 되고, 상자마다 「빈」 꼬리표가 붙어요.
   둘째 박자: 왼쪽에 OrderService 생성자 코드 카드가 떠요. 선반의 OrderRepository · KafkaTemplate 상자가 복사되어
   생성자의 그 줄 끝에 꽂혀요(스프링이 넣어 줌). 꽂힌 자리에 「의존성 주입」 꼬리표.
   셋째 박자: 카드 아래에 new OrderService() 가 타자로 찍히고, 빨간 금지 표시가 쾅 찍혀요. */

const BEANS05 = ["OrderController", "OrderService", "OrderRepository", "KafkaTemplate", "OrderCreatedListener", "SecurityConfig"];
const BEAN_COL05 = { OrderController: C_.ctrl, OrderService: C_.svc, OrderRepository: C_.repo, KafkaTemplate: C_.kafka, OrderCreatedListener: C_.kafka, SecurityConfig: C_.config };
const LINES05_D = ["@Service", "public class OrderService {", "  public OrderService(", "      OrderRepository orders,", "      KafkaTemplate<String,", "          OrderCreatedEvent> kafka) {", "    this.orders = orders;", "    this.kafka = kafka;", "  }", "}"];
const LINES05_M = ["@Service", "public class OrderService {", "  public OrderService(", "    OrderRepository orders,", "    KafkaTemplate<String,", "        OrderCreatedEvent> kafka) {", "    this.orders = orders;", "    this.kafka = kafka;"];
/* 생성자에 꽂히는 빈: [선반 칸 번호, 카드 줄 번호] */
const INJECT05 = [
  ["OrderRepository", 3],
  ["KafkaTemplate", 4],
];
const NEW05 = "new OrderService()";

function lay05(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      list: { x: 175, y0: G.y + 40, gap: 36, w: 200, h: 28, px: 13 },
      shelf: { x: G.x, y: G.y + 437, cols: 1, rows: 6, sw: 270, sh: 26, gap: 7, px: 13 },
      card: { x: G.x, y: G.y + 7, px: 13, pad: 12, lines: LINES05_M },
      dock: { w: 140, h: 24, px: 12.5 },
      nw: { x: G.x + 46, y: G.y + 385, px: 17 },
      pill: null,
    };
  }
  return {
    m,
    list: { x: G.x + 172, y0: G.y + 156, gap: 44, w: 204, h: 32, px: 14 },
    shelf: { x: G.x + 542, y: G.y + 176, cols: 2, rows: 3, sw: 200, sh: 46, gap: 14, px: 14 },
    card: { x: G.x, y: G.y + 126, px: 15, pad: 16, lines: LINES05_D },
    dock: { w: 160, h: 28, px: 13.5 },
    nw: { x: G.x + 52, y: G.y + 501, px: 19 },
    pill: { x: G.x + 892, y: G.y + 526, s: 0.9 },
  };
}

/** 이름표 · 빈 상자. (x, y) = 가운데. */
function tag05(g, s, x, y, w, h, col, o = {}) {
  const a = o.alpha ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: o.fill ?? tint(col, 0.12), stroke: col, sw: 1.5, r: o.r ?? 7, alpha: a, glow: o.glow ?? 0 });
  D.text(g, s, o.align === "left" ? x - w / 2 + 12 : x, y + (o.px ?? 14) * 0.36, { px: o.px ?? 14, w: 800, fam: "mono", color: col, align: o.align ?? "center", alpha: a });
}

/** 선반 칸 가운데 좌표. */
function slot05(L, i) {
  const S = L.shelf;
  const cx = S.x + S.gap + (i % S.cols) * (S.sw + S.gap) + S.sw / 2;
  const cy = S.y + S.gap + Math.floor(i / S.cols) * (S.sh + S.gap) + S.sh / 2;
  return [cx, cy];
}

scene({
  id: "s05",
  len: 330,
  ...T("s05", [0, 0.33, 0.66]),
  draw(g, p) {
    const { m } = g;
    const L = lay05(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.4) * 0.5 + 0.5;
    const ck = E.reveal(seg(p, 0.27, 0.32)); // 카드가 뜸
    const dimK = p >= 0.66 ? 1 : 0; // 셋째 박자 경계에서 바로(동작 줄이기는 박자 2의 완성 상태를 0.659에서 그리므로 그 전에 흐려지면 안 됨): 카드 · 꽂힌 상자는 뒤로
    const nk = seg(p, 0.68, 0.8); // new OrderService() 타자
    const xk = E.stamp(seg(p, 0.82, 0.88)); // 금지 표시
    const c = g.ctx;
    const S = L.shelf;

    D.grid(g, 0.45);

    // ── 선반 ──
    const shelfW = S.cols * S.sw + (S.cols + 1) * S.gap;
    const shelfH = S.rows * S.sh + (S.rows + 1) * S.gap;
    D.rect(g, S.x, S.y, shelfW, shelfH, { color: "rgba(243,239,228,0.025)", stroke: C_.ink2, sw: 1.5, r: 12 });
    D.text(g, "스프링", S.x + 2, S.y - 10, { px: m ? 13 : 15, w: 800, color: C_.ink2 });
    D.text(g, "빈", S.x + shelfW - 2, S.y - 10, { px: m ? 13 : 15, w: 800, color: C_.amber, align: "right" });
    BEANS05.forEach((name, i) => {
      const [cx, cy] = slot05(L, i);
      D.rect(g, cx - S.sw / 2, cy - S.sh / 2, S.sw, S.sh, { stroke: C_.line2, sw: 1, r: 6, dash: [4, 4] });
    });

    // ── 첫 박자: 이름표가 선반으로 날아 들어감 ──
    BEANS05.forEach((name, i) => {
      const col = BEAN_COL05[name];
      const k = E.inOut(seg(p, 0.02 + i * 0.04, 0.09 + i * 0.04));
      const lx = L.list.x;
      const ly = L.list.y0 + i * L.list.gap;
      const [sx, sy] = slot05(L, i);
      const x = lerp(lx, sx, k);
      const y = lerp(ly, sy, k) - Math.sin(k * Math.PI) * (m ? 0 : 36);
      const w = lerp(L.list.w, S.sw - 8, k);
      const h = lerp(L.list.h, S.sh - 6, k);
      // 카드가 뜨면 아직 안 간 이름표는 없음(모두 0.27 전에 도착)
      const landed = k >= 1;
      const pulseHere = landed && p < 0.33 ? E.stamp(seg(p, 0.09 + i * 0.04, 0.12 + i * 0.04)) : 1;
      tag05(g, name, x, y, w, h, col, { px: m ? 13 : L.list.px, glow: landed ? 6 + 8 * (1 - pulseHere) : 10, fill: tint(col, landed ? 0.18 : 0.1), align: m ? "left" : "center" });
      if (landed) D.text(g, "빈", x + w / 2 - 8, y + 4.5, { px: m ? 12.5 : 12, w: 800, color: C_.amber, align: "right", alpha: 0.9 });
    });

    // ── 둘째 박자: 생성자 카드, 선반에서 빈이 복사되어 줄 끝에 꽂힘 ──
    let card = null;
    const backA = lerp(1, 0.07, dimK); // 0.07: 읽기 구간 스포트라이트(어두운 덮개)가 알파를 올리므로, 글 밑에 남는 요소는 거의 지워야 잉크로 안 잡힘
    if (ck > 0) {
      const hi = p >= 0.66 ? [] : p >= 0.33 ? INJECT05.map(([, li]) => li) : [2];
      card = W.code(g, L.card.x, L.card.y, L.card.lines, { title: "OrderService.java", color: C_.svc, px: L.card.px, pad: L.card.pad, hi, dim: 0.5, alpha: ck * backA });
      INJECT05.forEach(([name, li], i) => {
        const k = E.inOut(seg(p, 0.36 + i * 0.12, 0.47 + i * 0.12));
        if (k <= 0) return;
        const col = BEAN_COL05[name];
        const si = BEANS05.indexOf(name);
        const [sx, sy] = slot05(L, si);
        const ln = card.lines[li];
        // 데스크톱: 줄 끝 바깥에 꽂힘. 모바일: 줄 위에 덮어 꽂힘(오른쪽이 좁아 바깥으로 나가면 잘림)
        const dw = m ? ln.w + 16 : L.dock.w;
        const dx = m ? ln.x + ln.w / 2 + 2 : ln.x + ln.w + 12 + L.dock.w / 2;
        const dy = ln.cy;
        const x = lerp(sx, dx, k);
        const y = lerp(sy, dy, k) - Math.sin(k * Math.PI) * (m ? 0 : 50);
        const w = lerp(S.sw - 8, dw, k);
        const h = lerp(S.sh - 6, L.dock.h, k);
        const dock = E.stamp(seg(k, 0.92, 1));
        // 모바일은 줄 위에 덮이므로 밑글자가 비치지 않게 불투명 바탕을 먼저 깐다
        if (m) D.rect(g, x - (w + 4 * dock) / 2, y - (h + 3 * dock) / 2, w + 4 * dock, h + 3 * dock, { color: "rgba(12,12,15,0.97)", r: 7, alpha: backA });
        tag05(g, name, x, y, w + 4 * dock, h + 3 * dock, col, { px: L.dock.px, glow: dimK > 0 ? 0 : 14 + 10 * dock, fill: tint(col, 0.2), alpha: backA });
        // 꽂히면 줄 끝에서 상자로 짧은 꽂이 선
        if (k >= 1 && !m) D.line(g, ln.x + ln.w + 2, dy, dx - w / 2 - 2, dy, { color: col, w: 2.2, alpha: backA });
      });
      const jk = E.stamp(seg(p, 0.6, 0.64));
      if (jk > 0) {
        const px = (m ? 13 : 14) * (0.7 + 0.3 * jk);
        if (m) {
          // 모바일: 짧은 줄(this.orders) 끝 오른쪽 빈자리에
          const ln = card.lines[6];
          D.text(g, "의존성 주입", ln.x + ln.w + 14, ln.cy + 5, { px, w: 800, color: C_.amber, alpha: jk * backA, glow: dimK > 0 ? 0 : 8 });
        } else {
          const ln = card.lines[INJECT05[1][1] + 1];
          const x = ln.x + ln.w + 12 + L.dock.w / 2;
          D.text(g, "의존성 주입", x, ln.cy + 26, { px, w: 800, color: C_.amber, align: "center", alpha: jk * backA, glow: dimK > 0 ? 0 : 8 });
        }
      }
    }

    // ── 셋째 박자: new OrderService() 가 찍히고 금지 표시 ──
    const N = L.nw;
    c.save();
    D.font(g, N.px, 800, MONO);
    const nwW = c.measureText(NEW05).width;
    c.restore();
    if (nk > 0) {
      const s = typedS(NEW05, nk);
      D.text(g, s, N.x, N.y + N.px * 0.36, { px: N.px, w: 800, fam: "mono", color: xk > 0 ? C_.ink3 : C_.ink });
      if (nk < 1) {
        const blink = rd ? 1 : 0.5 + 0.5 * Math.sign(Math.sin(g.t * 8));
        c.save();
        D.font(g, N.px, 800, MONO);
        const cw = c.measureText(s).width;
        c.restore();
        D.rect(g, N.x + cw + 2, N.y - N.px * 0.5, 2.5, N.px, { color: C_.ink, alpha: blink });
      }
    }
    if (xk > 0) {
      // 금지 표시: 글자 왼쪽에 작은 고리 + 빗금, 글자 위로 가로줄이 그어짐
      const cy = N.y;
      const rr = N.px * 0.95 * (1.5 - 0.5 * xk);
      const cx = N.x - rr - 14;
      const sh = D.shake(g, 3 * (1 - seg(p, 0.88, 0.92)));
      c.save();
      c.translate(sh, 0);
      D.dot(g, cx, cy, rr, { fill: false, ring: C_.bad, ringW: 3, alpha: xk, glow: 16 });
      D.line(g, cx - rr * 0.71, cy - rr * 0.71, cx + rr * 0.71, cy + rr * 0.71, { color: C_.bad, w: 3, alpha: xk, glow: 12 });
      D.line(g, N.x - 4, cy, N.x - 4 + (nwW + 8) * seg(xk, 0.3, 1), cy, { color: C_.bad, w: 3, alpha: xk, glow: 10 });
      c.restore();
    }

    // ── 요청 알약(데스크톱): 선반 아래에서 기다림 ──
    if (L.pill) W.req(g, L.pill.x, L.pill.y, { s: L.pill.s, alpha: 0.75, glow: 10 + 8 * pulse });

    /* 시선 자리 */
    const [s0x, s0y] = slot05(L, 0);
    g.mark("bean", s0x - S.sw / 2 + 24, s0y);
    if (card) {
      // 빈이 꽂히는 자리(줄 끝)가 시선 자리: 움직임이 여기서 끝난다
      const ln = card.lines[INJECT05[0][1]];
      g.mark("inject", m ? ln.x + ln.w / 2 + 2 : ln.x + ln.w + 12 + L.dock.w / 2, ln.cy);
    } else {
      g.mark("inject", L.card.x + 100, L.card.y + 120);
    }
    g.mark("nonew", N.x + nwW + 20, N.y);
  },
});
