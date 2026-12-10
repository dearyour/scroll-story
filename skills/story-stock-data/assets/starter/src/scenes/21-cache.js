/* s21 캐시 — 왼쪽에 메뉴판 요청 알약, 바로 옆에 Redis 칸(menus 열쇠), 멀리 오른쪽에 DB 통. 길이 둘이에요:
   Redis까지 짧은 길과, Redis 아래로 돌아 DB까지 가는 긴 길.
   박자 1: 메뉴판 요청이 긴 길로 DB까지 갔다가 메뉴를 들고 돌아오고, 돌아오는 길에 Redis 칸에 메뉴 사본을 두고 가요.
   박자 2: 아래 카드의 @Cacheable("menus") 알약이 줄에서 떠올라 Redis 칸 위에 붙어요. 요청이 다시 오면(다음 호출) 짧은 길로 Redis에서 바로 받아 가요.
   두 번째 호출도 짧은 길이에요. 긴 길은 흐려져요.
   박자 3: DB의 메뉴가 바뀌어 DB가 번쩍이고 Redis 칸의 값에 「옛날 값」 꼬리표가 붙어요. 카드의 @CacheEvict("menus") 알약이 떠올라
   Redis 칸으로 날아가 지우개처럼 칸을 쓸어 비워요. 비워진 칸은 점선이 돼요. */

const ATS21 = [0, 0.33, 0.66];
const CODE21_A_D = ['@Cacheable("menus")', "public List<MenuResponse> menus() { ... }"];
const CODE21_A_M = ['@Cacheable("menus")', "public List<MenuResponse>", "menus() { ... }"];
const CODE21_B_D = ['@CacheEvict("menus")', "public void updateMenu(...) { ... }"];
const CODE21_B_M = ['@CacheEvict("menus")', "public void", "updateMenu(...) { ... }"];

function vis21(g, first, last, bi, p) {
  const after = 0.3;
  if (Engine.reduce) return bi < first ? 0 : bi <= last ? 1 : after;
  if (p < ATS21[first]) return 0;
  if (last >= 2) return 1;
  return lerp(1, after, seg(p, ATS21[last + 1] - 0.06, ATS21[last + 1] - 0.012));
}
function ghost21(first, p) {
  if (Engine.reduce || first === 0 || p >= ATS21[first]) return 0;
  return 0.3 * seg(p, ATS21[first] - 0.05, ATS21[first] - 0.012);
}
const fill21 = (a) => `rgba(10,10,13,${(0.86 * clamp((a - 0.3) / 0.7)).toFixed(3)})`;
function pathAt21(pts, t) {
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

function lay21(g) {
  const { G, m } = g;
  if (m) {
    const Y = G.y + 167; // 요청 · Redis 줄
    const redis = { x: G.x + 112, y: Y - 30, w: G.w - 112, h: 60 };
    const db = { x: G.x + G.w - 40, y: Y + 100, w: 72, h: 58 };
    const req = [G.x + 48, Y];
    return {
      m,
      px: 13,
      Y,
      req,
      redis,
      db,
      short: [[req[0] + 40, Y], [redis.x - 2, Y]],
      long: [[req[0], Y + 16], [req[0], Y + 100], [db.x - db.w / 2 - 4, Y + 100]],
      cardA: { x: G.x, y: Y + 140 },
      cardB: { x: G.x, y: Y + 290 },
    };
  }
  const Y = G.y + 220;
  const redis = { x: G.x + 250, y: Y - 28, w: 340, h: 56 };
  const db = { x: G.x + G.w - 64, y: Y, w: 116, h: 92 };
  const req = [G.x + 70, Y];
  return {
    m,
    px: 16,
    Y,
    req,
    redis,
    db,
    short: [[req[0] + 70, Y + 8], [redis.x - 2, Y + 8]],
    long: [[req[0] + 70, Y - 12], [req[0] + 130, Y - 12], [req[0] + 130, Y - 64], [db.x - 70, Y - 64], [db.x - 70, Y], [db.x - db.w / 2 - 4, Y]],
    cardA: { x: G.x, y: G.y + 340 },
    cardB: { x: G.x, y: G.y + 470 },
  };
}

scene({
  id: "s21",
  len: 330,
  ...T("s21", ATS21, [0.34, 0.38, 0.36]),
  draw(g, p, bi) {
    const { m } = g;
    const L = lay21(g);
    const rd = Engine.reduce;
    D.grid(g, 0.45);

    const aA = vis21(g, 1, 1, bi, p); // @Cacheable 카드
    const aB = vis21(g, 2, 2, bi, p); // @CacheEvict 카드
    const gA = ghost21(1, p);
    const gB = ghost21(2, p);

    // ── 시간표 ──
    // 박자 1: 긴 길로 DB까지 갔다 오며 Redis에 사본을 둬요
    const t1 = seg(p, 0.02, 0.12); // 요청이 긴 길로 DB까지
    const t2 = seg(p, 0.13, 0.23); // 메뉴를 들고 돌아옴
    const t3 = seg(p, 0.23, 0.29); // 사본이 Redis 칸에 들어감
    // 박자 2
    const c1 = seg(p, 0.34, 0.42); // @Cacheable 알약이 Redis 위로
    const c2 = seg(p, 0.45, 0.52); // 다음 호출: 짧은 길로 Redis
    const c3 = seg(p, 0.52, 0.58); // 받아서 돌아옴
    const c4 = seg(p, 0.58, 0.64); // 또 한 번
    // 박자 3
    const e1 = seg(p, 0.67, 0.71); // DB 메뉴가 바뀜 · 옛날 값 꼬리표
    const e2 = seg(p, 0.73, 0.82); // @CacheEvict 알약이 Redis로
    const e3 = seg(p, 0.83, 0.92); // 쓸어 비움
    const inB1 = p < ATS21[1] && !(rd && bi > 0);
    const inB2 = p >= ATS21[1] && p < ATS21[2] && !(rd && bi !== 1);
    const inB3 = p >= ATS21[2] && !(rd && bi < 2);

    // ── 길 둘 ──
    const longA = p >= ATS21[1] ? 0.3 : 0.8;
    const shortA = 0.8;
    D.poly(g, L.long, 1, { color: C_.db, w: 2.2, dash: [5, 6], alpha: longA });
    D.poly(g, L.short, 1, { color: C_.redis, w: 2.2, dash: [5, 6], alpha: shortA });

    // ── Redis 칸(menus 열쇠 · 값 자리) ──
    const R = L.redis;
    const cached = (p >= 0.29 && p < 0.66) || (p >= 0.66 && e3 < 1) || (rd && bi === 1);
    const evicting = inB3 && e3 > 0 && e3 < 1;
    W.box(g, R.x, R.y, R.w, R.h, "", C_.redis, { glow: (t3 > 0 && t3 < 1) || (c2 > 0 && c3 < 1) || evicting ? 16 : 0, px: 14 });
    D.text(g, "Redis", R.x + 12, R.y - 8, { px: m ? 13 : 14, w: 800, color: C_.redis });
    const keyPx = m ? 13 : 14;
    D.text(g, "menus", R.x + 14, R.y + R.h / 2 + keyPx * 0.36, { px: keyPx, w: 800, fam: "mono", color: C_.redis });
    const slot = { x: R.x + (m ? 70 : 84), y: R.y + 12, w: R.w - (m ? 82 : 98), h: R.h - 24 };
    const slotEmpty = !cached || (inB3 && e3 >= 1);
    D.rect(g, slot.x, slot.y, slot.w, slot.h, { stroke: C_.redis, sw: 1.2, r: 6, dash: slotEmpty ? [3, 4] : undefined, alpha: slotEmpty ? 0.6 : 1, color: slotEmpty ? undefined : tint(C_.redis, 0.08) });
    const valS = m ? 0.7 : 0.75;
    const valX = slot.x + slot.w / 2;
    const valY = slot.y + slot.h / 2;
    // 값(메뉴 사본): 사본이 들어오는 동안은 날아오는 알약으로 그려요
    const wipe = inB3 ? E.inOut(e3) : 0;
    if (cached && !(inB1 && t3 < 1) && !(inB3 && e3 >= 1)) {
      const c = g.ctx;
      c.save();
      c.beginPath();
      c.rect(slot.x + slot.w * wipe, slot.y - 2, slot.w * (1 - wipe) + 2, slot.h + 4);
      c.clip();
      W.req(g, valX, valY, { text: "아메리카노", color: C_.redis, s: valS, glow: 8 });
      c.restore();
    }
    // 지우개
    if (evicting) {
      const ex = slot.x + slot.w * wipe;
      D.rect(g, ex - 6, slot.y - 4, 12, slot.h + 8, { color: tint(C_.redis, 0.35), stroke: C_.redis, sw: 1.2, r: 3, glow: 14 });
    }
    // 옛날 값 꼬리표
    if (inB3 && e1 > 0 && e3 < 0.6) {
      const a = seg(e1, 0, 1) * (1 - seg(e3, 0.3, 0.6));
      D.text(g, "옛날 값", slot.x + slot.w - 6, slot.y - 8, { px: m ? 13 : 14, w: 800, color: C_.ink3, align: "right", alpha: a });
    }

    // ── DB 통 ──
    const dbHot = (inB1 && t1 >= 1 && t2 < 0.2) || (inB3 && e1 > 0 && e1 < 1);
    W.db(g, L.db.x, L.db.y, "DB", { color: C_.db, glow: dbHot ? 26 : 8, w: L.db.w, h: L.db.h });
    if (inB3 && e1 > 0) {
      const k = E.stamp(e1);
      D.text(g, "메뉴", L.db.x, L.db.y + 6, { px: (m ? 13 : 15) * (0.7 + 0.3 * k), w: 800, color: C_.amber, align: "center", glow: 10, alpha: k });
    }

    // ── 요청 알약(메뉴판) ──
    const reqText = "메뉴판";
    const reqS = m ? 0.95 : 1;
    const parked = !((inB1 && (t1 > 0 && t2 < 1)) || (inB2 && ((c2 > 0 && c3 < 1) || (c4 > 0 && c4 < 1))));
    if (parked) W.req(g, L.req[0], L.req[1], { text: reqText, s: reqS, glow: 16 });
    // 박자 1: 긴 길로 갔다가 돌아와요
    if (inB1) {
      const longGo = [[L.req[0], L.Y], ...L.long];
      if (t1 > 0 && t1 < 1) {
        const [x, y] = pathAt21(longGo, E.inOut(t1));
        W.req(g, x, y, { text: reqText, s: reqS * 0.9, glow: 16 });
      }
      if (t2 > 0 && t2 < 1) {
        const [x, y] = pathAt21(longGo, 1 - E.inOut(t2));
        W.req(g, x, y, { text: reqText, s: reqS * 0.9, glow: 16 });
        // 들고 오는 메뉴
        W.req(g, x, y - (m ? 24 : 30), { text: "아메리카노", color: C_.redis, s: valS, glow: 10 });
      }
      if (t2 >= 1 && t3 < 1 && t3 > 0) {
        const k = E.inOut(t3);
        const x = lerp(L.req[0], valX, k);
        const y = lerp(L.Y - (m ? 24 : 30), valY, k) - Math.sin(k * Math.PI) * (m ? 10 : 24);
        W.req(g, x, y, { text: "아메리카노", color: C_.redis, s: valS, glow: 10 });
      }
      if (t2 >= 1 && t3 <= 0) W.req(g, L.req[0], L.Y - (m ? 24 : 30), { text: "아메리카노", color: C_.redis, s: valS, glow: 10 });
    }
    // 박자 2: 짧은 길로 두 번
    if (inB2) {
      const shortGo = [[L.req[0], L.Y], ...L.short];
      const trip = (k) => {
        if (k <= 0 || k >= 1) return;
        const t = k < 0.5 ? E.inOut(k * 2) : 1 - E.inOut((k - 0.5) * 2);
        const [x, y] = pathAt21(shortGo, t);
        W.req(g, x, y, { text: reqText, s: reqS * 0.9, glow: 16 });
        if (k >= 0.5) W.req(g, x, y - (m ? 24 : 30), { text: "아메리카노", color: C_.redis, s: valS, glow: 10, alpha: 1 - seg(k, 0.9, 1) });
      };
      trip(seg(p, 0.45, 0.58));
      trip(c4);
    }

    // ── 카드 두 장과 어노테이션 알약 ──
    const cardA = W.code(g, L.cardA.x, L.cardA.y, m ? CODE21_A_M : CODE21_A_D, { color: C_.svc, hi: [0], px: L.px, alpha: aA, fill: fill21(aA) });
    if (gA > 0) D.rect(g, cardA.x, cardA.y, cardA.w, cardA.h, { stroke: C_.svc, sw: 1.5, r: 10, alpha: gA });
    const la = cardA.lines[0];
    const cardB = W.code(g, L.cardB.x, L.cardB.y, m ? CODE21_B_M : CODE21_B_D, { color: C_.svc, hi: [0], px: L.px, alpha: aB, fill: fill21(aB) });
    if (gB > 0) D.rect(g, cardB.x, cardB.y, cardB.w, cardB.h, { stroke: C_.svc, sw: 1.5, r: 10, alpha: gB });
    const lb = cardB.lines[0];
    const annoW = (s) => {
      g.ctx.save();
      D.font(g, m ? 14 : 16, 800, MONO);
      const w = g.ctx.measureText(s).width + 28;
      g.ctx.restore();
      return w;
    };
    // @Cacheable 알약: 줄에서 떠올라 Redis 칸 위(오른쪽)에 붙어요
    const annoA = '@Cacheable("menus")';
    const landA = [R.x + R.w - annoW(annoA) / 2 - 10, R.y - 10];
    if (inB2 || (p >= ATS21[2] && !(rd && bi < 2))) {
      const k = p >= ATS21[2] ? 1 : E.inOut(c1);
      const from = [la.x + annoW(annoA) / 2 - 14, la.cy];
      const x = lerp(from[0], landA[0], k);
      const y = lerp(from[1], landA[1], k) - Math.sin(k * Math.PI) * (m ? 20 : 50);
      const a = p >= ATS21[2] ? aA : 1;
      if (c1 > 0) W.anno(g, annoA, x, y, C_.svc, { alpha: a, glow: 10, px: m ? 13 : 15 });
    }
    // @CacheEvict 알약: 줄에서 떠올라 Redis 칸으로 날아가요
    const annoB = '@CacheEvict("menus")';
    if (inB3 && e2 > 0) {
      const k = E.inOut(e2);
      const from = [lb.x + annoW(annoB) / 2 - 14, lb.cy];
      const to = [slot.x + slot.w / 2, slot.y + slot.h / 2];
      const x = lerp(from[0], to[0], k);
      const y = lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * (m ? 20 : 60);
      W.anno(g, annoB, x, y, C_.svc, { glow: 10, px: m ? 13 : 15, alpha: 1 - seg(e3, 0.6, 1) * 0.5 });
    }

    /* 시선 자리 */
    g.mark("menu", L.req[0], L.req[1]);
    g.mark("cacheable", la.x + 40, la.cy);
    g.mark("evict", lb.x + 40, lb.cy);
  },
});
