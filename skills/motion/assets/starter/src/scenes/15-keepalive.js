/* s15 연결 다시 쓰기 — 요청 다섯 번이 매번 악수 사선(SYN · SYN-ACK · ACK)부터 그어요. 그리는 끝이 오른쪽에 붙은 채 카메라가 물러나서
   시간축이 끝없이 늘어나요. 연결을 살려 두면 악수 넷이 아코디언처럼 접히고, 빠진 조각 넷이 시간축 아래로 떨어져 「빠진 시간」 자리에 쌓여요.
   그다음 노트북과 서버가 마주 서고, 미리 열어 둔 연결 네 줄 가운데 빈 줄을 골라 요청이 타고 나가요(커넥션 풀).
   좌표는 (s, l) 두 축으로 짠다: s = 시간 · 노트북→서버 방향, l = 두 길이 놓인 방향. 데스크톱은 s가 가로, 모바일은 s가 세로. */
const AT = [0, 0.3, 0.6];
const NREQ = 5;
const T_NEW = NREQ * 4; // 반 왕복 단위: 연결마다 악수 2 + 요청 · 응답 2
const T_KEEP = 2 + NREQ * 2;
const POOL_N = 4;
/** 커넥션 풀 일정: [도착, 걸리는 시간] → 도착할 때 비어 있는 가장 앞 줄을 고른다(모두 차면 먼저 비는 줄을 기다린다). */
const REQS = (() => {
  const plan = [
    [0, 0.3],
    [0.06, 0.42],
    [0.12, 0.24],
    [0.2, 0.36],
    [0.3, 0.3],
    [0.38, 0.26],
    [0.46, 0.34],
    [0.54, 0.3],
    [0.62, 0.28],
    [0.7, 0.3],
    [0.78, 0.3],
    [0.84, 0.3],
  ];  const free = new Array(POOL_N).fill(0);
  return plan.map(([a, d]) => {
    let j = free.findIndex((f) => f <= a);
    let s = a;
    if (j < 0) {
      const mn = Math.min(...free);
      j = free.indexOf(mn);
      s = mn;
    }
    free[j] = s + d;
    return { a: s, d, j };
  });
})();

const P = (L, s, l) => (L.m ? [l, s] : [s, l]);

function lay(g) {
  const { G, m } = g;
  if (m) {
    const hostS = G.y + 150;
    const S1 = G.y + G.h - 136;
    const A = G.x + 92;
    return {
      m,
      L1: G.x + G.w * 0.46,
      L2: G.x + G.w * 0.86,
      hostS,
      S0: hostS + 72,
      S1,
      A,
      A2: A + 22,
      hw: 80,
      hh: 54,
      Lm: G.x + G.w * 0.5,
      Lc: hostS,
      Ls: S1 - 6,
      off: [-75, -25, 25, 75],
      half: 27,
    };
  }
  const L1 = G.y + G.h * 0.36;
  const L2 = G.y + G.h * 0.66;
  const A = L2 + 56;
  return {
    m,
    L1,
    L2,
    hostS: G.x + 62,
    S0: G.x + 150,
    S1: G.x + G.w - 24,
    A,
    A2: A + 26,
    hw: 104,
    hh: 60,
    Lm: (L1 + L2) / 2,
    Lc: G.x + 92,
    Ls: G.x + G.w - 80,
    off: [-84, -28, 28, 84],
    half: 52,
  };
}

/** s 구간 [a, b]를 l 자리에 굵은 막대로. */
const bar = (g, L, a, b, l, color, o = {}) => {
  if (b - a < 0.5) return;
  D.line(g, ...P(L, a, l), ...P(L, b, l), { color, w: o.w ?? (L.m ? 8 : 10), cap: "butt", alpha: o.alpha ?? 1, glow: o.glow ?? 8 });
};
/** 두 길 사이 옅은 띠(연결 하나). */
const band = (g, L, a, b, l0, l1, color) => {
  const [x0, y0] = P(L, a, l0);
  const [x1, y1] = P(L, b, l1);
  D.rect(g, x0, y0, x1 - x0, y1 - y0, { color });
};
/** 작은 알약(요청 주황 · 응답 민트). */
const pill = (g, x, y, color, fill, m, a = 1) => {
  const w = m ? 22 : 40;
  const h = m ? 14 : 18;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: fill, stroke: color, sw: 1.5, r: h / 2, alpha: a, glow: 14 });
};

scene({
  id: "s15",
  len: 340,
  ...T("s15", AT, [0.3, 0.3, 0.38]),
  draw(g, p) {
    const L = lay(g);
    const { m } = L;
    const Q = (s, l) => P(L, s, l);
    const span = L.S1 - L.S0;

    // ── 진행 ──
    // 박자 1: 첫 연결이 다 그려진 상태에서 시작해 다섯 번째까지. 끝이 오른쪽에 닿으면 카메라가 물러난다(u가 줄어든다).
    const tau = lerp(4, T_NEW, seg(p, 0.02, 0.27));
    const u = span / Math.max(6, tau);
    const S = (t) => L.S0 + t * u;
    // 박자 2: 두 번째부터 악수가 하나씩 접힌다(아코디언) → 「빠진 시간」
    const c = [0, 1, 2, 3, 4].map((i) => (i === 0 ? 0 : E.inOut(seg(p, 0.32 + (i - 1) * 0.03, 0.44 + (i - 1) * 0.03))));
    const cAll = seg(p, 0.32, 0.53);
    const brk = seg(p, 0.52, 0.575);
    // 박자 3: 시간 그림이 걷히고 노트북 · 서버가 마주 선다 → 연결 네 줄 → 요청이 빈 줄을 골라 탄다
    const fade = E.inOut(seg(p, 0.605, 0.645));
    const glide = E.inOut(seg(p, 0.61, 0.67));
    const pipeK = [0, 1, 2, 3].map((j) => E.out(seg(p, 0.672 + j * 0.016, 0.712 + j * 0.016)));
    const poolA = seg(p, 0.74, 0.78);
    // 끝에서도 요청 몇 개가 줄 위에 떠 있게(동작 줄이기의 완성 그림도 같은 순간)
    const poolT = seg(p, 0.77, 0.999) * 0.92;

    // 연결 다섯 개의 자리(접힌 만큼 앞으로 당겨진다)
    const cons = [];
    let acc = 0;
    for (let i = 0; i < NREQ; i++) {
      const w = 2 * (1 - c[i]);
      cons.push({ s0: acc, w, t0: 4 * i, c: c[i] });
      acc += w + 2;
    }
    const tEnd = acc;
    const endT = Math.min(tau, tEnd);

    // ── 시간 그림(박자 1 · 2) ──
    const tl = 1 - fade;
    if (tl > 0.01) {
      const ctx = g.ctx;
      ctx.save();
      ctx.globalAlpha *= tl;
      // 길 두 줄
      for (const ln of [L.L1, L.L2]) D.line(g, ...Q(L.S0, ln), ...Q(L.S1, ln), { color: C_.line2, dash: [3, 7] });
      // 연결: 길 위에 켜진 보라 구간 + 두 길 사이 옅은 띠. 새로 맺을 때마다 틈(끊김)이 있고, 살려 두면 틈이 닫혀 한 줄이 된다.
      cons.forEach((k, i) => {
        const vis = clamp((tau - k.t0) / 4);
        if (vis <= 0) return;
        const gl = i > 0 ? 5 * (1 - k.c) : 0;
        const gr = i < NREQ - 1 && vis >= 1 ? 5 * (1 - cons[i + 1].c) : 0;
        const a = S(k.s0) + gl;
        const b = S(k.s0 + (k.w + 2) * vis) - gr;
        if (b <= a) return;
        band(g, L, a, b, L.L1, L.L2, "rgba(196,155,255,0.055)");
        for (const ln of [L.L1, L.L2]) D.line(g, ...Q(a, ln), ...Q(b, ln), { color: C_.router, w: 3, alpha: 0.8, glow: 8, cap: "butt" });
      });
      const conA = m ? [L.L2 + 8, L.S0 + 16] : [L.S0 + 4, L.L1 - 12];
      D.text(g, "연결", conA[0], conA[1], { px: m ? 13 : 15, w: 800, color: C_.router, align: "left" });

      // 사선: 악수(SYN · SYN-ACK · ACK) 보라, 요청 주황, 응답 민트
      const lab = 1 - seg(tau, 6.2, 9);
      cons.forEach((k, i) => {
        const hs = i === 0 ? 1 : 1 - k.c;
        const x = k.s0;
        const w = k.w;
        const legs = [
          [x, L.L1, x + w / 2, L.L2, clamp(tau - k.t0), C_.router, hs, "SYN", 0.3],
          [x + w / 2, L.L2, x + w, L.L1, clamp(tau - k.t0 - 1), C_.router, hs, "SYN-ACK", 0.3],
          [x + w, L.L1, x + w + 0.85, L.L2, clamp((tau - k.t0 - 2) / 0.85), C_.router, hs * 0.85, "ACK", 0.22],
          [x + w + 0.15, L.L1, x + w + 1, L.L2, clamp((tau - k.t0 - 2.15) / 0.85), C_.row, 1, "요청", 0.3],
          [x + w + 1, L.L2, x + w + 2, L.L1, clamp(tau - k.t0 - 3), C_.server, 1, "응답", 0.5],
        ];
        legs.forEach(([t0, l0, t1, l1, kd, col, a, name, f], li) => {
          if (kd <= 0 || a <= 0.01) return;
          const A = Q(S(t0), l0);
          const B = Q(S(t1), l1);
          const hd = D.poly(g, [A, B], kd, { color: col, w: li === 2 ? 1.5 : li === 3 ? 3 : 2.2, alpha: a, glow: li >= 3 ? 10 : 6 });
          if (kd < 1) {
            if (li === 3) pill(g, hd[0], hd[1], C_.row, "rgba(255,154,77,0.25)", m);
            else D.dot(g, hd[0], hd[1], m ? 4 : 5, { color: col, glow: 14, alpha: a });
          }
          if (i === 0 && lab > 0.01 && kd >= 1) {
            const fm = m ? [0.3, 0.45, 0.2, 0.75, 0.5][li] : f;
            const lx = lerp(A[0], B[0], fm);
            const ly = lerp(A[1], B[1], fm);
            const o = { px: m ? 13 : 14, w: 800, fam: "mono", color: col, alpha: lab, stroke: 4 };
            if (m) D.text(g, name, lx, ly - 7, { ...o, align: "center" });
            else D.text(g, name, lx + (li >= 3 ? 10 : -9), ly + 5, { ...o, align: li >= 3 ? "left" : "right" });
          }
        });
      });

      // 시간축: 악수(보라) · 요청과 응답(주황) 막대
      const tx = m ? [L.A, L.S0 - 12] : [L.S0 - 12, L.A + 5];
      D.text(g, "시간", tx[0], tx[1], { px: m ? 13 : 15, w: 800, color: C_.ink2, align: m ? "center" : "right" });
      D.line(g, ...Q(L.S0, L.A), ...Q(L.S0 + span, L.A), { color: C_.line2, w: 1 });
      cons.forEach((k, i) => {
        const hv = clamp((tau - k.t0) / 2);
        const rv = clamp((tau - k.t0 - 2) / 2);
        if (hv > 0 && k.w > 0.02) bar(g, L, S(k.s0) + 1, S(k.s0 + k.w * hv) - 1, L.A, C_.router);
        if (rv > 0) bar(g, L, S(k.s0 + k.w) + 1, S(k.s0 + k.w + 2 * rv) - 1, L.A, C_.row);
        const la = (hv >= 1 ? 1 : 0) * (1 - seg(k.c, 0, 0.25));
        if (la > 0.01) {
          const sc = S(k.s0 + k.w / 2);
          if (m) D.text(g, "악수 왕복", L.A - 12, sc + 5, { px: 13, w: 800, color: C_.router, align: "right", alpha: la });
          else D.text(g, "악수 왕복", sc, L.A - 13, { px: 14, w: 800, color: C_.router, align: "center", alpha: la, stroke: 4 });
        }
      });
      // 원래 끝(점선)과 지금 끝
      if (cAll > 0) {
        D.line(g, ...Q(S(tEnd), L.A), ...Q(S(T_NEW), L.A), { color: C_.ink3, w: 1.5, dash: [4, 5], alpha: cAll });
        const [ox, oy] = Q(S(T_NEW), L.A);
        if (m) D.line(g, ox - 9, oy, ox + 9, oy, { color: C_.ink3, w: 1.5, alpha: cAll });
        else D.line(g, ox, oy - 9, ox, oy + 9, { color: C_.ink3, w: 1.5, alpha: cAll });
      }
      const [ex, ey] = Q(S(endT), L.A);
      D.dot(g, ex, ey, m ? 5 : 6, { color: C_.amber, glow: 16 });

      // 빠진 악수 조각: 시간축 아래로 떨어져 원래 끝 쪽으로 미끄러져 쌓인다
      for (let i = 1; i < NREQ; i++) {
        const k = cons[i].c;
        if (k <= 0) continue;
        const drop = E.out(seg(k, 0, 0.35));
        const slide = E.inOut(seg(k, 0.25, 1));
        const s0 = lerp(cons[i].s0, T_KEEP + 2 * (i - 1), slide);
        const l = lerp(L.A, L.A2, drop);
        const [x0, y0] = Q(S(s0) + 1.5, l);
        const [x1, y1] = Q(S(s0 + 2) - 1.5, l);
        const th = m ? 9 : 11;
        if (m) D.rect(g, x0 - th / 2, y0, th, y1 - y0, { color: "rgba(196,155,255,0.16)", stroke: C_.router, sw: 1.3, r: 3, dash: [3, 3], glow: 8 });
        else D.rect(g, x0, y0 - th / 2, x1 - x0, th, { color: "rgba(196,155,255,0.16)", stroke: C_.router, sw: 1.3, r: 3, dash: [3, 3], glow: 8 });
      }
      // 「빠진 시간」 괄호
      if (brk > 0) {
        const a = Math.min(1, brk * 2);
        const st = E.stamp(brk);
        const bl = L.A2 + (m ? -24 : 18);
        const sa = S(T_KEEP) + 2;
        const sb = S(T_NEW) - 2;
        const tick = m ? 7 : 8;
        const dir = m ? 1 : -1;
        D.poly(g, [Q(sa, bl + dir * tick), Q(sa, bl), Q(sb, bl), Q(sb, bl + dir * tick)], 1, { color: C_.amber, w: 2, alpha: a, glow: 10 });
        const mid = (sa + sb) / 2;
        if (m) D.text(g, "빠진 시간", bl - 10, mid + 6, { px: 15 * (0.7 + 0.3 * st), w: 900, color: C_.amber, align: "right", alpha: a, stroke: 5 });
        else D.text(g, "빠진 시간", mid, bl + 30, { px: 20 * (0.7 + 0.3 * st), w: 900, color: C_.amber, align: "center", alpha: a, stroke: 5 });
      }
      ctx.restore();
    }

    // ── 커넥션 풀(박자 3): 노트북에 꽂힌 연결 네 줄이 다발로 퍼졌다가 서버에 다시 모여 꽂힌다 ──
    const ca = L.Lc + L.half + (m ? 42 : 0);
    const cb = L.Ls - L.half;
    const B = m ? 56 : 96;
    const lAt = (j, s) => L.Lm + L.off[j] * (0.28 + 0.72 * E.inOut(seg(s, ca, ca + B)) * (1 - E.inOut(seg(s, cb - B, cb))));
    const busy = [null, null, null, null];
    REQS.forEach((r) => {
      const lt = (poolT - r.a) / r.d;
      if (poolT > 0 && lt > 0 && lt < 1) busy[r.j] = lt < 0.5 ? C_.row : C_.server;
    });
    if (pipeK[0] > 0) {
      // 풀 테두리와 이름
      if (poolA > 0) {
        const pad = m ? 14 : 18;
        const [x0, y0] = Q(ca + B * 0.55, L.Lm + L.off[0] - pad);
        const [x1, y1] = Q(cb - B * 0.55, L.Lm + L.off[3] + pad);
        D.rect(g, x0, y0, x1 - x0, y1 - y0, { stroke: C_.amber, sw: 1.5, r: 14, dash: [5, 6], alpha: 0.7 * poolA });
        const st = E.stamp(poolA);
        if (m) D.text(g, "커넥션 풀", Math.min(x0, x1) - 8, (y0 + y1) / 2 + 6, { px: 15 * (0.7 + 0.3 * st), w: 900, color: C_.amber, align: "right", alpha: poolA });
        else D.text(g, "커넥션 풀", Math.min(x0, x1) + 4, Math.max(y0, y1) + 30, { px: 20 * (0.7 + 0.3 * st), w: 900, color: C_.amber, align: "left", alpha: poolA });
      }
      for (let j = 0; j < POOL_N; j++) {
        const k = pipeK[j];
        if (k <= 0) continue;
        const pts = [];
        const NP = 40;
        for (let i = 0; i <= NP; i++) {
          const sv = ca + ((cb - ca) * i) / NP;
          pts.push(Q(sv, lAt(j, sv)));
        }
        const col = busy[j] ?? C_.router;
        const lit = busy[j] ? 1 : 0;
        D.poly(g, pts, k, { color: col, w: m ? 7 : 10, alpha: 0.16 + 0.12 * lit });
        const hd = D.poly(g, pts, k, { color: col, w: 1.8, alpha: 0.6 + 0.4 * lit, glow: lit ? 14 : 4 });
        // 미리 열 때 머리가 서버까지 달려간다
        if (k < 1) D.dot(g, hd[0], hd[1], m ? 4 : 5, { color: C_.router, glow: 16 });
        // 꽂힌 자리(노트북 쪽 · 서버 쪽)
        for (const sv of [ca, cb]) {
          if (sv === cb && k < 1) continue;
          const [cx, cy] = Q(sv, lAt(j, sv));
          const pw = m ? 9 : 12;
          const ph = m ? 12 : 9;
          D.rect(g, cx - pw / 2, cy - ph / 2, pw, ph, { color: C_.router, r: 2, glow: 8 });
        }
        // 고르는 순간: 고른 빈 줄 입구에 고리
        const [cx, cy] = Q(ca, lAt(j, ca));
        REQS.forEach((r) => {
          if (r.j !== j || poolT <= r.a) return;
          const fl = 1 - seg(poolT, r.a, r.a + 0.07);
          if (fl > 0.01) D.dot(g, cx, cy, (m ? 9 : 12) + (1 - fl) * 12, { fill: false, ring: C_.amber, ringW: 2, alpha: fl });
        });
      }
      const la = seg(pipeK[3], 0.5, 1);
      if (m) D.text(g, "연결", L.Lm + L.off[3] + 12, (ca + cb) / 2, { px: 13, w: 800, color: C_.router, align: "left", alpha: la });
      else D.text(g, "연결", cb - B - 30, L.Lm + L.off[0] - 14, { px: 15, w: 800, color: C_.router, align: "right", alpha: la });
    }

    // ── 노트북 · 서버(박자 3에서 마주 선다) ──
    const nb = Q(L.hostS, L.L1);
    const sb2 = Q(L.hostS, L.L2);
    const nt = Q(L.Lc, L.Lm);
    const st2 = Q(L.Ls, L.Lm);
    const sGlow = busy.some((b) => b === C_.row) ? 14 : 0;
    W.host(g, lerp(nb[0], nt[0], glide), lerp(nb[1], nt[1], glide), "노트북", C_.client, { w: L.hw, h: L.hh });
    W.host(g, lerp(sb2[0], st2[0], glide), lerp(sb2[1], st2[1], glide), "서버", C_.server, { w: L.hw, h: L.hh, glow: sGlow });

    // 풀 안의 요청: 고른 줄을 타고 서버까지, 응답은 같은 줄로 돌아온다
    if (poolT > 0) {
      REQS.forEach((r, ri) => {
        const lt = (poolT - r.a) / r.d;
        if (lt <= 0 || lt >= 1) return;
        const go = lt < 0.5;
        const q = go ? lt / 0.5 : (lt - 0.5) / 0.5;
        const sv = go ? lerp(ca, cb, E.inOut(q)) : lerp(cb, ca, E.inOut(q));
        const [x, y] = Q(sv, lAt(r.j, sv));
        const col = go ? C_.row : C_.server;
        pill(g, x, y, col, go ? "rgba(255,154,77,0.3)" : "rgba(95,227,176,0.25)", m, seg(q, 0, 0.12));
        if (ri === 0 && go) {
          if (m) D.text(g, "요청", x - 16, y + 5, { px: 13, w: 800, color: C_.row, align: "right", stroke: 4 });
          else D.text(g, "요청", x, y - 16, { px: 14, w: 800, color: C_.row, align: "center", stroke: 4 });
        }
      });
    }

    // ── 시선 자리 ──
    const u0 = span / 6;
    g.mark("new", ...(m ? Q(L.S0, L.L1) : Q(L.S0 + u0, L.L1)));
    g.mark("keep", ...Q(L.S1, L.L1));
    g.mark("pool", ...(m ? Q(ca + 18, L.Lm) : Q((ca + cb) / 2, L.Lm + L.off[0])));
  },
});
