/* s27 줄임말 — 줄임말 다섯(DTO · JPA · DI · CRUD · REST)이 위 한 줄에 알약으로 떠 있어요. 박자마다 하나가 무대 자리로 내려와 커지고,
   풀어 쓴 영어가 작은 라벨로 위에 붙고, 그 옆에 뜻 그림이 펼쳐져요. 박자 끝에 그림이 접히고 다음 알약이 내려와요.
   DTO: JSON 카드의 "menu" · "qty" 줄에서 선이 돌아 나와 record의 menu · qty 줄에 맞물려요.
   JPA: Order 클래스 카드와 orders 테이블 사이에 「약속」 다리가 걸리고, Hibernate 알약이 다리를 건너 한 줄을 실어 나르면 칸이 하나씩 채워져요.
   DI: 빈 선반의 OrderRepository · KafkaTemplate이 생성자 줄로 날아와 꽂히고 그 줄이 밝아져요.
   CRUD: 테이블 한 줄이 생기고(save), 꺼내지고(findById), PAID → READY로 고쳐지고(save), 지워져요(delete).
   REST: GET /orders/1이 타자로 찍히고, /orders가 서랍(자원)을, 1이 그 안의 줄을 가리키면 그 줄이 서랍에서 나와요. */
const A27 = [0, 0.2, 0.4, 0.6, 0.8];
const TERMS27 = [
  { s: "DTO", en: "Data Transfer Object", c: C_.dto },
  { s: "JPA", en: "Java Persistence API", c: C_.domain },
  { s: "DI", en: "Dependency Injection", c: C_.svc },
  { s: "CRUD", en: "Create Read Update Delete", c: C_.repo },
  { s: "REST", en: "Representational State Transfer", c: C_.ctrl },
];

function lay27(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      row: { y: G.y + 36, xs: (i) => G.x + 30 + i * 57, px: 13 },
      stage: { x: G.x + 143, y: G.y + 118, px: 22 },
      Z: { x: G.x, y: G.y + 310, w: 287, h: 352 },
    };
  }
  const ox = G.x + Math.max(0, (G.w - 998) / 2);
  const oy = G.y;
  return {
    m,
    row: { y: oy + 30, xs: (i) => ox + 80 + i * 120, px: 16 },
    stage: { x: ox + 265, y: oy + 180, px: 26 },
    Z: { x: ox + 540, y: oy + 70, w: 458, h: Math.min(440, G.h - 90) },
  };
}

/** 한글 표(만들기 · 읽기 같은 말). (x, y) = 가운데. 돌려주는 값: 너비. */
function chip27(g, s, x, y, col, o = {}) {
  const px = o.px ?? (g.m ? 13 : 15);
  const c = g.ctx;
  c.save();
  D.font(g, px, 800, SANS);
  const w = c.measureText(s).width + (o.padX ?? 12) * 2;
  c.restore();
  const h = px + (g.m ? 12 : 14);
  const a = o.alpha ?? 1;
  const on = o.on ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: tint(col, 0.06 + 0.16 * on), stroke: col, sw: 1.5, r: h / 2, alpha: a * (0.55 + 0.45 * on), glow: o.glow ?? 14 * on });
  D.text(g, s, x, y + px * 0.36, { px, w: 800, color: on > 0.5 ? C_.ink : col, align: "center", alpha: a * (0.6 + 0.4 * on) });
  return w;
}

/** 테이블 한 판(머리 줄 + 몸 한 줄). cols = [{ h, w }]. 돌려주는 값: 칸 자리. */
function table27(g, x, y, cols, o = {}) {
  const px = o.px ?? (g.m ? 13 : 15);
  const hh = o.hh ?? (g.m ? 28 : 30);
  const rh = o.rh ?? (g.m ? 34 : 40);
  const col = o.color ?? C_.db;
  const a = o.alpha ?? 1;
  const w = cols.reduce((s, c) => s + c.w, 0);
  if (o.title) D.text(g, o.title, x + 2, y - 8, { px, w: 800, fam: "mono", color: col, alpha: a });
  D.rect(g, x, y, w, hh + rh, { color: "rgba(10,10,13,0.86)", stroke: col, sw: 1.5, r: 8, alpha: a, glow: o.glow ?? 0 });
  D.rect(g, x + 1, y + 1, w - 2, hh - 1, { color: tint(col, 0.14), r: 7, alpha: a });
  D.line(g, x, y + hh, x + w, y + hh, { color: col, alpha: 0.7 * a });
  let cx = x;
  const cells = [];
  cols.forEach((c, i) => {
    if (i) D.line(g, cx, y + 4, cx, y + hh + rh - 4, { color: tint(col, 0.35), alpha: a });
    D.text(g, c.h, cx + 10, y + hh / 2 + px * 0.36, { px, w: 700, fam: "mono", color: col, alpha: a });
    cells.push({ x: cx, w: c.w, cx: cx + c.w / 2, cy: y + hh + rh / 2, y: y + hh });
    cx += c.w;
  });
  return { x, y, w, h: hh + rh, cells, rh, px };
}
/** 테이블 몸 한 줄의 값들. off = [dx, dy]로 밀어 그리면 꺼내는 그림이 된다. */
function rowVals27(g, tb, vals, o = {}) {
  const [dx, dy] = o.off ?? [0, 0];
  tb.cells.forEach((c, i) => {
    if (vals[i] == null) return;
    const on = o.on ? o.on[i] : 1;
    if (on <= 0) return;
    D.text(g, vals[i], c.x + 10 + dx, c.cy + tb.px * 0.36 + dy, { px: tb.px, w: 700, fam: "mono", color: o.colors?.[i] ?? C_.ink, alpha: (o.alpha ?? 1) * on });
  });
}

/* ── 1. DTO: JSON의 두 칸이 record의 두 줄에 맞물려요 ── */
function pic27dto(g, Z, u, a, col) {
  const m = g.m;
  const px = m ? 13 : 16;
  const ja = E.out(seg(u, 0, 0.15));
  const jx = m ? Z.x + 10 : Z.x + 60;
  const js = W.code(g, jx - (1 - ja) * 20, Z.y + (m ? 0 : 8), ["{", '  "menu": "아메리카노",', '  "qty": 1', "}"], { title: "JSON", color: C_.row, px, alpha: a * ja });
  const tk = seg(u, 0.15, 0.5);
  if (tk <= 0) return;
  const l1 = seg(u, 0.52, 0.7);
  const l2 = seg(u, 0.74, 0.92);
  const hi = [];
  if (l1 >= 1) hi.push(1);
  if (l2 >= 1) hi.push(2);
  const dt = W.code(g, jx, js.y + js.h + (m ? 22 : 48), ["record OrderCreateRequest(", "  @NotBlank String menu,", "  @Min(1) int qty", ") {}"], { title: "OrderCreateRequest.java", color: col, px, k: tk, alpha: a, hi: hi.length ? hi : undefined, dim: 0.55 });
  // 선: JSON 줄 오른쪽에서 나와 오른쪽 가장자리를 돌아 record 줄로 들어가요(안쪽 U · 바깥 U)
  const U = (i, xm, k) => {
    if (k <= 0) return;
    const y1 = js.lines[i].cy;
    const y2 = dt.lines[i].cy;
    D.poly(g, [[js.x + js.w, y1], [xm, y1], [xm, y2], [dt.x + dt.w, y2]], k, { color: col, w: 1.6, dash: [4, 4], alpha: a * 0.9, glow: 6 });
    if (k >= 1) D.dot(g, dt.x + dt.w, y2, 3.5, { color: col, glow: 8, alpha: a });
  };
  U(1, Math.max(js.x + js.w, dt.x + dt.w) + (m ? 14 : 26), l1);
  U(2, Math.max(js.x + js.w, dt.x + dt.w) + (m ? 28 : 50), l2);
}

/* ── 2. JPA: 클래스 카드와 테이블 사이 「약속」 다리, Hibernate가 한 줄을 실어 날라요 ── */
function pic27jpa(g, Z, u, a, col) {
  const m = g.m;
  const px = m ? 13 : 16;
  const ca = E.out(seg(u, 0, 0.15));
  const hb = seg(u, 0.4, 0.75); // Hibernate가 건너감
  const fill = [seg(u, 0.76, 0.82), seg(u, 0.83, 0.89), seg(u, 0.9, 0.96)]; // id · menu · qty 칸이 채워짐
  const hi = [];
  fill.forEach((f, i) => {
    if (f > 0) hi.push(i + 2);
  });
  const cw = (m ? 20 * 7.8 : 20 * 9.6) + 32;
  const cd = W.code(g, Z.x + (Z.w - cw) / 2, Z.y, ["@Entity", "public class Order {", "  private Long id;", "  private String menu;", "  private int qty;", "}"], { title: "Order.java", color: col, px, w: cw, alpha: a * ca, hi: hi.length ? hi : undefined, dim: 0.55 });
  const cols = m ? [{ h: "id", w: 56 }, { h: "menu", w: 114 }, { h: "qty", w: 50 }] : [{ h: "id", w: 84 }, { h: "menu", w: 150 }, { h: "qty", w: 70 }];
  const tw = cols.reduce((s, c) => s + c.w, 0);
  const ty = m ? Z.y + 255 : Z.y + 318;
  const tb = table27(g, Z.x + (Z.w - tw) / 2, ty, cols, { title: "orders", color: C_.db, px, alpha: a * ca, glow: hb >= 1 ? 10 : 0, rh: m ? 34 : 46 });
  rowVals27(g, tb, ["1031", "아메리카노", "1"], { on: fill.map((f) => E.out(f)), alpha: a, colors: [C_.amber, C_.ink, C_.amber] });
  // 다리(약속)
  const bk = E.reveal(seg(u, 0.15, 0.35));
  if (bk <= 0) return;
  const bx = Z.x + Z.w / 2;
  const y1 = cd.y + cd.h + 6;
  const y2 = ty - (m ? 14 : 22);
  const yc = (y1 + y2) / 2;
  D.poly(g, [[bx, yc], [bx, lerp(yc, y1 + 8, bk)]], 1, { color: C_.ink2, w: 1.6, dash: [5, 5], alpha: a * 0.8 });
  D.poly(g, [[bx, yc], [bx, lerp(yc, y2 - 8, bk)]], 1, { color: C_.ink2, w: 1.6, dash: [5, 5], alpha: a * 0.8 });
  if (bk >= 1) {
    D.arrow(g, bx, yc, bx, y1 + 2, { color: C_.ink2, w: 1.6, head: 10, alpha: a * 0.8 });
    D.arrow(g, bx, yc, bx, y2 - 2, { color: C_.ink2, w: 1.6, head: 10, alpha: a * 0.8 });
  }
  D.text(g, "약속", bx + (m ? 14 : 18), yc + 5, { px: m ? 13 : 15, w: 800, color: C_.ink2, alpha: a * bk });
  // Hibernate 알약이 다리를 타고 내려가요(실어 나르는 한 줄은 알약 아래 작은 점 셋)
  if (hb > 0 && hb < 1) {
    const k = E.inOut(hb);
    const hy = lerp(y1 + 10, y2 - 28, k);
    const hx = bx - (m ? 60 : 72);
    W.anno(g, "Hibernate", hx, hy, C_.ink, { px: m ? 13 : 14, fill: tint(C_.domain, 0.22), text: C_.ink, glow: 16, alpha: a });
    [C_.amber, C_.ink, C_.amber].forEach((cc, i) => D.dot(g, hx - 16 + i * 16, hy + (m ? 16 : 18), 3, { color: cc, glow: 6, alpha: a }));
  } else if (hb >= 1) {
    W.anno(g, "Hibernate", bx - (m ? 60 : 72), y2 - 28, C_.ink, { px: m ? 13 : 14, fill: tint(C_.domain, 0.22), text: C_.ink, glow: 8, alpha: a * 0.9 });
  }
}

/* ── 3. DI: 빈 선반의 둘이 생성자 줄로 날아와 꽂혀요 ── */
function pic27di(g, Z, u, a, col) {
  const m = g.m;
  const px = m ? 13 : 16;
  const sa = E.out(seg(u, 0, 0.12));
  const f1 = seg(u, 0.18, 0.45);
  const f2 = seg(u, 0.55, 0.82);
  const f3 = seg(u, 0.86, 0.96);
  const hi = [];
  if (f1 >= 1) hi.push(1);
  if (f2 >= 1) hi.push(2, 3);
  if (f3 > 0) hi.push(4, 5);
  // 선반
  const sy = m ? Z.y + 14 : Z.y;
  const sh = m ? 58 : 70;
  W.box(g, Z.x, sy, Z.w, sh, m ? "" : "빈", C_.ink2, { px: 15, alpha: a * sa, r: 10 });
  if (m) D.text(g, "빈", Z.x + 2, Z.y + 6, { px: 13, w: 800, color: C_.ink2, alpha: a * sa });
  D.line(g, Z.x + 10, sy + sh - 8, Z.x + Z.w - 10, sy + sh - 8, { color: C_.line2, alpha: a * sa });
  const beans = [
    { s: "OrderRepository", c: C_.repo, x: m ? Z.x + 12 : Z.x + 60, w: (m ? 15 * 7.8 : 15 * 9.6) + 20 },
    { s: "KafkaTemplate", c: C_.kafka, x: m ? Z.x + 12 + 15 * 7.8 + 30 : Z.x + 250, w: (m ? 13 * 7.8 : 13 * 9.6) + 20 },
  ];
  const by = sy + (m ? 14 : 20);
  const bh = m ? 30 : 32;
  // 생성자 카드
  const cd = W.code(g, Z.x, sy + sh + (m ? 24 : 46), ["public OrderService(", "    OrderRepository orders,", "    KafkaTemplate<String,", "      OrderCreatedEvent> kafka) {", "  this.orders = orders;", "  this.kafka = kafka;", "}"], { title: "OrderService.java", color: col, px, alpha: a * sa, hi: hi.length ? hi : undefined, dim: 0.5 });
  const land = [cd.lines[1], cd.lines[2]];
  beans.forEach((b, i) => {
    const f = i === 0 ? f1 : f2;
    const k = E.inOut(f);
    // 선반 자리(빈 칸이 남는다)
    D.rect(g, b.x, by, b.w, bh, { stroke: b.c, sw: 1.2, r: 6, dash: [3, 4], alpha: a * sa * 0.45 });
    if (f >= 1) return;
    const tx = land[i].x + 4 * (m ? 7.8 : 9.6) + b.w / 2 - 10;
    const ty = land[i].cy;
    const x = lerp(b.x + b.w / 2, tx, k);
    const y = lerp(by + bh / 2, ty, k) - Math.sin(k * Math.PI) * (m ? 26 : 40);
    const s = lerp(1, 0.35, seg(k, 0.8, 1));
    const al = a * sa * (1 - seg(k, 0.9, 1));
    D.rect(g, x - (b.w * s) / 2, y - (bh * s) / 2, b.w * s, bh * s, { color: tint(b.c, 0.18), stroke: b.c, sw: 1.5, r: 6 * s, alpha: al, glow: 12 });
    D.text(g, b.s, x, y + px * 0.36 * s, { px: Math.max(13, px * s), w: 800, fam: "mono", color: b.c, align: "center", alpha: al * (s > 0.6 ? 1 : 0) });
  });
}

/* ── 4. CRUD: 테이블 한 줄이 생기고 · 꺼내지고 · 고쳐지고 · 지워져요 ── */
const CRUD27 = [
  { k: "만들기", fn: "save" },
  { k: "읽기", fn: "findById" },
  { k: "고치기", fn: "save" },
  { k: "지우기", fn: "delete" },
];
function pic27crud(g, Z, u, a, col) {
  const m = g.m;
  const px = m ? 13 : 16;
  const sa = E.out(seg(u, 0, 0.1));
  const ph = [seg(u, 0.12, 0.3), seg(u, 0.34, 0.52), seg(u, 0.56, 0.74), seg(u, 0.78, 0.96)];
  const slot = Z.w / 4;
  const cy0 = Z.y + (m ? 20 : 30);
  const chips = CRUD27.map((c, i) => {
    const on = ph[i] > 0 && ph[i] < 1 ? 1 : ph[i] >= 1 ? 0.45 : 0;
    const x = Z.x + slot * (i + 0.5);
    chip27(g, c.k, x, cy0, col, { px: m ? 13 : 17, alpha: a * sa, on });
    D.text(g, c.fn, x, cy0 + (m ? 32 : 42), { px: m ? 13 : 14, w: 700, fam: "mono", color: ph[i] > 0 ? col : C_.ink3, align: "center", alpha: a * sa });
    return { x, y: cy0 };
  });
  const cols = m ? [{ h: "id", w: 56 }, { h: "menu", w: 136 }, { h: "status", w: 95 }] : [{ h: "id", w: 80 }, { h: "menu", w: 200 }, { h: "status", w: 150 }];
  const tw = cols.reduce((s, c) => s + c.w, 0);
  const tb = table27(g, Z.x + (Z.w - tw) / 2, Z.y + (m ? 110 : 190), cols, { title: "orders", color: C_.db, px, alpha: a * sa, rh: m ? 38 : 56, hh: m ? 28 : 36 });
  // 만들기: 줄이 표 위에서 내려와 자리에 앉아요
  const c1 = E.inOut(ph[0]);
  if (c1 > 0) {
    const del = ph[3];
    const rowA = 1 - 0.65 * E.out(del);
    const dy = (1 - c1) * -(m ? 40 : 70);
    const dx = (1 - c1) * (chips[0].x - tb.cells[0].cx);
    const upd = ph[2];
    const oldS = 1 - seg(upd, 0, 0.45);
    const newS = seg(upd, 0.55, 1);
    const st = oldS > 0 ? "PAID" : "READY";
    const c = g.ctx;
    rowVals27(g, tb, ["1031", "아메리카노", null], { off: [dx, dy], alpha: a * c1 * rowA, colors: [C_.amber, C_.ink] });
    // status 칸: PAID가 접히고 READY가 펼쳐져요
    const cell = tb.cells[2];
    const sc = oldS > 0 ? oldS : newS;
    if (sc > 0) {
      c.save();
      c.translate(cell.x + 10 + dx, cell.cy + dy);
      c.scale(1, Math.max(0.02, sc));
      D.text(g, st, 0, tb.px * 0.36, { px: tb.px, w: 700, fam: "mono", color: st === "READY" ? C_.amber : C_.ink, alpha: a * c1 * rowA });
      c.restore();
    }
    if (upd > 0 && upd < 1) D.rect(g, cell.x + 3, cell.y + 3, cell.w - 6, tb.rh - 6, { color: tint(C_.amber, 0.14), r: 5, alpha: a });
    // 지우기: 줄을 가로지르는 선
    if (del > 0) D.line(g, tb.x + 8, tb.cells[0].cy, tb.x + 8 + (tb.w - 16) * E.out(del), tb.cells[0].cy, { color: C_.bad, w: 2.2, glow: 8, alpha: a });
  }
  // 읽기: 줄의 복사본이 오른쪽 위로 나와요
  const r = ph[1];
  if (r > 0 && r < 1) {
    const k = E.inOut(r);
    const dx = k * (m ? 24 : 40);
    const dy = -k * (m ? 34 : 48);
    const al = a * (1 - seg(r, 0.7, 1));
    const y0 = tb.cells[0].y + 4;
    D.rect(g, tb.x + 4 + dx, y0 + dy, tb.w - 8, tb.rh - 8, { color: "rgba(10,10,13,0.9)", stroke: col, sw: 1.2, r: 6, alpha: al, glow: 10 });
    rowVals27(g, tb, ["1031", "아메리카노", "PAID"], { off: [dx, dy], alpha: al, colors: [C_.amber, C_.ink, C_.ink] });
  }
}

/* ── 5. REST: GET /orders/1 — /orders가 서랍(자원), 1이 그 안의 줄 ── */
function pic27rest(g, Z, u, a, col) {
  const m = g.m;
  const px = m ? 13 : 16;
  const sa = E.out(seg(u, 0, 0.08));
  const tk = seg(u, 0.05, 0.3);
  const k1 = seg(u, 0.32, 0.45); // /orders → 서랍
  const k2 = seg(u, 0.47, 0.6); // 1 → 줄
  const k3 = E.inOut(seg(u, 0.62, 0.85)); // 줄이 서랍에서 나와요
  const k4 = seg(u, 0.86, 1); // 주소 짝
  const apx = m ? 18 : 28;
  const gx = Z.x + (m ? 30 : 50);
  const gy = Z.y + (m ? 22 : 40);
  const gw = W.anno(g, "GET", gx, gy, col, { px: m ? 15 : 20, alpha: a * sa, glow: 14 });
  const ax = gx + gw / 2 + (m ? 12 : 16);
  const c = g.ctx;
  c.save();
  D.font(g, apx, 800, MONO);
  const wOrders = c.measureText("/orders").width;
  const wSlash = c.measureText("/orders/").width;
  const wOne = c.measureText("1").width;
  c.restore();
  const ay = gy + apx * 0.36;
  D.text(g, typedS("/orders/1", tk), ax, ay, { px: apx, w: 800, fam: "mono", color: C_.ink, alpha: a * sa });
  D.text(g, "메서드", gx, gy + (m ? 26 : 38), { px: m ? 13 : 14, w: 700, color: C_.ink3, align: "center", alpha: a * sa });
  D.text(g, "주소", ax + wSlash / 2, gy + (m ? 26 : 38), { px: m ? 13 : 14, w: 700, color: C_.ink3, align: "center", alpha: a * sa });
  // 서랍(자원)
  const dx = Z.x + (m ? 0 : 30);
  const dy = Z.y + (m ? 70 : 130);
  const dw = m ? Z.w : 380;
  const hh = m ? 28 : 38;
  const sh = m ? 30 : 40;
  const dh = hh + sh * 3 + 8;
  D.rect(g, dx, dy, dw, dh, { color: "rgba(10,10,13,0.86)", stroke: col, sw: 1.5, r: 10, alpha: a * sa, glow: k1 > 0 ? 8 + 10 * k1 : 0 });
  D.rect(g, dx + 1, dy + 1, dw - 2, hh - 1, { color: tint(col, 0.1 + 0.12 * k1), r: 9, alpha: a * sa });
  D.text(g, "/orders", dx + 12, dy + hh / 2 + px * 0.36, { px, w: 800, fam: "mono", color: col, alpha: a * sa });
  D.text(g, "자원", dx + dw - 12, dy + hh / 2 + 5, { px: m ? 13 : 15, w: 700, color: C_.ink2, align: "right", alpha: a * sa });
  for (let i = 0; i < 3; i++) {
    const y = dy + hh + 4 + i * sh;
    const lit = i === 0 ? k2 : 0;
    D.rect(g, dx + 8, y + 3, dw - 16, sh - 6, { stroke: i === 0 ? tint(C_.amber, 0.3 + 0.7 * lit) : C_.line2, sw: 1.2, r: 6, alpha: a * sa, color: lit > 0 ? tint(C_.amber, 0.08 * lit) : undefined });
    if (i === 0) {
      // 1번 줄: 서랍 밖으로 나와 GET 옆에 앉아요
      const sx = dx + 8;
      const sy = y + 3;
      const ex = ax + wSlash + wOne + (m ? 22 : 34);
      const ey = gy - (sh - 6) / 2;
      const x = lerp(sx, ex, k3);
      const yy = lerp(sy, ey, k3) - Math.sin(k3 * Math.PI) * (m ? 10 : 16);
      const w = lerp(dw - 16, m ? 44 : 60, k3);
      D.rect(g, x, yy, w, sh - 6, { color: tint(C_.amber, 0.16 + 0.1 * lit), stroke: C_.amber, sw: 1.4, r: 6, alpha: a * sa, glow: 6 + 14 * lit });
      D.text(g, "1", x + 12, yy + (sh - 6) / 2 + px * 0.36, { px, w: 800, fam: "mono", color: C_.amber, alpha: a * sa });
      if (k3 < 0.5) D.line(g, x + 32, yy + (sh - 6) / 2, x + w - 12, yy + (sh - 6) / 2, { color: tint(C_.amber, 0.4), alpha: a * sa * (1 - k3 * 2) });
    } else if (k3 < 1 || true) {
      D.line(g, dx + 20, y + sh / 2, dx + dw - 20, y + sh / 2, { color: C_.line2, alpha: a * sa });
    }
  }
  // 주소의 /orders 아래 밑줄 → 서랍 머리, 1 아래 밑줄 → 1번 줄
  if (k1 > 0) {
    D.line(g, ax, ay + 6, ax + wOrders * clamp(k1 * 2), ay + 6, { color: col, w: 2.5, glow: 8, alpha: a });
    const k = seg(k1, 0.5, 1);
    if (k > 0) D.poly(g, [[ax + wOrders / 2, ay + 10], [ax + wOrders / 2, dy - 6]], k, { color: col, w: 1.4, dash: [4, 4], alpha: a * 0.8 });
  }
  if (k2 > 0) {
    D.line(g, ax + wSlash, ay + 6, ax + wSlash + wOne * clamp(k2 * 2), ay + 6, { color: C_.amber, w: 2.5, glow: 8, alpha: a });
    const k = seg(k2, 0.5, 1);
    if (k > 0) D.poly(g, [[ax + wSlash + wOne / 2, ay + 10], [ax + wSlash + wOne / 2 + (m ? 70 : 90), ay + 10], [ax + wSlash + wOne / 2 + (m ? 70 : 90), dy + hh + 4 + sh / 2]], k, { color: C_.amber, w: 1.4, dash: [4, 4], alpha: a * 0.8 });
  }
  // 주소 짝
  if (k4 > 0) {
    const ly = dy + dh + (m ? 26 : 36);
    const lh = m ? 22 : 28;
    ["POST /orders → create", "GET /orders/{id} → get", "GET /orders?page=2 → list"].forEach((s, i) => {
      const kk = clamp(k4 * 3 - i);
      if (kk <= 0) return;
      D.text(g, s, dx + 4, ly + i * lh, { px: m ? 13 : 15, w: 700, fam: "mono", color: i === 1 ? col : C_.ink3, alpha: a * kk });
    });
  }
}

const PICS27 = [pic27dto, pic27jpa, pic27di, pic27crud, pic27rest];

scene({
  id: "s27",
  len: 520,
  ...T("s27", A27),
  draw(g, p, bi) {
    const { m } = g;
    const L = lay27(g);
    const rd = Engine.reduce;
    const a0 = A27[bi];
    const a1 = A27[bi + 1] ?? 1;
    const q = seg(p, a0, a1);
    const sw = rd || bi === 4 ? 0 : E.inOut(seg(q, 0.86, 0.985)); // 박자 끝: 그림이 접히고 다음 알약이 내려와요
    const u = rd ? 1 : seg(q, 0.06, 0.84);
    const fade = 1 - sw;
    const pulse = rd ? 0 : Math.sin(g.t * 2.4) * 0.5 + 0.5;
    D.grid(g, 0.45);

    // ── 알약 다섯: 위 한 줄, 하나만 무대 자리에 크게 ──
    TERMS27.forEach((t, i) => {
      let x = L.row.xs(i);
      let y = L.row.y;
      let px = L.row.px;
      let al = 0.62;
      let glow = 6;
      if (i === bi) {
        x = lerp(L.stage.x, L.row.xs(i), sw);
        y = lerp(L.stage.y, L.row.y, sw);
        px = lerp(L.stage.px, L.row.px, sw);
        al = lerp(1, 0.62, sw);
        glow = lerp(22 + 10 * pulse, 6, sw);
      } else if (i === bi + 1 && sw > 0) {
        x = lerp(L.row.xs(i), L.stage.x, sw);
        y = lerp(L.row.y, L.stage.y, sw);
        px = lerp(L.row.px, L.stage.px, sw);
        al = lerp(0.62, 1, sw);
        glow = lerp(6, 22, sw);
      }
      W.anno(g, t.s, x, y, t.c, { px, alpha: al, glow, padX: px * 0.75 });
    });
    const t = TERMS27[bi];
    D.text(g, t.en, L.stage.x, L.stage.y - (m ? 32 : 42), { px: 13, w: 700, color: C_.ink3, align: "center", alpha: fade });

    // ── 뜻 그림 ──
    if (u > 0 && fade > 0.01) PICS27[bi](g, L.Z, u, fade, t.c);

    /* 시선 자리: 다섯 박자 모두 무대 알약 */
    for (const k of ["dto", "jpa", "di", "crud", "rest"]) g.mark(k, L.stage.x, L.stage.y);
  },
});
