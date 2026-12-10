/* s17 리포지토리 — OrderRepository.java 카드(interface). 첫 박자: 카드 옆에 점선 빈 카드 「구현 코드」가 그려지다가 ✕로 지워져 사라져요(없어요).
   둘째 박자: 오른쪽 JpaRepository 상자에서 save · findById · findAll · delete 네 표가 하나씩 미끄러져 나와 카드 아래 숨은 칸에 들어가요(이미 들어 있어요).
   셋째 박자: findByStatus 낱말이 줄에서 떠올라 findBy | Status 두 조각으로 갈라지고, 그 아래에 select * from orders where status = ? 가 타자로 찍혀 DB로 가요. */

const CODE17_D = ["public interface OrderRepository", "    extends JpaRepository<Order, Long> {", "  List<Order> findByStatus(", "      OrderStatus status);", "}"];
const CODE17_M = ["public interface OrderRepository", "  extends JpaRepository<", "    Order, Long> {", "  List<Order> findByStatus(", "    OrderStatus status);", "}"];
const BUILTIN17 = ["save", "findById", "findAll", "delete"];
const SQL17_A = "select * from orders where ";
const SQL17_B = "status = ?";

function lay17(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      card: { x: G.x, y: G.y + 170, px: 13, title: "OrderRepository.java" },
      ghost: { x: G.x, y: G.y + 362, w: G.w, h: 90 },
      jpa: { x: G.x, y: G.y + 537, w: G.w, h: 52 },
      ext: { x: G.x, y: G.y + 356, rowH: 30 },
      split: { x: G.x + G.w / 2, y: G.y + 380, gap: 66 },
      sql: { x: G.x + 4, y: G.y + 456, px: 13 },
      db: { x: G.x + G.w - 50, y: G.y + 606 },
      li: { sig: 3, ext: 1 },
    };
  }
  return {
    m,
    card: { x: G.x, y: G.y + 200, px: 16, title: "OrderRepository.java" },
    ghost: { x: G.x + 486, y: G.y + 200, w: 330, h: 182 },
    jpa: { x: G.x + 700, w: 262, y: G.y + 186, h: 74 },
    ext: { x: G.x, y: G.y + 396, rowH: 34 },
    split: { x: G.x + 700, y: G.y + 316, gap: 84 },
    sql: { x: G.x + 486, y: G.y + 444, px: 16 },
    db: { x: G.x + 900, y: G.y + 438 },
    li: { sig: 2, ext: 1 },
  };
}

/** 코드 낱말 표. (x, y) = 가운데. 돌려주는 값: 너비. */
function chip17(g, s, x, y, col, o = {}) {
  const px = o.px ?? (g.m ? 13 : 15);
  const c = g.ctx;
  c.save();
  D.font(g, px, 800, MONO);
  const w = c.measureText(s).width + 26;
  c.restore();
  const h = px + 14;
  const a = o.alpha ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: o.fill ?? tint(col, 0.16), stroke: col, sw: 1.5, r: h / 2, alpha: a, glow: o.glow ?? 8 });
  D.text(g, s, x, y + px * 0.36, { px, w: 800, fam: "mono", color: col, align: "center", alpha: a });
  return w;
}

scene({
  id: "s17",
  len: 330,
  ...T("s17", [0, 0.34, 0.67], [0.3, 0.32, 0.3]),
  draw(g, p, bi) {
    const { G, m } = g;
    const L = lay17(g);
    // ── 시간표 ──
    const gk = E.out(seg(p, 0.11, 0.17)); // 점선 빈 카드
    const xk = seg(p, 0.18, 0.24); // ✕
    const gf = seg(p, 0.24, 0.31); // 사라짐
    const bk = E.out(seg(p, 0.45, 0.5)); // JpaRepository 상자
    const slide = (i) => E.inOut(seg(p, 0.5 + i * 0.035, 0.55 + i * 0.035)); // 표 넷
    const lift = E.inOut(seg(p, 0.78, 0.83)); // findByStatus 떠오름
    const split = E.out(seg(p, 0.83, 0.87)); // 두 조각
    const tk = seg(p, 0.87, 0.95); // SQL 타자
    const ak = E.out(seg(p, 0.95, 0.99)); // DB로
    const hi = bi === 0 ? [0] : bi === 1 ? (m ? [1, 2] : [1]) : (m ? [3, 4] : [2, 3]);

    D.grid(g, 0.45);

    // ── 코드 카드 ──
    const cd = W.code(g, L.card.x, L.card.y, m ? CODE17_M : CODE17_D, { title: L.card.title, color: C_.repo, hi, px: L.card.px, dim: 0.42 });
    const c = g.ctx;

    // ── 첫 박자: 「구현 코드」 빈 카드가 그려지다 지워진다 ──
    if (bi === 0 && gk > 0 && gf < 1) {
      const Gh = L.ghost;
      const a = 1 - gf;
      const w = Gh.w * gk;
      D.rect(g, Gh.x, Gh.y, w, Gh.h, { stroke: C_.ink3, sw: 1.4, r: 10, dash: [7, 6], alpha: a * 0.9 });
      D.text(g, "구현 코드", Gh.x + 16, Gh.y + 30, { px: m ? 14 : 16, w: 800, color: C_.ink3, alpha: a * Math.min(1, gk * 2) });
      // 빈 줄 자리
      for (let i = 0; i < 3; i++) D.line(g, Gh.x + 16, Gh.y + 58 + i * 20, Gh.x + Math.min(w - 16, 16 + (Gh.w - 32) * (0.5 + 0.2 * (i % 2))), Gh.y + 58 + i * 20, { color: C_.ink3, w: 1, dash: [2, 6], alpha: a * 0.4 * gk });
      if (xk > 0) {
        const cx = Gh.x + Gh.w / 2;
        const cy = Gh.y + Gh.h / 2;
        const r = Math.min(Gh.w, Gh.h) * 0.3;
        D.poly(g, [[cx - r, cy - r], [cx + r, cy + r]], clamp(xk * 2), { color: C_.bad, w: 3, alpha: a, glow: 12 });
        D.poly(g, [[cx + r, cy - r], [cx - r, cy + r]], clamp(xk * 2 - 1), { color: C_.bad, w: 3, alpha: a, glow: 12 });
      }
    }

    // ── 둘째 박자부터: JpaRepository 상자 · 숨은 칸 ──
    const J = L.jpa;
    const boxA = bi === 1 ? bk : bi === 2 && !m ? 0.35 : 0;
    if (boxA > 0) {
      W.box(g, J.x, J.y - (1 - boxA) * 10, J.w, J.h, "JpaRepository", C_.repo, { alpha: boxA, glow: bi === 1 ? 10 : 0, px: m ? 14 : 16, fill: tint(C_.repo, 0.05) });
    }
    const ext = L.ext;
    const extA = bi === 1 ? 1 : bi === 2 && !m ? 0.45 : 0;
    if (extA > 0) {
      const n = bi === 1 ? BUILTIN17.reduce((s, _, i) => s + (slide(i) >= 1 ? 1 : 0), 0) : BUILTIN17.length;
      // 카드 아래 숨은 칸(점선)
      const eh = n * ext.rowH + 12;
      if (n > 0) D.rect(g, ext.x, ext.y, cd.w, eh, { stroke: C_.repo, sw: 1.2, r: 8, dash: [5, 5], alpha: 0.6 * extA, color: tint(C_.repo, 0.04) });
      BUILTIN17.forEach((nm, i) => {
        const k = bi === 1 ? slide(i) : 1;
        if (k <= 0) return;
        // 상자 안 자리 → 숨은 칸 i번째 줄
        const from = m ? { x: J.x + 40 + i * 70, y: J.y + J.h - 16 } : { x: J.x + 34 + i * 58, y: J.y + J.h - 20 };
        const to = { x: ext.x + 24 + (m ? 44 : 56), y: ext.y + 8 + i * ext.rowH + ext.rowH / 2 };
        const x = lerp(from.x, to.x, k);
        const y = lerp(from.y, to.y, k) - Math.sin(k * Math.PI) * (m ? 24 : 36);
        chip17(g, nm, x, y, C_.repo, { px: m ? 13 : 15, alpha: Math.min(1, k * 4) * extA, glow: k < 1 ? 14 : 4, fill: tint(C_.repo, k < 1 ? 0.26 : 0.12) });
      });
      // 상자 안 남은 자리 표시(작은 점)
      if (bi === 1) {
        BUILTIN17.forEach((_, i) => {
          if (slide(i) > 0) return;
          const fx = m ? J.x + 40 + i * 70 : J.x + 34 + i * 58;
          chip17(g, BUILTIN17[i], fx, J.y + J.h - (m ? 16 : 20), C_.repo, { px: m ? 12 : 13, alpha: 0.8 * boxA, glow: 0, fill: tint(C_.repo, 0.1) });
        });
      }
    }

    // ── 셋째 박자: findByStatus → findBy | Status → SQL ──
    const sigLine = cd.lines[L.li.sig];
    c.save();
    D.font(g, L.card.px, 600, MONO);
    const preW = c.measureText("  List<Order> ").width;
    const sigW = c.measureText("findByStatus").width;
    c.restore();
    const sigAt = { x: sigLine.x + preW + sigW / 2, y: sigLine.cy };
    if (bi === 2 && lift > 0) {
      const S = L.split;
      const x = lerp(sigAt.x, S.x, lift);
      const y = lerp(sigAt.y, S.y, lift) - Math.sin(lift * Math.PI) * (m ? 14 : 30);
      if (split <= 0) chip17(g, "findByStatus", x, y, C_.repo, { px: m ? 14 : 17, glow: 14, alpha: Math.min(1, lift * 3) });
      else {
        const gap = S.gap * split;
        chip17(g, "findBy", S.x - gap, S.y, C_.repo, { px: m ? 14 : 17, glow: 12 });
        chip17(g, "Status", S.x + gap, S.y, C_.domain, { px: m ? 14 : 17, glow: 12 });
      }
      // SQL 한 줄(타자)
      if (tk > 0) {
        const Q = L.sql;
        const full = SQL17_A + SQL17_B;
        const shown = typedS(full, tk);
        const a1 = shown.slice(0, SQL17_A.length);
        const b1 = shown.slice(SQL17_A.length);
        c.save();
        D.font(g, Q.px, 700, MONO);
        const aW = c.measureText(SQL17_A).width;
        const a1W = c.measureText(a1).width;
        c.restore();
        if (m) {
          // 모바일: 두 줄
          D.text(g, a1, Q.x, Q.y, { px: Q.px, w: 700, fam: "mono", color: C_.db, glow: 8 });
          if (b1) D.text(g, b1, Q.x + Q.px * 1.2, Q.y + Q.px * 1.7, { px: Q.px, w: 700, fam: "mono", color: C_.domain, glow: 8 });
          // 조각 → SQL 이음선
          D.line(g, S.x - S.gap, S.y + 14, Q.x + 40, Q.y - Q.px, { color: C_.repo, w: 1.2, dash: [3, 5], alpha: 0.55 });
          if (b1) D.line(g, S.x + S.gap, S.y + 14, Q.x + 60, Q.y + Q.px * 0.7, { color: C_.domain, w: 1.2, dash: [3, 5], alpha: 0.55 });
        } else {
          D.text(g, a1, Q.x, Q.y, { px: Q.px, w: 700, fam: "mono", color: C_.db, glow: 8 });
          if (b1) D.text(g, b1, Q.x + aW, Q.y, { px: Q.px, w: 700, fam: "mono", color: C_.domain, glow: 8 });
          D.line(g, S.x - S.gap, S.y + 16, Q.x + a1W * 0.5, Q.y - Q.px * 1.1, { color: C_.repo, w: 1.2, dash: [3, 5], alpha: 0.55 });
          if (b1) D.line(g, S.x + S.gap, S.y + 16, Q.x + aW + 40, Q.y - Q.px * 1.1, { color: C_.domain, w: 1.2, dash: [3, 5], alpha: 0.55 });
        }
      }
      // DB로
      const DBp = L.db;
      W.db(g, DBp.x, DBp.y, "DB", { alpha: 0.35 + 0.65 * ak, glow: 6 + 22 * ak, color: C_.db });
      if (ak > 0) {
        const Q = L.sql;
        const from = m ? { x: Q.x + 120, y: Q.y + Q.px * 2.4 } : { x: Q.x + 330, y: Q.y + 14 };
        const to = m ? { x: DBp.x - 10, y: DBp.y - 36 } : { x: DBp.x - 54, y: DBp.y };
        D.arrow(g, from.x, from.y, lerp(from.x, to.x, ak), lerp(from.y, to.y, ak), { color: C_.db, w: 2, head: 11, alpha: ak });
      }
    }

    // ── 시선 자리 ──
    // pin은 줄 글자 살짝 위(카드 테두리와 글 상자가 닿지 않게)
    const up = m ? 0 : 8;
    g.mark("repo", cd.lines[0].x + 20, cd.lines[0].cy - up);
    g.mark("jpa", cd.lines[L.li.ext].x + 20, cd.lines[L.li.ext].cy - up);
    g.mark("name", cd.lines[L.li.sig].x + 20, cd.lines[L.li.sig].cy - up);
  },
});
