/* s08 컨트롤러 · 오른쪽 위 OrderController 카드(controller/ 하늘색). 첫 박자에 메서드 줄 옆으로 주소 표(POST /orders · GET /orders/{id} · GET /orders?page=2)가
   하나씩 도장처럼 찍혀 짝이 돼요(주소 하나에 메서드 하나). 두 번째 박자에 `@RestController` 알약이 첫 줄에서 떠올라 아래 빈자리로 날아가 고리(문)가 되고,
   왼쪽의 OrderResponse 객체 상자가 그 고리를 통과하면서 오른쪽에 JSON 한 줄 `{ "id": 1031, "status": "PAID", "won": 4500 }`로 타자돼 나와요(돌려주는 값이 그대로 JSON 응답).
   세 번째 박자에 위에서 주문 요청 알약 `POST /orders  아메리카노 1잔`이 내려와 `@PostMapping` 줄에 꽂히고, 그 줄의 POST /orders 표가 밝아요. */

const CTRL08_D = ["@RestController", '@RequestMapping("/orders")', "public class OrderController {", "  @PostMapping", "  create(...)", '  @GetMapping("/{id}")', "  get(...)", "  @GetMapping", "  list(...)", "}"];
const PAIR08 = [
  { line: 4, s: "POST /orders" },
  { line: 6, s: "GET /orders/{id}" },
  { line: 8, s: "GET /orders?page=2" },
];
const RES08 = [["id", "1031"], ["status", "PAID"], ["won", "4500"]];
const JSON08_D = ['{ "id": 1031, "status": "PAID", "won": 4500 }'];
const JSON08_M = ['{ "id": 1031, "status": "PAID",', '  "won": 4500 }'];

function lay08(g) {
  const { G, m } = g;
  if (m) {
    const card = { x: G.x, y: G.y + 130, w: G.w, px: 13 };
    return {
      m,
      card,
      obj: { x: G.x + G.w / 2 - 80, y: G.y + 415, w: 160, h: 86 },
      gate: { x: G.x + G.w / 2, y: G.y + 528 },
      json: { x: G.x + 10, y: G.y + 575, px: 13 },
      pillFrom: { x: G.x + G.w / 2, y: G.y + G.h - 20 },
    };
  }
  const card = { x: G.x + G.w - 360, y: G.y + 120, w: 360, px: 16 };
  return {
    m,
    card,
    obj: { x: G.x + 20, y: G.y + 478, w: 176, h: 96 },
    gate: { x: G.x + 268, y: G.y + 526 },
    json: { x: G.x + 332, y: G.y + 532, px: 15 },
    pillFrom: { x: card.x + card.w - 150, y: G.y + 44 },
  };
}

/** 주소 표(POST /orders 같은 말). (x, y) = 오른쪽 끝 · 가운데. 돌려주는 값: 너비. */
function addr08(g, s, xr, y, o = {}) {
  const px = o.px ?? (g.m ? 13 : 14);
  g.ctx.save();
  D.font(g, px, 800, MONO);
  const w = g.ctx.measureText(s).width + (g.m ? 8 : 10) * 2;
  g.ctx.restore();
  const h = px + 10;
  const k = o.k ?? 1;
  const st = E.stamp(k);
  const col = o.color ?? C_.row;
  const x = xr - w / 2;
  g.ctx.save();
  g.ctx.translate(x, y);
  g.ctx.scale(0.6 + 0.4 * st, 0.6 + 0.4 * st);
  D.rect(g, -w / 2, -h / 2, w, h, { color: tint(col, 0.16), stroke: col, sw: 1.4, r: h / 2, alpha: Math.min(1, k * 3), glow: o.glow ?? 8 });
  D.text(g, s, 0, px * 0.36, { px, w: 800, fam: "mono", color: col, align: "center", alpha: Math.min(1, k * 3) });
  g.ctx.restore();
  return { w, h, cx: x };
}

/** OrderResponse 객체 상자(필드 셋). (x, y) = 왼쪽 위. sc = 크기 배율(고리를 지나며 줄어든다). */
function obj08(g, x, y, w, h, o = {}) {
  const a = o.alpha ?? 1;
  const sc = o.sc ?? 1;
  const c = g.ctx;
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.scale(sc, sc);
  c.translate(-w / 2, -h / 2);
  D.rect(g, 0, 0, w, h, { color: "rgba(10,10,13,0.9)", stroke: C_.dto, sw: 1.5, r: 10, alpha: a, glow: o.glow ?? 0 });
  D.text(g, "OrderResponse", 12, 19, { px: g.m ? 12 : 13, w: 800, fam: "mono", color: C_.dto, alpha: a });
  const px = g.m ? 13 : 14;
  RES08.forEach(([k, v], i) => {
    const yy = 40 + i * (px + 6);
    D.text(g, k, 12, yy, { px, w: 700, fam: "mono", color: C_.ink2, alpha: a });
    D.text(g, v, w - 12, yy, { px, w: 800, fam: "mono", color: C_.amber, align: "right", alpha: a });
  });
  c.restore();
}

scene({
  id: "s08",
  len: 340,
  ...T("s08", [0, 0.33, 0.66]),
  draw(g, p) {
    const { m } = g;
    const L = lay08(g);
    const cpx = L.card.px;

    // ── 시간표 ──
    const c1 = seg(p, 0.03, 0.1);
    const c2 = seg(p, 0.1, 0.17);
    const c3 = seg(p, 0.17, 0.24);
    const ob = seg(p, 0.34, 0.38); // 객체 상자
    const ak = E.inOut(seg(p, 0.39, 0.48)); // @RestController 알약이 고리 자리로
    const mv = E.inOut(seg(p, 0.49, 0.58)); // 객체가 고리를 지남
    const jk = seg(p, 0.57, 0.65); // JSON 타자
    const dim3 = seg(p, 0.67, 0.72); // 셋째 박자: 아래 그림이 물러남
    const pk = E.inOut(seg(p, 0.69, 0.82)); // 요청 알약이 @PostMapping 줄로
    const dock = E.stamp(seg(p, 0.82, 0.88));

    D.grid(g, 0.45);

    // ── 카드 ──
    let hi = null;
    if (p >= 0.67) hi = [3];
    else if (p >= 0.33) hi = [0];
    else if (c3 > 0) hi = [4, 6, 8];
    else if (c2 > 0) hi = [4, 6];
    else if (c1 > 0) hi = [4];
    const card = W.code(g, L.card.x, L.card.y, CTRL08_D, { title: "controller/OrderController.java", color: C_.ctrl, hi, px: cpx, w: L.card.w, dim: 0.5 });
    // 첫 줄의 @RestController는 둘째 박자에 떠올라 날아간다(원래 자리는 흐려진다)
    if (ak > 0) {
      const l0 = card.lines[0];
      D.rect(g, l0.x - 4, l0.y + 2, l0.w + 8, l0.h - 4, { color: "rgba(10,10,13,0.92)", r: 4 });
      D.text(g, "@RestController", l0.x, l0.cy + cpx * 0.36, { px: cpx, w: 800, fam: "mono", color: C_.ctrl, alpha: 0.3 });
    }
    // 주소 표: 메서드 줄 오른쪽 끝에 도장처럼
    const ks = [c1, c2, c3];
    const xr = L.card.x + L.card.w - 14;
    const chips = PAIR08.map((pr, i) => {
      const k = ks[i];
      if (k <= 0) return null;
      const row = card.lines[pr.line];
      const lit = i === 0 && dock > 0;
      return addr08(g, pr.s, xr, row.cy, { k, color: C_.row, glow: lit ? 10 + 14 * dock : 8 });
    });

    // ── 둘째 박자: 객체 → @RestController 고리 → JSON ──
    const botA = 1 - 0.75 * dim3;
    if (ob > 0) {
      const t = mv;
      const gx = L.gate.x;
      const gy = L.gate.y;
      // 고리(알약이 닿은 뒤)
      if (ak >= 1) {
        const pass = t > 0 && t < 1 ? 1 : 0;
        D.dot(g, gx, gy, m ? 30 : 40, { fill: false, ring: C_.ctrl, ringW: 2 + pass, alpha: botA, glow: 10 + 16 * pass });
        D.dot(g, gx, gy, m ? 30 : 40, { color: tint(C_.ctrl, 0.08 + 0.1 * pass), alpha: botA });
      }
      // 객체 상자: 고리까지 가며 작아진다
      if (t < 1) {
        const ox = m ? L.obj.x : lerp(L.obj.x, gx - L.obj.w / 2, t);
        const oy = m ? lerp(L.obj.y, gy - L.obj.h / 2, t) : L.obj.y;
        obj08(g, ox, oy, L.obj.w, L.obj.h, { alpha: ob * (1 - seg(t, 0.75, 1)) * botA, sc: 1 - 0.7 * t, glow: t > 0 ? 10 : 0 });
      }
      // JSON
      if (jk > 0) {
        const lines = m ? JSON08_M : JSON08_D;
        const total = lines.join("").length;
        let left = Math.ceil(jk * total);
        D.text(g, "JSON 응답", L.json.x, L.json.y - (m ? 20 : 24), { px: m ? 12 : 13, w: 800, color: C_.ctrl, alpha: botA });
        lines.forEach((ln, i) => {
          const s = ln.slice(0, Math.max(0, left));
          left -= ln.length;
          D.text(g, s, L.json.x, L.json.y + i * (L.json.px + 8), { px: L.json.px, w: 700, fam: "mono", color: C_.ink, alpha: botA });
        });
      }
      // @RestController 알약: 첫 줄 → 고리 자리(고리가 되면 알약은 고리 위에 남는다)
      if (ak > 0) {
        const l0 = card.lines[0];
        const x0 = l0.x + 70;
        const y0 = l0.cy;
        const x = lerp(x0, gx, ak);
        const y = lerp(y0, gy - (m ? 30 : 40) - 16, ak) - Math.sin(Math.PI * ak) * 30;
        W.anno(g, "@RestController", x, y, C_.ctrl, { px: m ? 13 : 15, glow: 14, alpha: botA });
      }
    }

    // ── 셋째 박자: 요청 알약이 @PostMapping 줄로 ──
    if (pk > 0) {
      const l3 = card.lines[3];
      const half = W.reqHalf(g, m ? 0.8 : 0.9, REQ.line);
      const tx = Math.min(L.card.x + L.card.w - half - 10, l3.x + l3.w + 18 + half);
      const ty = l3.cy;
      const x = lerp(L.pillFrom.x, tx, pk);
      const y = lerp(L.pillFrom.y, ty, pk);
      W.req(g, x, y, { s: m ? 0.8 : 0.9, text: REQ.line, glow: 16 + 16 * dock });
      if (dock > 0) D.rect(g, L.card.x + 6, l3.y, L.card.w - 12, l3.h, { color: tint(C_.ctrl, 0.12 * dock), r: 4, glow: 12 * dock });
    }
    void chips;

    /* 시선 자리 */
    const px0 = m ? L.card.x + 16 : L.card.x - 8;
    g.mark("ctrl", L.card.x + 16, L.card.y + 21);
    g.mark("rest", px0, card.lines[0].cy);
    g.mark("post", px0, card.lines[3].cy);
  },
});
