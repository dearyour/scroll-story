/* s15 엔티티 — 왼쪽에 Order.java 카드. 첫 박자에 오른쪽 아래에 빈 orders 테이블 틀이 그려지고,
   카드의 필드 이름(id · menu · qty · won · status)이 한 낱말씩 줄에서 떨어져 나와 테이블 머리 칸으로 날아가 앉아요.
   그 아래로 주문 한 줄(아메리카노 · 1 · 4500 · PAID)이 미끄러져 들어와요. id 칸은 아직 비어 있어요.
   둘째 박자에 @Table(name = "orders") 알약이 테이블 제목 자리로, @Entity가 그 옆으로, @Id가 id 머리 칸으로 날아가 붙어요.
   셋째 박자에 테이블 옆 DB 통이 번호 1031을 찍어 빈 id 칸으로 보내요. */

const CODE15_D = [
  "@Entity",
  '@Table(name = "orders")',
  "public class Order {",
  "  @Id",
  "  @GeneratedValue(",
  "    strategy = GenerationType.IDENTITY)",
  "  private Long id;",
  "  private String menu;",
  "  private int qty;",
  "  private int won;",
  "  private OrderStatus status;",
  "}",
];
const CODE15_M = [
  "@Entity",
  '@Table(name = "orders")',
  "public class Order {",
  "  @Id",
  "  @GeneratedValue(strategy =",
  "    GenerationType.IDENTITY)",
  "  private Long id;",
  "  private String menu;",
  "  private int qty;",
  "  private int won;",
  "  private OrderStatus status;",
  "}",
];
/* 필드 줄 번호 ↔ 테이블 칸 */
const FIELD15 = [6, 7, 8, 9, 10];
const COLS15_D = [
  { name: "id", w: 66 },
  { name: "menu", w: 140 },
  { name: "qty", w: 62 },
  { name: "won", w: 86 },
  { name: "status", w: 98 },
];
const COLS15_M = [
  { name: "id", w: 46 },
  { name: "menu", w: 96 },
  { name: "qty", w: 44 },
  { name: "won", w: 62 },
  { name: "status", w: 70 },
];
const ROW15 = ["1031", "아메리카노", "1", "4500", "PAID"];

function lay15(g) {
  const { G, m } = g;
  if (m) {
    return { m, card: { x: G.x, y: G.y + 160, px: 13, title: false }, tbl: { x: G.x + 2, y: G.y + 480, hh: 34, rh: 36, px: 12.5 }, db: { x: G.x + G.w - 44, y: G.y + 610 } };
  }
  return { m, card: { x: G.x, y: G.y + 120, px: 16, title: "Order.java" }, tbl: { dx: 130, y: G.y + 420, hh: 44, rh: 46, px: 16 }, db: { dx: 65 } };
}

/** 테이블 틀. 머리 칸 이름은 names[i](빈 문자열이면 안 찍음), 줄 값 vals[i]. 돌려주는 값: 칸 좌표. */
function table15(g, x, y, cols, o = {}) {
  const hh = o.hh;
  const rh = o.rh;
  const px = o.px;
  const W0 = cols.reduce((n, c) => n + c.w, 0);
  const a = o.alpha ?? 1;
  const k = o.k ?? 1; // 틀 그리기 진행
  const hi = o.hi ?? -1;
  // 바깥 틀
  D.rect(g, x, y, W0 * k, hh, { stroke: C_.domain, sw: 1.5, r: 6, color: tint(C_.domain, 0.07), alpha: a });
  if (o.rowA > 0) D.rect(g, x, y + hh, W0, rh, { stroke: C_.row, sw: 1.3, r: 6, color: tint(C_.row, 0.06), alpha: a * o.rowA });
  const heads = [];
  const cells = [];
  let cx = x;
  cols.forEach((c, i) => {
    const on = cx + c.w <= x + W0 * k + 1;
    if (i > 0 && on) D.line(g, cx, y + 4, cx, y + hh - 4, { color: C_.domain, w: 1, alpha: 0.5 * a });
    const hc = { x: cx, y, w: c.w, h: hh, cx: cx + c.w / 2, cy: y + hh / 2 };
    heads.push(hc);
    if (i === hi) D.rect(g, cx + 2, y + 2, c.w - 4, hh - 4, { color: tint(C_.domain, 0.26), r: 4, alpha: a });
    const name = o.names?.[i];
    if (name && on) D.text(g, name, hc.cx, hc.cy + px * 0.36, { px, w: 800, fam: "mono", color: C_.domain, align: "center", alpha: a });
    const rc = { x: cx, y: y + hh, w: c.w, h: rh, cx: cx + c.w / 2, cy: y + hh + rh / 2 };
    cells.push(rc);
    if (o.rowA > 0) {
      if (i > 0) D.line(g, cx, rc.y + 4, cx, rc.y + rh - 4, { color: C_.row, w: 1, alpha: 0.45 * a * o.rowA });
      const v = o.vals?.[i];
      if (v) D.text(g, v, rc.cx, rc.cy + px * 0.36, { px, w: 700, fam: "mono", color: C_.row, align: "center", alpha: a * o.rowA });
    }
    cx += c.w;
  });
  return { x, y, w: W0, h: hh + rh, heads, cells };
}

scene({
  id: "s15",
  len: 330,
  ...T("s15", [0, 0.34, 0.67], [0.3, 0.34, 0.3]),
  draw(g, p, bi) {
    const { G, m } = g;
    const L = lay15(g);
    const cols = m ? COLS15_M : COLS15_D;
    // ── 시간표 ──
    const tk = E.out(seg(p, 0.11, 0.16)); // 테이블 틀
    const fly = (i) => E.inOut(seg(p, 0.14 + i * 0.028, 0.19 + i * 0.028)); // 필드 이름이 날아감
    const rk = E.out(seg(p, 0.3, 0.335)); // 주문 한 줄
    const t1 = E.inOut(seg(p, 0.46, 0.52)); // @Table → 제목 자리
    const t2 = E.inOut(seg(p, 0.52, 0.57)); // @Entity → 제목 옆
    const t3 = E.inOut(seg(p, 0.58, 0.64)); // @Id → id 칸
    const dk = E.out(seg(p, 0.78, 0.83)); // DB 켜짐
    const nk = E.inOut(seg(p, 0.83, 0.92)); // 1031이 id 칸으로
    const sk = E.stamp(seg(p, 0.92, 0.96)); // 칸에 찍힘
    const hi = bi === 0 ? [2, ...FIELD15] : bi === 1 ? [0, 1, 3] : [4, 5];

    D.grid(g, 0.45);

    // ── 코드 카드 ──
    const cd = W.code(g, L.card.x, L.card.y, m ? CODE15_M : CODE15_D, { title: L.card.title || undefined, color: C_.domain, hi, px: L.card.px, dim: 0.42 });

    // ── 테이블 자리 ──
    const tx = m ? L.tbl.x : cd.x + cd.w + L.tbl.dx;
    const ty = L.tbl.y;
    const names = cols.map((c, i) => (fly(i) >= 1 ? c.name : ""));
    const vals = ROW15.map((v, i) => (i === 0 ? (sk > 0 ? v : "") : v));
    let tb = null;
    if (tk > 0) tb = table15(g, tx, ty, cols, { hh: L.tbl.hh, rh: L.tbl.rh, px: L.tbl.px, k: tk, names, vals, rowA: rk, hi: t3 >= 1 ? 0 : -1 });
    const dbAt = m ? { x: L.db.x, y: L.db.y } : { x: cd.x + cd.w + L.db.dx, y: ty + L.tbl.hh + L.tbl.rh / 2 };

    // ── 필드 이름이 줄에서 떨어져 테이블 머리 칸으로 ──
    const c = g.ctx;
    c.save();
    D.font(g, L.card.px, 600, MONO);
    const indentW = c.measureText("  private Long ").width;
    const typeW = (t) => c.measureText(t).width;
    c.restore();
    const fieldTypes = ["  private Long ", "  private String ", "  private int ", "  private int ", "  private OrderStatus "];
    cols.forEach((col, i) => {
      const k = fly(i);
      if (k <= 0 || k >= 1 || !tb) return;
      const ln = cd.lines[FIELD15[i]];
      const x0 = ln.x + typeW(fieldTypes[i]) + typeW(col.name) / 2;
      const y0 = ln.cy;
      const h = tb.heads[i];
      // 살짝 위로 떴다가 내려앉는 곡선
      const x = lerp(x0, h.cx, k);
      const y = lerp(y0, h.cy, k) - Math.sin(k * Math.PI) * (m ? 30 : 60);
      D.text(g, col.name, x, y + L.tbl.px * 0.36, { px: lerp(L.card.px, L.tbl.px, k), w: 800, fam: "mono", color: C_.domain, align: "center", glow: 12 });
    });
    void indentW;

    // ── 어노테이션 알약 셋(둘째 박자): @Id · @Table · @Entity가 테이블 위 한 줄에 앉는다 ──
    if (tb) {
      const ppx = m ? 12.5 : 14;
      c.save();
      D.font(g, ppx, 800, MONO);
      const pw = (t) => c.measureText(t).width + 28;
      const idW = pw("@Id");
      const tableW = pw('@Table(name = "orders")');
      const entityW = pw("@Entity");
      c.restore();
      const rowY = ty - (m ? 22 : 28);
      const idAt = { x: tx + 6 + idW / 2, y: rowY };
      const tableAt = { x: idAt.x + idW / 2 + 12 + tableW / 2, y: rowY };
      const entityAt = m ? { x: tx + 6 + entityW / 2, y: ty + L.tbl.hh + L.tbl.rh + 22 } : { x: tableAt.x + tableW / 2 + 12 + entityW / 2, y: rowY };
      const flyPill = (s, li, k, to) => {
        if (k <= 0) return;
        const ln = cd.lines[li];
        c.save();
        D.font(g, L.card.px, 800, MONO);
        const w = c.measureText(s).width;
        const ind = li === 3 ? c.measureText("  ").width : 0;
        c.restore();
        const from = { x: ln.x + ind + w / 2, y: ln.cy };
        const x = lerp(from.x, to.x, k);
        const y = lerp(from.y, to.y, k) - Math.sin(k * Math.PI) * (m ? 16 : 40);
        W.anno(g, s, x, y, C_.domain, { px: ppx, glow: 12, alpha: Math.min(1, k * 3) });
      };
      flyPill('@Table(name = "orders")', 1, t1, tableAt);
      flyPill("@Entity", 0, t2, entityAt);
      flyPill("@Id", 3, t3, idAt);
      // @Id가 앉으면 id 칸까지 짧은 선
      if (t3 >= 1) D.line(g, idAt.x, rowY + 12, idAt.x, ty - 2, { color: C_.domain, w: 1.4, alpha: 0.8 });
    }

    // ── DB 통이 번호를 매긴다(셋째 박자) ──
    if (bi === 2 && tb) {
      W.db(g, dbAt.x, dbAt.y, "DB", { alpha: 0.4 + 0.6 * dk, glow: 8 + 22 * dk * (1 - nk), color: C_.db });
      if (nk > 0 && sk <= 0) {
        const to = tb.cells[0];
        const x = lerp(dbAt.x, to.cx, nk);
        const y = lerp(dbAt.y, to.cy, nk) + Math.sin(nk * Math.PI) * (m ? 26 : -34);
        D.text(g, ROW15[0], x, y + 6, { px: m ? 14 : 17, w: 800, fam: "mono", color: C_.db, align: "center", glow: 14, alpha: Math.min(1, nk * 3) });
      }
      if (sk > 0) {
        const to = tb.cells[0];
        D.rect(g, to.x + 2, to.y + 2, to.w - 4, to.h - 4, { color: tint(C_.db, 0.3 * Math.min(1, sk)), r: 4 });
      }
    }

    // ── 시선 자리 ──
    const edge = m ? 0 : cd.w + 14;
    g.mark("entity", m ? cd.lines[2].x + 20 : cd.x + edge, cd.lines[2].cy);
    g.mark("table", m ? cd.lines[1].x + 20 : cd.x + edge, cd.lines[1].cy);
    g.mark("gen", m ? cd.lines[4].x + 20 : cd.x + edge, cd.lines[4].cy);
  },
});
