/* 아이소메트릭 투영과 입체 도형. 전장 좌표는 (u, v, h): u = 깊이(앞줄 0 → 본진 12), v = 옆, h = 높이.
   데스크톱은 2:1 아이소메트릭, 모바일은 u가 거의 아래로 내려가는 세로형 투영이다. 두 투영 모두 +u · +v 면이 보는 쪽을 향한다.
   모든 도형은 V.P(u, v, h)로만 화면 좌표를 얻는다. */

function rgbOf(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** "#rrggbb" + 알파 → rgba */
function hexA(hex, a) {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${r},${g},${b},${a})`;
}
/** 어둡게: 각 채널 × k. 세 채널 합이 210 아래면 글 자리 측정에서 잉크로 세지 않는다(배경 구조물용). */
function shade(hex, k, a = 1) {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)},${a})`;
}
/** 두 색 섞기. */
function mixc(h1, h2, t, a = 1) {
  const A = rgbOf(h1);
  const B = rgbOf(h2);
  return `rgba(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))},${a})`;
}

const ISO_LAY = { desk: { a: [46, 23], b: [-46, 23], hz: 50 }, mob: { a: [6, 44], b: [-42, 15], hz: 44 } };
/** 보기 만들기: 전장의 (cu, cv)가 화면 (sx, sy)에 오고 z배로 키운다. */
function makeView(g, cu, cv, z, sx, sy) {
  const L = g.m ? ISO_LAY.mob : ISO_LAY.desk;
  const ax = L.a[0] * z;
  const ay = L.a[1] * z;
  const bx = L.b[0] * z;
  const by = L.b[1] * z;
  const hz = L.hz * z;
  const V = { g, z, cu, cv, sx, sy, zs: Math.sqrt(z) };
  V.P = (u, v, h = 0) => [sx + (u - cu) * ax + (v - cv) * bx, sy + (u - cu) * ay + (v - cv) * by - h * hz];
  V.depth = (u, v) => u * ay + v * by;
  return V;
}

/** (u0, v0)를 중심으로 s배 키운 보기(병력 모델을 타일보다 크게 그릴 때). */
function scaleView(V, u0, v0, s) {
  if (s === 1) return V;
  const W = { ...V, z: V.z * s, zs: V.zs * Math.sqrt(s) };
  W.P = (u, v, h = 0) => V.P(u0 + (u - u0) * s, v0 + (v - v0) * s, h * s);
  return W;
}

function hull2(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  for (const q of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const hi = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop();
    hi.push(q);
  }
  lo.pop();
  hi.pop();
  return lo.concat(hi);
}

const I = {
  /** 3D 점들로 된 면 하나. */
  face(V, pts3, fill, o = {}) {
    const pts = pts3.map((q) => V.P(q[0], q[1], q[2]));
    D.shape(V.g, pts, { color: fill, stroke: o.stroke, sw: o.sw, alpha: o.alpha, glow: o.glow, glowColor: o.glowCol, dash: o.dash });
    return pts;
  },
  /** 상자. (u, v) = 바닥 가운데. 몸은 어둡고 모서리 선이 빛난다. kt · ku · kv = 윗면 · +u면 · +v면 밝기. */
  box(V, u, v, h0, du, dv, dh, col, o = {}) {
    const u0 = u - du / 2;
    const u1 = u + du / 2;
    const v0 = v - dv / 2;
    const v1 = v + dv / 2;
    const h1 = h0 + dh;
    const a = o.alpha ?? 1;
    const edge = o.edge === false ? null : hexA(o.edgeCol ?? col, o.edgeA ?? 0.8);
    const sw = (o.sw ?? 1.1) * V.zs;
    I.face(V, [[u1, v0, h0], [u1, v1, h0], [u1, v1, h1], [u1, v0, h1]], shade(col, o.ku ?? 0.2), { alpha: a, stroke: edge, sw });
    I.face(V, [[u0, v1, h0], [u1, v1, h0], [u1, v1, h1], [u0, v1, h1]], shade(col, o.kv ?? 0.11), { alpha: a, stroke: edge, sw });
    I.face(V, [[u0, v0, h1], [u1, v0, h1], [u1, v1, h1], [u0, v1, h1]], o.topCol ?? shade(col, o.kt ?? 0.34), { alpha: a, stroke: edge, sw, glow: o.glow, glowCol: col });
  },
  /** 평면 위 원(다각형)의 화면 점들. */
  circ(V, u, v, h, r, n = 28, rot = 0) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = rot + (i / n) * Math.PI * 2;
      pts.push(V.P(u + Math.cos(t) * r, v + Math.sin(t) * r, h));
    }
    return pts;
  },
  /** 바닥에 누운 원판 · 고리. */
  disc(V, u, v, h, r, fill, o = {}) {
    const pts = I.circ(V, u, v, h, r, o.n ?? 28, o.rot ?? 0);
    D.shape(V.g, pts, { color: fill, stroke: o.stroke, sw: o.sw, alpha: o.alpha, glow: o.glow, glowColor: o.glowCol, dash: o.dash });
    return pts;
  },
  /** 기둥(n이 작으면 각기둥). */
  cyl(V, u, v, h0, r, dh, col, o = {}) {
    const g = V.g;
    const c = g.ctx;
    const n = o.n ?? 26;
    const bot = I.circ(V, u, v, h0, r, n, o.rot ?? 0);
    const top = I.circ(V, u, v, h0 + dh, r, n, o.rot ?? 0);
    const hl = hull2(bot.concat(top));
    let x0 = Infinity;
    let x1 = -Infinity;
    for (const q of hl) {
      x0 = Math.min(x0, q[0]);
      x1 = Math.max(x1, q[0]);
    }
    const a = o.alpha ?? 1;
    const gr = c.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, shade(col, o.k0 ?? 0.1));
    gr.addColorStop(0.45, shade(col, o.k1 ?? 0.3));
    gr.addColorStop(1, shade(col, o.k2 ?? 0.08));
    const edge = o.edge === false ? null : hexA(o.edgeCol ?? col, o.edgeA ?? 0.8);
    D.shape(g, hl, { color: gr, stroke: edge, sw: (o.sw ?? 1.1) * V.zs, alpha: a });
    D.shape(g, top, { color: o.topCol ?? shade(col, o.kt ?? 0.42), stroke: edge, sw: (o.sw ?? 1.1) * V.zs, alpha: a, glow: o.glow, glowColor: col });
    return top;
  },
  /** 3D 선분. */
  seg(V, a3, b3, o = {}) {
    const A = V.P(a3[0], a3[1], a3[2] ?? 0);
    const B = V.P(b3[0], b3[1], b3[2] ?? 0);
    D.line(V.g, A[0], A[1], B[0], B[1], o);
    return [A, B];
  },
  /** 3D 꺾은선의 앞쪽 k만. 머리의 화면 좌표를 돌려준다. */
  poly(V, pts3, k, o = {}) {
    return D.poly(V.g, pts3.map((q) => V.P(q[0], q[1], q[2] ?? 0)), k, o);
  },
  /** 3D 꺾은선 위 거리 d(전장 단위) 지점. */
  at(pts3, d) {
    let left = Math.max(0, d);
    for (let i = 1; i < pts3.length; i++) {
      const A = pts3[i - 1];
      const B = pts3[i];
      const l = Math.hypot(B[0] - A[0], B[1] - A[1], (B[2] ?? 0) - (A[2] ?? 0));
      if (left <= l || i === pts3.length - 1) {
        const f = l ? clamp(left / l) : 0;
        return [lerp(A[0], B[0], f), lerp(A[1], B[1], f), lerp(A[2] ?? 0, B[2] ?? 0, f)];
      }
      left -= l;
    }
    return pts3[pts3.length - 1];
  },
  len(pts3) {
    let t = 0;
    for (let i = 1; i < pts3.length; i++) t += Math.hypot(pts3[i][0] - pts3[i - 1][0], pts3[i][1] - pts3[i - 1][1], (pts3[i][2] ?? 0) - (pts3[i - 1][2] ?? 0));
    return t;
  },
  text(V, s, u, v, h, o = {}) {
    const [x, y] = V.P(u, v, h);
    D.text(V.g, s, x + (o.dx ?? 0), y + (o.dy ?? 0), o);
    return [x, y];
  },
  /** 둥근 빛(그림자 흐림 없이 싸게). */
  glow(g, x, y, r, col, a = 1) {
    if (a <= 0.005 || r <= 0.5) return;
    const c = g.ctx;
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, hexA(col, 0.5 * a));
    gr.addColorStop(0.4, hexA(col, 0.18 * a));
    gr.addColorStop(1, hexA(col, 0));
    c.fillStyle = gr;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  },
};
