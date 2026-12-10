/* s21 주문 한 줄이 지나온 길 — 이번 편 전체가 한 줄의 롤러코스터가 된다. 왕복 한 번 = 고리 하나.
   주문 한 줄이 알약이 되어 DNS · TCP · TLS · HTTP 고리를 차례로 돌며 건너가 서버에 닿는다(200).
   그 길의 그림자가 떨어져 팽팽히 당겨지며 시간 막대 한 줄이 되고, 막대가 주소 찾기 · 연결 맺기 · 서버 처리 · 데이터 크기 네 토막으로 갈라져 계단으로 내려앉는다.
   마지막엔 세 방법이 고리를 접는다. 연결을 다시 쓰면 TCP · TLS 고리가 사라지고, 따로 보내던 요청 고리 셋이 하나로 묶이고,
   가까운 곳에 두면 남은 고리가 작아진다. 서버가 노트북 쪽으로 끌려와 길이 짧아지고, 비워진 자리에 세 방법이 남는다. */
const A = [0, 0.34, 0.66];
const ST = [
  { name: "DNS", c: C_.dns },
  { name: "TCP", c: C_.router },
  { name: "TLS", c: C_.lock },
  { name: "HTTP", c: C_.row },
];
const PART = [
  { name: "주소 찾기", c: C_.dns, f: 0.16 },
  { name: "연결 맺기", c: C_.router, f: 0.3 },
  { name: "서버 처리", c: C_.server, f: 0.24 },
  { name: "데이터 크기", c: C_.row, f: 0.3 },
];
const WAYS = ["연결 다시 쓰기", "묶어서 보내기", "가까운 곳에 두기"];

function base(g) {
  const { G, m } = g;
  if (m) {
    const R0 = 22;
    const hw = 40;
    const xl = G.x + 22;
    const xs0 = G.x + G.w - 22;
    const yR = G.y + G.h * 0.36;
    const m0 = 10;
    const G0 = (xs0 - hw / 2 - (xl + hw / 2) - 2 * m0) / 4 - 2 * R0;
    return { m, G, R0, hw, hh: 30, xl, xs0, yR, m0, G0, bx0: G.x + 88, BW: G.w - 92, rowY: (i) => G.y + G.h * 0.54 + i * 34, bh: 14 };
  }
  const R0 = clamp(G.h * 0.085, 44, 56);
  const hw = 86;
  const xl = G.x + 50;
  const xs0 = G.x + G.w - 56;
  const yR = G.y + G.h * 0.5;
  const m0 = 56;
  const G0 = (xs0 - hw / 2 - (xl + hw / 2) - 2 * m0) / 4 - 2 * R0;
  return { m, G, R0, hw, hh: 58, xl, xs0, yR, m0, G0, bx0: G.x + 176, BW: G.w - 232, rowY: (i) => G.y + G.h * (0.69 + i * 0.072), bh: 18 };
}

/** 고리 반지름 r[4]와 간격 배율로 길을 만든다. 돌려주는 값: 길 점들 · 고리 가운데 · 서버 x. */
function track(B, r, gapK = 1, marK = 1) {
  const { yR } = B;
  let x = B.xl + B.hw / 2;
  const pts = [[x, yR]];
  x += B.m0 * marK;
  const cx = [];
  r.forEach((ri) => {
    const slot = 2 * ri + B.G0 * (ri / B.R0) * gapK;
    const c = x + slot / 2;
    cx.push(c);
    pts.push([c, yR]);
    if (ri > 0.5) {
      const n = 30;
      for (let j = 1; j <= n; j++) {
        const th = (j / n) * Math.PI * 2;
        pts.push([c + ri * Math.sin(th), yR - ri + ri * Math.cos(th)]);
      }
    }
    x += slot;
  });
  x += B.m0 * marK;
  pts.push([x, yR]);
  return { pts, cx, xs: x + B.hw / 2 };
}
/** 점들을 길이 기준으로 고르게 다시 찍는다. */
function resample(pts, n) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = cum[cum.length - 1];
  const out = [];
  let k = 1;
  for (let j = 0; j <= n; j++) {
    const d = (j / n) * tot;
    while (k < cum.length - 1 && cum[k] < d) k++;
    const f = (d - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]);
    out.push([lerp(pts[k - 1][0], pts[k][0], clamp(f)), lerp(pts[k - 1][1], pts[k][1], clamp(f))]);
  }
  return out;
}
function rowW(g, s) {
  const ss = s * (g.m ? 0.82 : 1);
  const c = g.ctx;
  c.save();
  D.font(g, 15 * ss, 700, MONO);
  const tw = c.measureText(`${ROW.date}  ${ROW.menu}  ${ROW.won}`).width;
  c.restore();
  return tw + 34 * ss;
}
/** 작은 자물쇠. */
function lock(g, x, y, s, color, a) {
  D.rect(g, x - 9 * s, y - 3 * s, 18 * s, 14 * s, { color, r: 3 * s, alpha: a });
  const c = g.ctx;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = color;
  c.lineWidth = 2.2 * s;
  c.beginPath();
  c.arc(x, y - 3 * s, 6 * s, Math.PI, 0);
  c.stroke();
  c.restore();
}

scene({
  id: "s21",
  len: 340,
  ...T("s21", A),
  draw(g, p) {
    const { m, G } = g;
    const rd = Engine.reduce;
    const B = base(g);
    const { R0, yR, hw, hh } = B;
    const b1 = p >= A[1];
    const b2 = p >= A[2];

    // ── 박자 3: 세 방법이 고리를 접는다 ──
    const f1 = b2 ? E.inOut(seg(p, 0.69, 0.765)) : 0; // 연결 다시 쓰기
    const f2 = b2 ? seg(p, 0.775, 0.85) : 0; // 묶어서 보내기
    const f3 = b2 ? E.inOut(seg(p, 0.86, 0.925)) : 0; // 가까운 곳에 두기
    const ride2 = b2 ? seg(p, 0.93, 0.97) : 0;
    const sh = 1 - 0.45 * f3;
    const r = [R0 * sh, R0 * (1 - f1) * sh, R0 * (1 - f1) * sh, R0 * sh];
    const TK = track(B, r, 1 - 0.5 * f3, 1 - 0.5 * f3);
    const T0 = track(B, [R0, R0, R0, R0]);
    const xs = TK.xs;

    // 원래 길(박자 3): 옅은 그림자로 남는다
    if (b2 && f1 > 0) D.poly(g, T0.pts, 1, { color: "#3c3b43", w: 1.5, dash: [4, 6] });

    // ── 길: 옅은 바탕 ──
    D.poly(g, TK.pts, 1, { color: "#4a4853", w: m ? 1.6 : 2.2 });

    // ── 박자 1: 주문 한 줄이 알약이 되어 고리를 돈다 ──
    const drop = seg(p, 0.02, 0.055);
    const ride = b1 ? 1 : seg(p, 0.055, 0.285);
    const arrive = b1 ? 1 : seg(p, 0.285, 0.31);
    const lit = D.poly(g, TK.pts, b2 ? 1 : ride, { color: C_.row, w: m ? 2.4 : 3.2, glow: 14, alpha: b1 ? (b2 ? 0.75 : 0.55) : 0.95 });
    // 고리마다: 이름(위) · 안쪽 그림 — 알약이 지나가면 켜진다
    const loopLen = 2 * Math.PI * R0;
    const segTot = (() => {
      // 원래 길에서 고리 i를 다 돈 지점의 진행률
      const pts = T0.pts;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const tot = cum[cum.length - 1];
      return T0.cx.map((c) => {
        const before = c - (B.xl + hw / 2);
        // 고리 앞 직선 길이 + 앞 고리들 둘레
        return before;
      }).map((d, i) => (d + (i + 1) * loopLen) / tot);
    })();
    ST.forEach((s, i) => {
      const ri = r[i];
      if (ri < 1) return;
      const cx = TK.cx[i];
      const on = b1 || ride >= segTot[i] - 0.005;
      const a = clamp((ri / R0 - 0.3) / 0.4);
      D.poly(g, (() => {
        const pts = [];
        for (let j = 0; j <= 40; j++) {
          const th = (j / 40) * Math.PI * 2;
          pts.push([cx + ri * Math.sin(th), yR - ri + ri * Math.cos(th)]);
        }
        return pts;
      })(), 1, { color: s.c, w: m ? 2 : 3, alpha: (on ? 0.95 : 0.35) * a, glow: on ? 14 : 0 });
      // 모바일은 고리가 촘촘해서 TCP · HTTP 이름을 길 아래에 둔다
      const below = m && i % 2 === 1;
      D.text(g, s.name, cx, below ? yR + 19 : yR - 2 * ri - (m ? 9 : 14), { px: m ? 14 : 20, w: 900, color: s.c, align: "center", alpha: (on ? 1 : 0.5) * a });
      if (!m && on && ri > R0 * 0.8) {
        const iy = yR - ri;
        if (i === 0) D.text(g, "203.0.113.10", cx, iy + 5, { px: 13, w: 700, fam: "mono", color: s.c, align: "center" });
        if (i === 1) {
          D.arrow(g, cx - 18, iy - 12, cx + 18, iy - 12, { color: s.c, w: 2, head: 8 });
          D.arrow(g, cx + 18, iy, cx - 18, iy, { color: s.c, w: 2, head: 8 });
          D.arrow(g, cx - 18, iy + 12, cx + 18, iy + 12, { color: s.c, w: 2, head: 8 });
        }
        if (i === 2) lock(g, cx, iy + 2, 1.3, s.c, 1);
        if (i === 3) D.text(g, "POST", cx, iy + 6, { px: 16, w: 800, fam: "mono", color: s.c, align: "center" });
      }
    });
    // 묶어서 보내기: 따로 보내던 요청 고리 둘이 HTTP 고리 바깥에 나타났다가 안으로 접혀 하나가 된다
    if (f2 > 0 && f2 < 1) {
      const cx = TK.cx[3];
      const ri = r[3];
      const show = E.out(clamp(f2 / 0.35));
      const merge = E.inOut(clamp((f2 - 0.4) / 0.6));
      for (let j = 1; j <= 2; j++) {
        const rr = ri + j * (m ? 6 : 10) * show * (1 - merge);
        const pts = [];
        for (let q = 0; q <= 40; q++) {
          const th = (q / 40) * Math.PI * 2;
          pts.push([cx + rr * Math.sin(th) + j * (m ? 5 : 9) * (1 - merge), yR - rr + rr * Math.cos(th)]);
        }
        D.poly(g, pts, 1, { color: C_.row, w: m ? 1.4 : 2, dash: [4, 4], alpha: 0.85 * show * (1 - merge * 0.9), glow: 8 });
      }
    }

    // ── 노트북 · 서버 ──
    W.host(g, B.xl, yR, "노트북", C_.client, { w: hw, h: hh });
    const arrK = b2 ? (ride2 >= 1 ? 1 : 0) : arrive;
    W.host(g, xs, yR, "서버", C_.server, { w: hw, h: hh, glow: 18 * arrK });
    if (arrK > 0) {
      const st = E.stamp(clamp(b2 ? 1 : arrive));
      D.text(g, "200", xs, yR - hh / 2 - (m ? 10 : 16), { px: (m ? 15 : 22) * (0.75 + 0.25 * st), w: 900, fam: "mono", color: C_.server, align: "center", alpha: clamp(st) });
    }
    // 알약(달리는 주문)
    if (!rd && !b1 && drop > 0 && ride < 1) W.packet(g, lit[0], lit[1], { w: m ? 22 : 30, glow: 20 });
    if (!rd && b2 && ride2 > 0 && ride2 < 1) {
      const h = D.poly(g, TK.pts, ride2, { color: C_.row, w: m ? 2.4 : 3.2, glow: 18 });
      W.packet(g, h[0], h[1], { w: m ? 22 : 30, glow: 20 });
    }
    // 주문 한 줄: 처음엔 노트북 위, 박자 1이 시작하면 노트북으로 내려앉아 알약이 된다
    const RW = rowW(g, m ? 0.85 : 0.9);
    const rx0 = m ? G.x + G.w / 2 : G.x + RW / 2 + 4;
    const ry0 = m ? G.y + G.h * 0.1 : yR - 2 * R0 - (m ? 50 : 78);
    if (drop < 1 && !b1) {
      const e = E.inOut(drop);
      W.row(g, lerp(rx0, B.xl + hw / 2, e), lerp(ry0, yR, e), { s: m ? 0.85 : 0.9, alpha: 1 - e, glow: 18 });
    }

    // ── 박자 2: 길의 그림자가 떨어져 당겨지며 시간 막대가 되고, 네 토막으로 갈라진다 ──
    const { bx0, BW, bh } = B;
    const pull = b1 ? seg(p, A[1] + 0.02, A[1] + 0.12) : 0;
    const thick = b1 ? seg(p, A[1] + 0.12, A[1] + 0.15) : 0;
    const split = b1 ? seg(p, A[1] + 0.155, A[2] - 0.04) : 0;
    const fade = b2 ? 0.26 : 1; // 박자 3에서는 옅게(지난 그림)
    if (b1 && thick < 1) {
      const src = resample(T0.pts, 160);
      const pts = src.map(([sx, sy], j) => {
        const f = j / 160;
        const k = E.inOut(clamp(pull * 1.5 - f * 0.5));
        return [lerp(sx, bx0 + f * BW, k), lerp(sy, B.rowY(0), k)];
      });
      D.poly(g, pts, 1, { color: C_.ink2, w: lerp(m ? 1.6 : 2.2, bh, thick), alpha: 0.9 });
    }
    if (thick >= 1 || b2) {
      let cum = 0;
      PART.forEach((pt, i) => {
        const k = E.out(clamp(split * 1.6 - i * 0.2));
        const x0 = bx0 + cum * BW;
        const w = pt.f * BW;
        cum += pt.f;
        const y = lerp(B.rowY(0), B.rowY(i), k);
        const gapX = (m ? 2 : 3) * Math.min(1, split * 4);
        D.rect(g, x0 + gapX, y - bh / 2, w - gapX * 2, bh, { color: pt.c, r: bh / 2, alpha: fade, glow: b2 ? 0 : 12 });
        const la = (i === 0 ? clamp(split * 4) : clamp((k - 0.6) / 0.4)) * fade;
        if (la > 0) D.text(g, pt.name, m ? G.x + 2 : bx0 - 16, y + (m ? 5 : 6), { px: m ? 13 : 18, w: 800, color: pt.c, align: m ? "left" : "right", alpha: la });
      });
      const ex = clamp((split - 0.85) / 0.15) * fade;
      if (ex > 0) D.text(g, "예시", bx0 + BW, B.rowY(0) - bh / 2 - (m ? 8 : 12), { px: m ? 13 : 15, w: 700, color: C_.ink3, align: "right", alpha: ex });
    }

    // ── 박자 3: 비워진 자리에 세 방법이 남는다 ──
    if (b2) {
      const lx = m ? G.x + G.w - 128 : G.x + G.w - 262;
      const ks = [f1, f2, f3];
      WAYS.forEach((w, i) => {
        const k = E.stamp(clamp((ks[i] - 0.6) / 0.4));
        if (k <= 0.001) return;
        const y = m ? yR - 2 * R0 - 66 + i * 24 : yR - 2 * R0 + 6 + i * 42;
        D.text(g, `${i + 1}`, lx, y, { px: m ? 14 : 20, w: 900, fam: "mono", color: C_.amber, alpha: clamp(k) });
        D.text(g, w, lx + (m ? 18 : 28), y, { px: (m ? 15 : 24) * (0.8 + 0.2 * k), w: 900, color: C_.ink, alpha: clamp(k), stroke: 6 });
      });
    }

    // ── 시선 자리 ──
    g.mark("trail", m ? B.xl : rx0, m ? yR : ry0);
    g.mark("slow", (T0.cx[1] + T0.cx[2]) / 2, yR - 2 * R0 - (m ? 9 : 14));
    g.mark("end", (T0.cx[1] + T0.cx[2]) / 2, yR - 2 * R0 - (m ? 9 : 14));
  },
});
