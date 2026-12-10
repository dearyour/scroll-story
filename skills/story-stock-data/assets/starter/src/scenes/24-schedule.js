/* s24 정해진 때 — 왼쪽 서버 상자 안에 큰 시계(바늘은 12시), 위에는 요청 알약이 흐리게 떠 있어요(요청이 없어요).
   오른쪽 코드 카드의 @Scheduled(cron = "0 0 3 * * *") 줄이 밝으면 그 줄의 "0 0 3 * * *" 글자가 떠올라 시계로 날아가며
   「3」 한 글자로 줄어들어 3시 눈금에 앉고 03:00 표가 붙어요. 둘째 박자: 바늘이 돌아 3시에 닿으면 시계에서 고리가 퍼지고
   점 하나가 settle() 줄까지 달려가 줄을 깨워요. 셋째 박자: 서버 상자가 셋으로 갈라지고, 셋이 같은 때에 점을 쏘지만
   가운데 자물쇠(락)가 하나만 통과시켜 @SchedulerLock 줄로 보내고 둘은 × 로 멈춰요. */

const CODE24 = ['@Scheduled(cron = "0 0 3 * * *")', '@SchedulerLock(name = "settle")', "public void settle() { ... }"];
const CRON24 = '"0 0 3 * * *"';

function lay24(g) {
  const { G, m } = g;
  if (m) {
    const srv = { x: G.x + 10, y: G.y + 40, w: G.w - 20, h: 190 };
    const n = 3;
    const gap = 8;
    const sw = (srv.w - gap * (n - 1)) / n;
    return {
      m,
      pill: { x: G.x + G.w / 2 + 30, y: G.y + 14 },
      srv,
      clock: { x: srv.x + srv.w / 2, y: srv.y + 95, r: 62 },
      card: { x: G.x, y: G.y + G.h - 106, w: Math.min(300, G.w) },
      three: [0, 1, 2].map((i) => ({ x: srv.x + i * (sw + gap), y: srv.y, w: sw, h: srv.h, cx: srv.x + i * (sw + gap) + sw / 2, cy: srv.y + 70, r: 26 })),
      lock: { x: G.x + G.w / 2, y: G.y + 357 },
    };
  }
  const srv = { x: G.x + 30, y: G.y + 40, w: 330, h: 300 };
  const h3 = 88;
  return {
    m,
    pill: { x: srv.x + srv.w / 2 + 40, y: G.y + 16 },
    srv,
    clock: { x: srv.x + srv.w / 2, y: srv.y + 160, r: 90 },
    card: { x: G.x + G.w - 330, y: G.y + 86, w: 320 },
    three: [0, 1, 2].map((i) => ({ x: srv.x, y: srv.y + i * (h3 + 18), w: srv.w, h: h3, cx: srv.x + 60, cy: srv.y + i * (h3 + 18) + h3 / 2 + 4, r: 27 })),
    lock: { x: G.x + G.w - 330 - 150, y: G.y + 162 },
  };
}

/** 시계 하나. hour · minute = 바늘 각(라디안, 12시 = -π/2). mark3 = 3시 눈금 밝기(0..1). */
function clock24(g, x, y, r, hour, minute, o = {}) {
  const a = o.alpha ?? 1;
  const col = o.color ?? C_.ink2;
  D.dot(g, x, y, r, { fill: false, ring: col, ringW: o.sw ?? 2, alpha: a });
  D.dot(g, x, y, r, { color: "rgba(243,239,228,0.03)", alpha: a });
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const big = i % 3 === 0;
    const r0 = r - (big ? 10 : 6);
    D.line(g, x + Math.cos(t) * r0, y + Math.sin(t) * r0, x + Math.cos(t) * (r - 2), y + Math.sin(t) * (r - 2), { color: i === 3 && o.mark3 > 0 ? C_.amber : col, w: big ? 2 : 1, alpha: a * (i === 3 && o.mark3 > 0 ? 1 : 0.8), glow: i === 3 && o.mark3 > 0 ? 10 * o.mark3 : 0 });
  }
  D.line(g, x, y, x + Math.cos(hour) * r * 0.5, y + Math.sin(hour) * r * 0.5, { color: C_.ink, w: o.hw ?? 3.5, alpha: a, glow: o.glow ?? 0 });
  D.line(g, x, y, x + Math.cos(minute) * r * 0.76, y + Math.sin(minute) * r * 0.76, { color: C_.ink, w: o.mw ?? 2, alpha: a, glow: o.glow ?? 0 });
  D.dot(g, x, y, Math.max(3, r * 0.045), { color: C_.ink, alpha: a });
}

/** 자물쇠. (x, y) = 몸통 가운데. */
function lock24(g, x, y, s, o = {}) {
  const a = o.alpha ?? 1;
  const col = o.color ?? C_.amber;
  const w = 30 * s;
  const h = 24 * s;
  const c = g.ctx;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = col;
  c.lineWidth = 2.4;
  if (o.glow) {
    c.shadowColor = col;
    c.shadowBlur = o.glow;
  }
  c.beginPath();
  c.arc(x, y - h / 2, w * 0.3, Math.PI, 0);
  c.stroke();
  c.restore();
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: tint(col, 0.2), stroke: col, sw: 2, r: 4, alpha: a, glow: o.glow ?? 0 });
  D.dot(g, x, y + 1, 2.4 * s, { color: col, alpha: a });
}

scene({
  id: "s24",
  len: 340,
  ...T("s24", [0, 0.33, 0.66], [0.36, 0.3, 0.3]),
  draw(g, p) {
    const { m } = g;
    const L = lay24(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.4) * 0.5 + 0.5;
    const px = m ? 13 : 15;
    const beat = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;

    // ── 시간표 ──
    const lift = E.out(seg(p, 0.11, 0.16)); // cron 글자가 줄에서 떠오른다
    const fly = E.inOut(seg(p, 0.19, 0.29)); // 시계로 날아가 「3」이 된다
    const mark = E.stamp(seg(p, 0.29, 0.325)); // 3시 눈금 · 03:00
    const sweep = E.inOut(seg(p, 0.43, 0.52)); // 바늘이 3시로
    const ring = seg(p, 0.52, 0.6); // 시계에서 고리가 퍼진다
    const run = E.inOut(seg(p, 0.54, 0.615)); // 점이 settle() 줄로
    const wake = E.stamp(seg(p, 0.615, 0.65));
    const split = E.inOut(seg(p, 0.77, 0.84)); // 서버가 셋으로
    const shoot = E.inOut(seg(p, 0.86, 0.91)); // 셋이 자물쇠로
    const pass = E.inOut(seg(p, 0.92, 0.965)); // 하나만 통과
    const done = E.stamp(seg(p, 0.965, 0.995));

    D.grid(g, 0.45);

    // ── 요청 알약: 없어도 된다(흐리게) ──
    W.req(g, L.pill.x, L.pill.y, { s: m ? 1 : 0.8, text: REQ.menu, alpha: 0.28, glow: 0 });
    D.text(g, "프론트", L.pill.x - W.reqHalf(g, m ? 1 : 0.8, REQ.menu) - 10, L.pill.y + 5, { px, w: 700, color: C_.ink3, align: "right", alpha: 0.5 });

    // ── 서버 상자 · 시계 ──
    const S = L.srv;
    const H0 = -Math.PI / 2;
    const hour = lerp(H0, 0, sweep);
    const minute = H0 + sweep * Math.PI * 6;
    if (split < 1) {
      const a = 1 - split;
      W.box(g, S.x, S.y, S.w, S.h, "서버", C_.ink2, { px, alpha: a, glow: wake > 0 && beat === 1 ? 10 : 0 });
      clock24(g, L.clock.x, L.clock.y, L.clock.r, hour, minute, { alpha: a, mark3: mark, glow: sweep >= 1 ? 8 : 0 });
      // 시계에서 퍼지는 고리
      if (ring > 0 && ring < 1 && !rd) D.dot(g, L.clock.x, L.clock.y, L.clock.r + ring * (m ? 50 : 70), { fill: false, ring: C_.amber, ringW: 2, alpha: (1 - ring) * a });
      // 「3」 · 03:00 표(3시 눈금 옆)
      if (fly >= 1) {
        const tx = L.clock.x + L.clock.r - (m ? 20 : 26);
        D.text(g, "3", tx, L.clock.y + 6, { px: (m ? 16 : 20) * (0.8 + 0.2 * mark), w: 900, fam: "mono", color: C_.amber, align: "center", alpha: a, glow: 10 + 10 * mark });
        if (mark > 0) W.anno(g, "03:00", L.clock.x + L.clock.r + (m ? 32 : 44), L.clock.y, C_.amber, { px: m ? 13 : 15, alpha: Math.min(1, mark) * a, glow: 10 });
      }
    }
    // 셋으로 갈라진 서버
    if (split > 0) {
      L.three.forEach((b, i) => {
        const a = split;
        const y = m ? b.y : lerp(S.y + S.h / 2 - b.h / 2, b.y, split);
        const x = m ? lerp(S.x + S.w / 2 - b.w / 2, b.x, split) : b.x;
        W.box(g, x, y, b.w, b.h, "서버", C_.ink2, { px, alpha: a });
        const cy = m ? b.cy : y + b.h / 2 + 4;
        const cx = m ? x + b.w / 2 : x + 60;
        clock24(g, cx, cy, b.r, 0, H0, { alpha: a, sw: 1.5, hw: 2.5, mw: 1.5, mark3: 1 });
        if (!m) W.anno(g, "03:00", cx + b.r + 44, cy, C_.amber, { px: 13, alpha: a, glow: 6 });
        else D.text(g, "03:00", cx, cy + b.r + 18, { px: 13, w: 800, fam: "mono", color: C_.amber, align: "center", alpha: a });
      });
    }

    // ── 코드 카드 ──
    const hi = beat === 0 ? [0] : beat === 1 ? (run > 0 ? [2] : [0]) : [1];
    const card = W.code(g, L.card.x, L.card.y, CODE24, { title: "정해진 때", color: C_.config, hi, dim: 0.42, px, w: L.card.w });
    const ln0 = card.lines[0];
    const ln1 = card.lines[1];
    const ln2 = card.lines[2];

    // cron 글자가 떠올라 시계로 날아가 「3」이 된다
    if (lift > 0 && fly < 1) {
      const c = g.ctx;
      c.save();
      D.font(g, px, 600, MONO);
      const pre = c.measureText("@Scheduled(cron = ").width;
      const tw = c.measureText(CRON24).width;
      c.restore();
      const x0 = ln0.x + pre + tw / 2;
      const y0 = ln0.cy - lift * (m ? 26 : 30);
      const x1 = L.clock.x + L.clock.r - (m ? 20 : 26);
      const y1 = L.clock.y;
      const x = lerp(x0, x1, fly);
      const y = lerp(y0, y1, fly) - Math.sin(fly * Math.PI) * (m ? 40 : 60);
      const txt = fly < 0.55 ? CRON24 : "3";
      D.text(g, txt, x, y + 5, { px: px * (1 + 0.3 * Math.sin(fly * Math.PI)) * (fly >= 0.55 ? 1.25 : 1), w: 800, fam: "mono", color: C_.amber, align: "center", glow: 14 + 10 * lift });
    }

    // 둘째 박자: 점이 시계에서 settle() 줄로
    if (run > 0 && beat === 1) {
      const from = [L.clock.x + L.clock.r, L.clock.y];
      const to = m ? [ln2.x + ln2.w + 16, ln2.cy] : [card.x, ln2.cy];
      const mid = m ? [from[0], to[1] - 40] : [to[0] - 60, from[1]];
      let x;
      let y;
      if (run < 0.6) {
        const t = run / 0.6;
        x = lerp(from[0], mid[0], t);
        y = lerp(from[1], mid[1], t);
      } else {
        const t = (run - 0.6) / 0.4;
        x = lerp(mid[0], to[0], t);
        y = lerp(mid[1], to[1], t);
      }
      D.poly(g, [from, mid, [x, y]], 1, { color: C_.amber, w: 1.4, dash: [4, 6], alpha: 0.6 });
      D.dot(g, x, y, m ? 5 : 7, { color: C_.amber, glow: 18 + 10 * wake });
    }

    // 셋째 박자: 셋이 같은 때에 쏘고 락이 하나만 통과시킨다
    if (split > 0) {
      const K = L.lock;
      lock24(g, K.x, K.y, m ? 0.9 : 1.1, { alpha: split, glow: shoot >= 1 ? 14 + 8 * pulse : 0 });
      D.text(g, "락", K.x, K.y + (m ? 34 : 40), { px, w: 800, color: C_.amber, align: "center", alpha: split });
      L.three.forEach((b, i) => {
        const from = m ? [b.cx, b.y + b.h] : [b.x + b.w, b.cy];
        const to = m ? [K.x + (i - 1) * 16, K.y - 24] : [K.x - 24, K.y + (i - 1) * 14];
        if (shoot > 0) {
          const x = lerp(from[0], to[0], shoot);
          const y = lerp(from[1], to[1], shoot);
          D.poly(g, [from, [x, y]], 1, { color: i === 1 ? C_.amber : C_.ink3, w: 1.2, dash: [4, 6], alpha: 0.55 });
          if (i === 1 && pass > 0) {
            // 하나만 통과해 @SchedulerLock 줄로
            const t2 = m ? [ln1.x + ln1.w + 16, ln1.cy] : [card.x, ln1.cy];
            const x2 = lerp(K.x + (m ? 0 : 24), t2[0], pass);
            const y2 = lerp(K.y + (m ? 24 : 0), t2[1], pass);
            D.poly(g, [[K.x + (m ? 0 : 24), K.y + (m ? 24 : 0)], [x2, y2]], 1, { color: C_.amber, w: 1.4, dash: [4, 6], alpha: 0.6 });
            D.dot(g, x2, y2, m ? 5 : 7, { color: C_.amber, glow: 18 + 10 * done });
          } else D.dot(g, x, y, m ? 5 : 7, { color: i === 1 ? C_.amber : C_.ink3, glow: i === 1 ? 14 : 0 });
          if (i !== 1 && shoot >= 1) {
            const s = E.stamp(seg(p, 0.91, 0.94));
            const r = 6 * s;
            D.line(g, x - r, y - r, x + r, y + r, { color: C_.bad, w: 2.4, glow: 8 });
            D.line(g, x + r, y - r, x - r, y + r, { color: C_.bad, w: 2.4, glow: 8 });
          }
        }
      });
    }

    /* 시선 자리 */
    const pinX = (ln) => (m ? ln.x + ln.w : card.x + 70);
    g.mark("cron", pinX(ln0), ln0.cy);
    g.mark("clock", m ? L.clock.x : L.clock.x + L.clock.r, L.clock.y);
    g.mark("lock", pinX(ln1), ln1.cy);
  },
});
