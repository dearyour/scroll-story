/* s09 값 받기와 돌려주기 · 왼쪽 위 주소 `GET /orders/1031?page=2`, 오른쪽에 OrderController 카드(값 받는 세 메서드).
   첫 박자에 주소 속 숫자 1031이 떨어져 나와 위로 포물선을 그리며 `get(@PathVariable Long id)` 줄 끝에 표로 꽂히고, 이어 ?page=2의 2가 `list(@RequestParam int page)` 줄 끝에 꽂혀요.
   두 번째 박자에 왼쪽 아래 본문 JSON 알약 `{ "menu": "아메리카노", "qty": 1 }`이 `@RequestBody` 낱말로 빨려 들어가고, 카드 아래에서 record 모양 상자
   OrderCreateRequest(menu · qty 두 칸)가 튀어나와요(JSON이 자바 객체로). 세 번째 박자에 `.status(201)` 줄에서 201 도장이 찍혀 떠오르고,
   포물선을 그리며 오른쪽 위 「프론트」로 날아가요(응답은 상태 번호까지). */

const CODE09 = ['@GetMapping("/{id}")', "get(@PathVariable Long id)", "@GetMapping", "list(@RequestParam int page)", "@PostMapping", "create(@RequestBody", "  OrderCreateRequest req)", "  return ResponseEntity.status(201)", "    .body(res);"];
const URL09 = "GET /orders/1031?page=2";
const REQ09 = [["menu", '"아메리카노"'], ["qty", "1"]];

function lay09(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      url: { x: G.x, y: G.y + 165, px: 15 },
      front: { x: G.x + G.w - 30, y: G.y + 165 },
      card: { x: G.x, y: G.y + 215, w: G.w, px: 13 },
      json: { x: G.x + G.w / 2, y: G.y + 600, s: 0.75 },
      rec: { x: G.x + G.w / 2 - 95, y: G.y + 568, w: 190, h: 70 },
    };
  }
  const cardW = 347;
  return {
    m,
    url: { x: G.x + 110, y: G.y + 60, px: 20 },
    front: { x: G.x + G.w - 50, y: G.y + 48 },
    card: { x: G.x + G.w - cardW, y: G.y + 120, w: cardW, px: 15 },
    json: { x: G.x + 190, y: G.y + 490, s: 1 },
    rec: { x: G.x + G.w - cardW + 40, y: G.y + 430, w: 230, h: 84 },
  };
}

/** 값 표(1031 · 2 · 201). (x, y) = 가운데. */
function val09(g, s, x, y, col, o = {}) {
  const px = o.px ?? (g.m ? 13 : 15);
  g.ctx.save();
  D.font(g, px, 800, MONO);
  const w = g.ctx.measureText(s).width + 16;
  g.ctx.restore();
  const h = px + 8;
  const a = o.alpha ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: tint(col, 0.2), stroke: col, sw: 1.4, r: 6, alpha: a, glow: o.glow ?? 10 });
  D.text(g, s, x, y + px * 0.36, { px, w: 800, fam: "mono", color: col, align: "center", alpha: a });
  return w;
}

/** (x0,y0) → (x1,y1) 위로 솟는 포물선. */
function arc09(x0, y0, x1, y1, k, lift) {
  const t = E.inOut(k);
  return [lerp(x0, x1, t), lerp(y0, y1, t) - Math.sin(Math.PI * t) * lift];
}

/** record 모양 상자 OrderCreateRequest(menu · qty). (x, y) = 왼쪽 위. */
function rec09(g, x, y, w, h, k) {
  if (k <= 0) return;
  const st = E.stamp(k);
  const a = Math.min(1, k * 3);
  const c = g.ctx;
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.scale(0.5 + 0.5 * st, 0.5 + 0.5 * st);
  c.translate(-w / 2, -h / 2);
  D.rect(g, 0, 0, w, h, { color: "rgba(10,10,13,0.9)", stroke: C_.dto, sw: 1.5, r: 10, alpha: a, glow: 12 });
  D.text(g, "OrderCreateRequest", 12, 19, { px: g.m ? 12 : 13, w: 800, fam: "mono", color: C_.dto, alpha: a });
  const px = g.m ? 13 : 14;
  REQ09.forEach(([k2, v], i) => {
    const yy = 42 + i * (px + 6);
    D.text(g, k2, 12, yy, { px, w: 700, fam: "mono", color: C_.ink2, alpha: a });
    D.text(g, v, w - 12, yy, { px, w: 800, fam: "mono", color: C_.amber, align: "right", alpha: a });
  });
  c.restore();
}

scene({
  id: "s09",
  len: 340,
  ...T("s09", [0, 0.33, 0.66]),
  draw(g, p) {
    const { m } = g;
    const L = lay09(g);
    const cpx = L.card.px;
    const cw = cpx * 0.6; // 코드 글자 너비
    const uw = L.url.px * 0.6;

    // ── 시간표 ──
    const d1 = seg(p, 0.03, 0.14); // 1031 → id
    const d2 = seg(p, 0.17, 0.28); // 2 → page
    const j1 = seg(p, 0.36, 0.48); // JSON → @RequestBody
    const r1 = seg(p, 0.5, 0.58); // record 상자
    const s1 = seg(p, 0.68, 0.73); // 201 도장
    const s2 = seg(p, 0.75, 0.9); // 201 → 프론트

    D.grid(g, 0.45);

    // ── 주소 ──
    g.ctx.save();
    D.font(g, L.url.px, 800, MONO);
    const urlW = g.ctx.measureText(URL09).width;
    g.ctx.restore();
    const ux = L.url.x;
    const uy = L.url.y;
    D.text(g, URL09, ux, uy, { px: L.url.px, w: 800, fam: "mono", color: C_.ink2 });
    // 숫자는 주황으로 덧칠(값이라는 표시)
    const x1031 = ux + (urlW / URL09.length) * 12;
    const x2 = ux + (urlW / URL09.length) * 22;
    D.text(g, "1031", x1031, uy, { px: L.url.px, w: 800, fam: "mono", color: d1 > 0 ? C_.row : C_.amber, glow: d1 > 0 && d1 < 1 ? 10 : 0 });
    D.text(g, "2", x2, uy, { px: L.url.px, w: 800, fam: "mono", color: d2 > 0 ? C_.row : C_.amber, glow: d2 > 0 && d2 < 1 ? 10 : 0 });
    D.text(g, "주소", ux, uy - L.url.px - 6, { px: m ? 12 : 13, w: 800, color: C_.ink3 });
    D.text(g, "프론트", L.front.x, L.front.y, { px: m ? 13 : 15, w: 700, color: C_.ink3, align: "center" });

    // ── 카드 ──
    let hi = null;
    if (p >= 0.67) hi = [7];
    else if (p >= 0.33) hi = [5];
    else if (d2 > 0) hi = [1, 3];
    else if (d1 > 0) hi = [1];
    const CODE = m ? CODE09.slice(0, 8) : CODE09; // 모바일은 `.body(res);` 줄을 뺀다(화면 높이)
    const card = W.code(g, L.card.x, L.card.y, CODE, { title: "controller/OrderController.java", color: C_.ctrl, hi, px: cpx, w: L.card.w, dim: 0.5 });
    const lineEnd = (i) => [card.lines[i].x + CODE09[i].length * cw + 12, card.lines[i].cy];

    // ── 첫 박자: 숫자가 주소에서 떨어져 변수 옆에 꽂힌다 ──
    const drop = (s, xs, k, li) => {
      if (k <= 0) return;
      const [ex, ey] = lineEnd(li);
      const w = (s.length * cw) + 16;
      const tx = ex + w / 2;
      const [x, y] = k < 1 ? arc09(xs + (s.length * uw) / 2, uy - L.url.px * 0.35, tx, ey, k, m ? 24 : 70) : [tx, ey];
      val09(g, s, x, y, C_.row, { glow: k < 1 ? 16 : 8 });
    };
    drop("1031", x1031, d1, 1);
    drop("2", x2, d2, 3);

    // ── 둘째 박자: 본문 JSON → @RequestBody → record 상자 ──
    if (j1 > 0) {
      const l5 = card.lines[5];
      const tokX = l5.x + (7 + 6) * cw; // @RequestBody 가운데
      const tokY = l5.cy;
      const t = E.inOut(j1);
      const x = lerp(L.json.x, tokX, t);
      const y = lerp(L.json.y, tokY, t) + (m ? 0 : Math.sin(Math.PI * t) * 60);
      const sc = L.json.s * (1 - 0.6 * seg(j1, 0.6, 1));
      if (j1 < 1) W.req(g, x, y, { s: sc, text: REQ.json, alpha: 1 - seg(j1, 0.85, 1), glow: 16 });
      if (j1 >= 1 && r1 <= 0) W.anno(g, "@RequestBody", tokX, tokY, C_.ctrl, { px: cpx, glow: 20, padX: 6 });
    } else if (p >= 0.33) {
      W.req(g, L.json.x, L.json.y, { s: L.json.s, text: REQ.json, glow: 14 });
    }
    if (p >= 0.33 && p < 0.36) {
      // 둘째 박자 읽기 구간: 본문 JSON은 제자리
    }
    rec09(g, L.rec.x, L.rec.y, L.rec.w, L.rec.h, r1);

    // ── 셋째 박자: 201 도장 → 프론트 ──
    if (s1 > 0) {
      const l7 = card.lines[7];
      const x0 = l7.x + 31.5 * cw;
      const y0 = l7.cy;
      const fx = L.front.x;
      const fy = L.front.y + (m ? 22 : 26);
      let x = x0;
      let y = y0;
      if (s2 > 0) [x, y] = arc09(x0, y0, fx, fy, s2, m ? 30 : 90);
      const st = E.stamp(s1);
      g.ctx.save();
      g.ctx.translate(x, y);
      g.ctx.scale(0.5 + 0.5 * st, 0.5 + 0.5 * st);
      val09(g, "201", 0, 0, C_.ok, { px: m ? 15 : 18, glow: 14 + 10 * (s2 >= 1 ? 1 : 0) });
      g.ctx.restore();
    }

    /* 시선 자리 */
    const px0 = m ? L.card.x + 16 : L.card.x - 8;
    g.mark("path", x1031 + 2 * uw, uy - L.url.px * 0.35);
    g.mark("body", px0, card.lines[5].cy);
    g.mark("status", px0, card.lines[7].cy);
  },
});
