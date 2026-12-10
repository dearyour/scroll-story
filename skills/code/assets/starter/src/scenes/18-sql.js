/* s18 SQL이 나가요 — 데스크톱은 세 줄로 내려가고, 모바일은 같은 무대에서 카드가 바뀌어요(앞 박자 그림은 사라지고 다음 카드가 그 자리에).
   박자 1: OrderService 카드의 save 줄에서 주문 알약이 떠올라 Hibernate 상자로 들어가고, 상자 안에서 insert into orders 문장이
   한 글자씩 타자로 찍혀요. 다 찍힌 문장이 알약이 되어 DB 통으로 날아가 통이 빛나요(문장은 Hibernate가 만들었어요).
   박자 2: OrderRepository 카드가 오고, @Query 안의 문자열(노랑)이 줄에서 떨어져 나와 점선 길을 따라
   Hibernate 상자를 그대로 지나 DB로 가요(이번엔 사람이 쓴 문장이라 상자 안에서 타자가 없어요).
   박자 3: application.yml 카드의 show-sql: true 줄 옆 스위치가 켜지고, 터미널에 나간 SQL이 한 줄씩 찍혀요.
   문장마다 걸린 시간 막대가 붙는데, select 줄의 막대만 길게 늘어나 빨갛게 변해요(느린 SQL).
   다음 박자의 카드는 앞 박자 끝에 테두리만 먼저 비치고(글 자리 잉크가 되지 않게), 박자 시작과 함께 내용이 켜져요. */

const ATS18 = [0, 0.33, 0.66];
const CODE18_SAVE = ["Order order = orders.save(", "    Order.of(menu, req.qty()));"];
const SQL18_D = ["insert into orders", "  (menu, qty, won, status, customer_id)", "  values (?, ?, ?, ?, ?)"];
const SQL18_M = ["insert into orders", "(menu, qty, won,", "status, customer_id)", "values (?, ?, ?, ?, ?)"];
const CODE18_Q_D = ['@Query("select o from Order o where o.won >= :won")', 'List<Order> findExpensive(@Param("won") int won);'];
const CODE18_Q_M = ['@Query("select o from Order o', '  where o.won >= :won")'];
const STR18_D = '"select o from Order o where o.won >= :won"';
const STR18_M = "select o from Order o";
const CODE18_YML = ["show-sql: true"];
const LOG18_D = ["insert into orders (menu, qty, won, status, customer_id)", "  values (?, ?, ?, ?, ?)", "select * from orders where status = ?"];
const LOG18_M = ["insert into orders (menu, qty,", "  won, status, customer_id)", "  values (?, ?, ?, ?, ?)", "select * from orders", "  where status = ?"];

/* 박자 first..last 동안 쓰는 그림의 밝기. 마지막 박자가 끝나기 직전에 흐려져요(데스크톱 0.3 · 모바일은 사라짐).
   동작 줄이기에서는 박자 번호로 바로 정해요. */
function vis18(g, first, last, bi, p) {
  const after = g.m ? 0 : 0.3;
  if (Engine.reduce) return bi < first ? 0 : bi <= last ? 1 : after;
  if (p < ATS18[first]) return 0;
  if (last >= 2) return 1;
  return lerp(1, after, seg(p, ATS18[last + 1] - 0.06, ATS18[last + 1] - 0.012));
}
/* 다음 박자 카드의 테두리가 앞 박자 끝에 미리 비치는 밝기. */
function ghost18(first, p) {
  if (Engine.reduce || first === 0 || p >= ATS18[first]) return 0;
  return 0.3 * seg(p, ATS18[first] - 0.05, ATS18[first] - 0.012);
}
/* 전체 글자 기준 타자. 줄마다 보일 글자만 돌려줘요. */
function typed18(lines, k) {
  const total = lines.reduce((n, l) => n + l.length, 0);
  let left = Math.ceil(clamp(k) * total);
  return lines.map((l) => {
    const s = l.slice(0, Math.max(0, left));
    left -= l.length;
    return s;
  });
}
/* 꺾인 길 위의 한 점(t = 0..1). */
function pathAt18(pts, t) {
  const segs = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(l);
    total += l;
  }
  let left = total * clamp(t);
  for (let i = 1; i < pts.length; i++) {
    if (left <= segs[i - 1]) {
      const f = left / (segs[i - 1] || 1);
      return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)];
    }
    left -= segs[i - 1];
  }
  return pts[pts.length - 1];
}
/* 흐려진 카드는 채움을 빼요(어두운 채움 위 글자는 0.3 알파라도 글 자리 잉크로 세져요). */
const fill18 = (a) => `rgba(10,10,13,${(0.86 * clamp((a - 0.3) / 0.7)).toFixed(3)})`;
const textW18 = (g, s, px, w = 600) => {
  g.ctx.save();
  D.font(g, px, w, MONO);
  const tw = g.ctx.measureText(s).width;
  g.ctx.restore();
  return tw;
};

function lay18(g) {
  const { G, m } = g;
  if (m) {
    const slot = G.y + 120; // 카드 자리(위 띠 58–172는 글 자리)
    return {
      m,
      px: 13,
      a: { x: G.x, y: slot },
      h: { x: G.x, y: slot + 107, w: 196, h: 104, px: 13, lh: 18.5 },
      db: { x: G.x + G.w - 40, y: slot + 159, w: 72, h: 58 },
      q: { x: G.x, y: slot },
      term: { x: G.x, y: slot, w: G.w, px: 13 },
    };
  }
  const r1 = G.y + 8;
  const r2 = G.y + 232;
  const r3 = G.y + 430;
  return {
    m,
    px: 16,
    a: { x: G.x, y: r1 },
    h: { x: G.x + G.w * 0.4, y: r1, w: 400, h: 114, px: 15, lh: 25 },
    db: { x: G.x + G.w - 64, y: r1 + 56, w: 116, h: 92 },
    q: { x: G.x, y: r2 },
    yml: { x: G.x, y: r3 },
    term: { x: G.x + 276, y: r3, w: G.w - 276, px: 15 },
  };
}

scene({
  id: "s18",
  len: 330,
  ...T("s18", ATS18, [0.36, 0.3, 0.38]),
  draw(g, p, bi) {
    const { m } = g;
    const L = lay18(g);
    const rd = Engine.reduce;
    const blink = rd ? 1 : 0.5 + 0.5 * Math.sign(Math.sin(g.t * 8));
    D.grid(g, 0.45);

    const aA = vis18(g, 0, 0, bi, p); // OrderService 카드
    const aH = vis18(g, 0, 1, bi, p); // Hibernate 상자 · DB
    const aQ = vis18(g, 1, 1, bi, p); // @Query 카드 · 길
    const aY = vis18(g, 2, 2, bi, p); // yml 카드 · 터미널
    const gQ = ghost18(1, p);
    const gY = ghost18(2, p);

    // ── 박자 1 시간표 ──
    const k1 = seg(p, 0.02, 0.11); // 알약이 줄에서 떠올라 Hibernate로
    const k2 = seg(p, 0.11, 0.21); // 상자 안 타자
    const k3 = seg(p, 0.23, 0.29); // 문장이 DB로
    const k4 = E.stamp(seg(p, 0.29, 0.325)); // DB 빛
    // ── 박자 2 시간표 ──
    const q0 = seg(p, 0.33, 0.37); // 카드가 제자리로
    const q1 = seg(p, 0.41, 0.56); // 문자열 비행
    const q2 = E.stamp(seg(p, 0.56, 0.6)); // DB 빛
    // ── 박자 3 시간표 ──
    const y0 = seg(p, 0.66, 0.7); // yml 카드가 제자리로
    const sw = seg(p, 0.67, 0.7); // 스위치 켜짐
    const t0 = seg(p, 0.7, 0.74); // 터미널 등장
    const t1 = seg(p, 0.74, 0.86); // 로그 줄
    const b1 = seg(p, 0.86, 0.9); // 짧은 막대
    const b2 = seg(p, 0.88, 0.96); // 긴 막대

    // ── 카드 A: OrderService.save ──
    const cardA = W.code(g, L.a.x, L.a.y, CODE18_SAVE, { title: "OrderService.java", color: C_.svc, hi: [0, 1], px: L.px, alpha: aA, fill: fill18(aA) });
    const sl = cardA.lines[0];
    const savePin = [sl.x + (m ? 40 : 70), sl.cy];

    // ── Hibernate 상자(문장을 만드는 곳) ──
    const H = L.h;
    const inHib = (k1 >= 1 && k2 < 1) || (q1 > 0.3 && q1 < 0.75);
    W.box(g, H.x, H.y, H.w, H.h, "Hibernate", C_.repo, { alpha: aH, glow: inHib ? 18 : 0, px: m ? 14 : 15 });
    const sqlLines = m ? SQL18_M : SQL18_D;
    const shown = typed18(sqlLines, k2);
    const pad = 14;
    shown.forEach((s, i) => {
      if (s) D.text(g, s, H.x + pad, H.y + 44 + i * H.lh, { px: H.px, w: 600, fam: "mono", color: C_.ink, alpha: aH });
    });
    if (k2 > 0 && k2 < 1) {
      let ci = shown.findIndex((s, i) => s.length < sqlLines[i].length);
      if (ci < 0) ci = sqlLines.length - 1;
      const tw = textW18(g, shown[ci], H.px);
      const yy = H.y + 44 + ci * H.lh;
      D.rect(g, H.x + pad + tw + 2, yy - H.px * 0.85, 2.2, H.px * 1.05, { color: C_.ink, alpha: blink * aH });
    }

    // ── DB 통 ──
    const dbGlow = 8 + 26 * (p < 0.4 ? k4 : p < 0.66 ? q2 : 0);
    const dbBox = W.db(g, L.db.x, L.db.y, "DB", { alpha: aH, glow: dbGlow, color: C_.db, w: L.db.w, h: L.db.h });

    // ── 박자 1: 주문 알약이 save 줄에서 떠올라 Hibernate로 ──
    const hibIn = m ? [H.x + H.w / 2, H.y + 2] : [H.x + 6, H.y + H.h / 2];
    if (k1 > 0 && k1 < 1) {
      const t = E.inOut(k1);
      const from = [savePin[0] + (m ? 50 : 90), savePin[1]];
      const rise = Math.sin(t * Math.PI) * (m ? 0 : -26);
      const x = lerp(from[0], hibIn[0], t);
      const y = lerp(from[1], hibIn[1], t) + rise;
      const a = seg(k1, 0, 0.15) * (1 - seg(k1, 0.82, 1));
      W.req(g, x, y, { text: REQ.menu, s: lerp(0.95, 0.7, seg(k1, 0.6, 1)), alpha: a * aA, glow: 16 });
    }
    // 문장이 알약이 되어 DB로
    if (k3 > 0 && k3 < 1) {
      const t = E.inOut(k3);
      const from = m ? [H.x + H.w - 6, L.db.y] : [H.x + H.w - 6, H.y + H.h / 2];
      const to = [dbBox.x + 6, L.db.y];
      W.req(g, lerp(from[0], to[0], t), lerp(from[1], to[1], t), { text: "insert into orders", color: C_.db, s: m ? 0.78 : 0.85, alpha: seg(k3, 0, 0.12) * (1 - seg(k3, 0.88, 1)), glow: 18 });
    }

    // ── 박자 2: @Query 카드와 직접 쓴 문장의 길 ──
    const qLift = (1 - E.out(q0)) * 14;
    const cardQ = W.code(g, L.q.x, L.q.y + qLift, m ? CODE18_Q_M : CODE18_Q_D, { title: "OrderRepository.java", color: C_.repo, hi: [0], px: L.px, alpha: aQ, fill: fill18(aQ) });
    if (gQ > 0) D.rect(g, cardQ.x, cardQ.y, cardQ.w, cardQ.h, { stroke: C_.repo, sw: 1.5, r: 10, alpha: gQ });
    const ql = cardQ.lines[0];
    const queryPin = [ql.x + (m ? 30 : 40), ql.cy];
    const hibCx = H.x + H.w / 2;
    const hibCy = H.y + H.h / 2;
    const path = m
      ? [
          [ql.x + 30, ql.cy],
          [H.x + 80, ql.cy],
          [H.x + 80, hibCy],
          [H.x + H.w, hibCy],
          [dbBox.x + 4, L.db.y],
        ]
      : [
          [cardQ.x + cardQ.w - 4, ql.cy],
          [hibCx, ql.cy],
          [hibCx, H.y + H.h],
          [hibCx, hibCy],
          [H.x + H.w, hibCy],
          [dbBox.x + 4, L.db.y],
        ];
    if (q1 > 0 && aQ > 0) {
      D.poly(g, path, Math.min(1, E.inOut(q1) + 0.05), { color: C_.amber, w: 1.4, dash: [4, 6], alpha: 0.75 * aQ });
      if (q1 < 1) {
        const [x, y] = pathAt18(path, E.inOut(q1));
        W.req(g, x, y, { text: m ? STR18_M : STR18_D, color: C_.amber, s: m ? 0.78 : 0.85, alpha: seg(q1, 0, 0.1) * (1 - seg(q1, 0.9, 1)) * aQ, glow: 16 });
      }
    }

    // ── 박자 3: show-sql 스위치와 터미널 ──
    let showPin;
    const TM = L.term;
    const logLines = m ? LOG18_M : LOG18_D;
    const termAlpha = m ? aY : aY * t0; // 모바일은 터미널 제목 줄이 pin이라 박자 시작부터 보여요
    const term = W.term(g, TM.x, TM.y, TM.w, logLines, { title: m ? " " : "terminal", k: t1, px: TM.px, alpha: termAlpha });
    if (m && gY > 0) D.rect(g, term.x, term.y, term.w, term.h, { stroke: C_.line2, sw: 1.2, r: 10, alpha: gY });
    const knob = (x, y, a) => {
      const tw = m ? 30 : 34;
      const th = m ? 16 : 18;
      const on = E.inOut(sw);
      const col = on > 0.5 ? C_.ok : C_.ink3;
      D.rect(g, x, y - th / 2, tw, th, { color: tint(col, 0.25), stroke: col, sw: 1.4, r: th / 2, alpha: a, glow: on > 0.5 ? 10 : 0 });
      D.dot(g, x + th / 2 + (tw - th) * on, y, th / 2 - 3, { color: col, alpha: a });
    };
    if (m) {
      const ty = TM.y + 20;
      D.text(g, "show-sql: true", TM.x + 14, ty, { px: 13, w: 800, fam: "mono", color: C_.root, alpha: aY });
      knob(TM.x + 14 + textW18(g, "show-sql: true", 13, 800) + 12, ty - 5, aY);
      showPin = [TM.x + 14 + 48, ty - 5];
    } else {
      const yLift = (1 - E.out(y0)) * 14;
      const yml = W.code(g, L.yml.x, L.yml.y + yLift, CODE18_YML, { color: C_.root, hi: [0], px: L.px, alpha: aY });
      D.text(g, "application.yml", yml.x + 16, yml.y + yml.h + 20, { px: 14, w: 700, fam: "mono", color: C_.root, alpha: aY * 0.9 });
      if (gY > 0) D.rect(g, yml.x, yml.y, yml.w, yml.h, { stroke: C_.root, sw: 1.5, r: 10, alpha: gY });
      const yl = yml.lines[0];
      knob(yl.x + textW18(g, CODE18_YML[0], L.px) + 14, yl.cy, aY);
      showPin = [yl.x + 44, yl.cy];
    }
    // 걸린 시간 막대: 문장 끝 줄 옆에. select 줄만 길게 늘어나요.
    if (t1 > 0 && termAlpha > 0) {
      const n = Math.ceil(clamp(t1) * logLines.length);
      const bar = (i, k, color, labelRow) => {
        if (i >= n || k <= 0) return;
        const x0 = term.lines[i].x + textW18(g, logLines[i], TM.px) + 14;
        const avail = Math.max(20, TM.x + TM.w - 16 - x0);
        const len = (labelRow == null ? Math.min(m ? 30 : 60, avail) : avail) * E.out(k);
        const y = term.lines[i].y;
        D.rect(g, x0, y - 3, len, 6, { color, r: 3, alpha: termAlpha, glow: labelRow != null && k > 0.6 ? 12 : 0 });
        if (labelRow != null && k > 0.72) D.text(g, "느린 SQL", x0 + len, term.lines[labelRow].y + 5, { px: m ? 13 : 14, w: 800, color: C_.bad, align: "right", alpha: seg(k, 0.72, 0.9) * termAlpha });
      };
      if (m) {
        bar(2, b1, C_.ink3);
        bar(4, b2, C_.bad, 3);
      } else {
        bar(1, b1, C_.ink3);
        bar(2, b2, C_.bad, 1);
      }
    }

    /* 시선 자리 */
    g.mark("save", savePin[0], savePin[1]);
    g.mark("query", queryPin[0], queryPin[1]);
    g.mark("showsql", showPin[0], showPin[1]);
  },
});
