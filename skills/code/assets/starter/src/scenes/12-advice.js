/* s12 에러 응답 — 왼쪽에 OrderController의 주소 짝 셋(POST /orders → create · GET /orders/{id} → get · GET /orders?page=2 → list).
   세 곳에서 빨간 예외 선이 하나씩 뻗어 나와 오른쪽 GlobalExceptionHandler 카드의 `@RestControllerAdvice` 줄 한 곳으로 모여요.
   두 번째 박자에 `@ExceptionHandler` 줄이 차례로 밝고, 그 줄의 상태 번호 400 · 404가 빨간 도장으로 튀어나와요.
   세 번째 박자에 첫 상자가 create 메서드 코드로 펼쳐지고, 그 안에 흐린 try-catch 괄호가 떠올랐다가 빨간 줄로 지워져요. 예외 선은 핸들러로 그대로 가요. */

const PAIRS12 = [
  ["POST /orders", "create"],
  ["GET /orders/{id}", "get"],
  ["GET /orders?page=2", "list"],
];
const ADV12_D = [
  "@RestControllerAdvice",
  "public class GlobalExceptionHandler {",
  "  @ExceptionHandler(",
  "      MethodArgumentNotValidException.class)",
  "    ResponseEntity.status(400).body(...)",
  "  @ExceptionHandler(",
  "      OrderNotFoundException.class)",
  "    ResponseEntity.status(404).body(...)",
  "}",
];
const ADV12_M = [
  "@RestControllerAdvice",
  "class GlobalExceptionHandler {",
  "@ExceptionHandler(",
  "MethodArgumentNotValidException.class)",
  "ResponseEntity.status(400).body(...)",
  "@ExceptionHandler(",
  "OrderNotFoundException.class)",
  "ResponseEntity.status(404).body(...)",
  "}",
];
/* 도장: [상태 번호, 그 번호가 있는 줄, 밝힐 줄들] */
const STAMPS12 = [
  ["400", 4, [2, 3, 4]],
  ["404", 7, [5, 6, 7]],
];
const CTRL12_D = ["@PostMapping", "create(@Valid @RequestBody", "    OrderCreateRequest req) {", "  OrderResponse res = service.create(req);", "  return ResponseEntity.status(201).body(res);", "}"];
const CTRL12_M = ["@PostMapping", "create(@Valid @RequestBody", "    OrderCreateRequest req) {", "  OrderResponse res =", "    service.create(req);"];

function mw12(g, s, px, wgt = 600) {
  const c = g.ctx;
  c.save();
  D.font(g, px, wgt, MONO);
  const w = c.measureText(s).width;
  c.restore();
  return w;
}
function codeW12(g, lines, px, pad = 16) {
  return Math.max(...lines.map((l) => mw12(g, l, px)), 60) + pad * 2;
}

function lay12(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      px: 13,
      box: { x: G.x + 4, w: 300, h: 44, y0: G.y + 10, gap: 52 },
      adv: { x: G.x + 4, y: G.y + 400, pad: 10 },
      trunk: G.x + G.w - 8,
      ctrl: { x: G.x + 4, y: G.y + 10, w: 306 },
    };
  }
  const px = 15;
  const advW = codeW12(g, ADV12_D, px);
  return {
    m,
    px,
    box: { x: G.x + 10, w: 270, h: 54, y0: G.y + 120, gap: 92 },
    adv: { x: G.x + G.w - 10 - advW, y: G.y + 150, w: advW, pad: 16 },
    ctrl: { x: G.x + 10, y: G.y + 120 },
  };
}

/** 주소 짝 상자 하나. (x, y) = 왼쪽 위. */
function pair12(g, x, y, w, h, [addr, fn], o = {}) {
  const a = o.alpha ?? 1;
  const px = g.m ? 13 : 15;
  D.rect(g, x, y, w, h, { color: tint(C_.ctrl, 0.07), stroke: C_.ctrl, sw: 1.4, r: 10, alpha: a, glow: o.glow ?? 0 });
  D.text(g, addr, x + 14, y + h / 2 + px * 0.36, { px, w: 800, fam: "mono", color: C_.ctrl, alpha: a });
  const aw = mw12(g, addr, px, 800);
  D.text(g, `→ ${fn}`, x + 14 + aw + 10, y + h / 2 + px * 0.36, { px, w: 700, fam: "mono", color: C_.ink2, alpha: a });
  return { x, y, w, h, right: x + w, cy: y + h / 2 };
}

/** 상태 번호 도장(빨간 네모 안 흰 숫자). (x, y) = 가운데. */
function stamp12(g, s, x, y, k, o = {}) {
  if (k <= 0) return 0;
  const px = o.px ?? (g.m ? 15 : 17);
  const st = E.stamp(k);
  const w = mw12(g, s, px, 900) + 18;
  const h = px + 12;
  const a = Math.min(1, k * 2.5) * (o.alpha ?? 1);
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: C_.bad, r: 6, alpha: a, glow: 14 * st });
  D.text(g, s, x, y + px * 0.36, { px: px * (0.75 + 0.25 * st), w: 900, fam: "mono", color: "#1a0606", align: "center", alpha: a });
  return w;
}

scene({
  id: "s12",
  len: 330,
  ...T("s12", [0, 0.33, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay12(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.4) * 0.5 + 0.5;
    // 박자 1: 예외 선 셋이 차례로 한 곳으로
    const ek = PAIRS12.map((_, i) => E.inOut(seg(p, 0.04 + i * 0.08, 0.15 + i * 0.08)));
    const gk = seg(p, 0.27, 0.31); // 모이는 줄이 밝음
    // 박자 2: 핸들러 줄이 차례로 밝고 도장이 튀어나옴
    const sk = STAMPS12.map((_, i) => seg(p, 0.36 + i * 0.13, 0.46 + i * 0.13));
    const ok = seg(p, 0.58, 0.64); // 도장이 밖으로(프론트 쪽)
    // 박자 3: 상자 둘 사라짐 → 첫 상자가 코드로 펼쳐짐 → try-catch 떠올랐다 지워짐
    const f3 = seg(p, 0.68, 0.74);
    const x3 = E.out(seg(p, 0.7, 0.8));
    const t3 = seg(p, 0.8, 0.86);
    const s3 = seg(p, 0.87, 0.94);

    D.grid(g, 0.45);

    // ── 핸들러 카드(global/) ──
    const advLines = m ? ADV12_M : ADV12_D;
    const hiA = [];
    if (gk > 0 || p >= 0.33) hiA.push(0);
    STAMPS12.forEach(([, , rows], i) => {
      if (sk[i] > 0) hiA.push(...rows);
    });
    const adv = W.code(g, L.adv.x, L.adv.y, advLines, { title: "GlobalExceptionHandler.java", color: C_.ctrl, px: L.px, pad: L.adv.pad, hi: hiA.length ? hiA : undefined, dim: 0.42, glow: gk > 0 && gk < 1 ? 16 * gk : 0 });
    const meet = { x: m ? adv.x + adv.w : adv.x - 6, y: adv.lines[0].cy };
    D.text(g, "한 곳", m ? adv.x + adv.w - 12 : adv.x + adv.w - 12, adv.y + L.px + 7, { px: m ? 13 : 14, w: 800, color: C_.ctrl, align: "right", alpha: 0.9 });

    // ── 주소 짝 상자 셋(박자 3에서 둘은 사라지고 첫 상자는 코드로) ──
    const boxes = [];
    PAIRS12.forEach((pair, i) => {
      const y = L.box.y0 + i * L.box.gap;
      const a = i === 0 ? 1 - x3 : 1 - f3;
      if (a <= 0) {
        boxes.push({ x: L.box.x, y, w: L.box.w, h: L.box.h, right: L.box.x + L.box.w, cy: y + L.box.h / 2 });
        return;
      }
      boxes.push(pair12(g, L.box.x, y, L.box.w, L.box.h, pair, { alpha: a, glow: ek[i] > 0 && ek[i] < 1 ? 14 : 0 }));
    });
    if (f3 <= 0) D.text(g, "OrderController.java", L.box.x, L.box.y0 - 12, { px: m ? 13 : 14, w: 700, fam: "mono", color: C_.ctrl, alpha: 0.9 });

    // ── 예외 선: 상자 오른쪽 끝에서 빨간 점이 튀어 한 곳으로 ──
    const lineA = 1 - f3;
    boxes.forEach((b, i) => {
      const k = ek[i];
      if (k <= 0 || lineA <= 0) return;
      const sx = b.right + 2;
      const sy = b.cy;
      let pts;
      if (m) {
        const tx = L.trunk;
        pts = [[sx, sy], [tx, sy], [tx, meet.y], [meet.x + 2, meet.y]];
      } else {
        const mx = lerp(sx, meet.x, 0.42 + i * 0.06);
        pts = [[sx, sy], [mx, sy], [mx + 50, meet.y], [meet.x, meet.y]];
      }
      D.poly(g, pts, k, { color: C_.bad, w: 2, dash: [6, 5], alpha: 0.85 * lineA, glow: 8 });
      D.dot(g, sx, sy, 5, { color: C_.bad, glow: 12, alpha: lineA });
      if (i === 0) D.text(g, "예외", sx + 10, sy - 10, { px: m ? 13 : 14, w: 800, color: C_.bad, alpha: lineA * Math.min(1, k * 3) });
    });
    if (gk > 0) D.dot(g, meet.x, meet.y, 6 + 6 * gk, { fill: false, ring: C_.bad, ringW: 2, alpha: lineA * (1 - gk * 0.5), glow: 12 });

    // ── 박자 2: 상태 번호 도장 ──
    STAMPS12.forEach(([num, row], i) => {
      const k = sk[i];
      if (k <= 0) return;
      const ln = adv.lines[row];
      const line = advLines[row];
      const i0 = line.indexOf(num);
      const nx = ln.x + mw12(g, line.slice(0, i0), L.px) + mw12(g, num, L.px) / 2;
      // 숫자 둘레가 먼저 빨갛게
      D.rect(g, nx - mw12(g, num, L.px) / 2 - 5, ln.cy - L.px * 0.75 - 2, mw12(g, num, L.px) + 10, L.px * 1.5 + 4, { stroke: C_.bad, sw: 1.4, r: 5, alpha: Math.min(1, k * 3) * (1 - f3 * 0.85) });
      // 도장이 튀어나와 프론트 쪽(왼쪽)으로
      const outK = E.out(seg(k, 0.3, 1));
      const ox = m ? nx : lerp(nx, adv.x - 36 - 46 * ok, outK);
      const oy = m ? lerp(ln.cy, ln.cy - 26, outK) : ln.cy;
      const sa = 1 - f3 * 0.85; // 박자 3에서는 물러난다(try-catch 자리)
      stamp12(g, num, ox, oy, seg(k, 0.3, 0.7) + 0.3 * seg(k, 0.7, 1), { alpha: sa });
      if (!m && ok > 0 && outK >= 1) D.arrow(g, ox - 30, oy, ox - 30 - 40 * ok, oy, { color: C_.bad, w: 2, head: 10, alpha: ok * sa });
    });

    // ── 박자 3: 첫 상자가 create 코드로 펼쳐지고 try-catch가 떠올랐다 지워진다 ──
    let notryX = boxes[0].x + boxes[0].w / 2;
    let notryY = boxes[0].cy;
    if (m) notryY = boxes[0].y + boxes[0].h;
    if (x3 > 0) {
      const lines = m ? CTRL12_M : CTRL12_D;
      const ctrl = W.code(g, L.ctrl.x, L.ctrl.y, lines, { title: "OrderController.java", color: C_.ctrl, px: L.px, w: m ? L.ctrl.w : undefined, alpha: Math.min(1, x3 * 1.5), k: x3, hi: s3 >= 1 ? [3] : undefined, dim: 0.75 });
      // try-catch 괄호(흐리게): 3 · 4번째 줄을 오른쪽에서 감싼다
      if (t3 > 0) {
        const l3 = ctrl.lines[3];
        const l4 = ctrl.lines[4];
        const bx = m ? ctrl.x + ctrl.w - 12 : ctrl.x + ctrl.w - 8;
        const y0 = l3.y - 2;
        const y1 = l4.y + l4.h + 2;
        const ga = (1 - s3 * 0.85) * Math.min(1, t3 * 2);
        D.poly(g, [[bx - 10, y0], [bx, y0], [bx, y1], [bx - 10, y1]], E.out(t3), { color: C_.ink3, w: 2, dash: [5, 4], alpha: ga });
        const lx = m ? bx - 10 : bx + 14;
        const ly = (y0 + y1) / 2 + 5;
        D.text(g, "try-catch", lx, ly, { px: m ? 13 : 15, w: 800, fam: "mono", color: C_.ink3, align: m ? "right" : "left", alpha: ga });
        // 빨간 줄로 지움
        if (s3 > 0) {
          const tw = mw12(g, "try-catch", m ? 13 : 15, 800);
          const x0 = m ? lx - tw - 4 : lx - 4;
          const x1 = m ? lx + 4 : lx + tw + 4;
          D.line(g, x0, ly - 5, lerp(x0, x1, E.out(s3)), ly - 5, { color: C_.bad, w: 3, alpha: 1 });
        }
      }
      // 지워진 뒤: 예외는 그대로 핸들러로(점선이 카드에서 다시 뻗는다)
      if (s3 > 0.5) {
        const k = seg(s3, 0.5, 1);
        const l3 = ctrl.lines[3];
        const sx = m ? ctrl.x + ctrl.w : l3.x + l3.w + 10;
        const sy = l3.cy;
        const pts = m ? [[sx, sy], [L.trunk, sy], [L.trunk, meet.y], [meet.x + 2, meet.y]] : [[sx, sy], [lerp(sx, meet.x, 0.5), sy], [lerp(sx, meet.x, 0.5) + 50, meet.y], [meet.x, meet.y]];
        D.poly(g, pts, k, { color: C_.bad, w: 2, dash: [6, 5], alpha: 0.85, glow: 8 });
        D.dot(g, sx, sy, 5, { color: C_.bad, glow: 12 });
      }
    }

    /* 시선 자리 */
    g.mark("advice", meet.x + (m ? -12 : 12), meet.y);
    g.mark("handler", adv.lines[2].x + 12, adv.lines[2].cy);
    g.mark("notry", notryX, notryY);
  },
});
