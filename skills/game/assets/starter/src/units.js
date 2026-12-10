/* 병력 · 요청 · 보스 모델. 모든 병력은 U.xxx(V, u, v, o)로 그리고 { top, mid, base }(화면 좌표)를 돌려준다.
   공통 o: k = 배치 진행(0 없음 → 1 완료, 위에서 내려오며 켜진다) · alpha · name(이름표) · dead · lit · ghost(k가 0일 때 빈자리 표시).
   몸은 어둡고 모서리와 윗면만 빛난다. 깜빡임 · 회전은 시간(g.t)으로, 동작 줄이기에서는 멈춘다. */

const US = 1.32; // 병력 크기 배율(타일 대비)
const U = {
  /** 받침 고리. */
  pad(V, u, v, r, col, o = {}) {
    const g = V.g;
    const a = o.alpha ?? 1;
    I.disc(V, u, v, 0.015, r, shade(col, 0.1), { alpha: a * 0.96, stroke: hexA(col, 0.25), sw: V.zs });
    I.disc(V, u, v, 0.02, r * 0.84, null, { alpha: a, stroke: hexA(col, o.lit ? 1 : 0.62), sw: 1.5 * V.zs, glow: o.lit ? 14 : 5, glowCol: col });
    const rot = Engine.reduce ? 0 : g.t * 0.22;
    for (let i = 0; i < 12; i++) {
      const t = rot + (i / 12) * Math.PI * 2;
      I.seg(V, [u + Math.cos(t) * r * 0.9, v + Math.sin(t) * r * 0.9, 0.02], [u + Math.cos(t) * r, v + Math.sin(t) * r, 0.02], { color: hexA(col, i % 3 ? 0.35 : 0.9), w: V.zs, alpha: a });
    }
    if (o.pulse > 0 && o.pulse < 1) I.disc(V, u, v, 0.02, r * (0.85 + o.pulse * 1.3), null, { alpha: a * (1 - o.pulse), stroke: col, sw: 2 * V.zs, glow: 8, glowCol: col });
  },
  /** 아직 없는 자리(잠김). 잉크로 세지 않을 만큼 옅다. */
  ghost(V, u, v, r, col) {
    I.disc(V, u, v, 0.02, r * 0.84, null, { stroke: hexA(col, 0.18), sw: V.zs, dash: [3 * V.zs, 5 * V.zs] });
  },
  /** 공통 배치 연출. 없으면 null, 있으면 { a: 알파, h: 떠 있는 높이 }. */
  _in(V, u, v, r, col, o) {
    const k = o.k ?? 1;
    if (k <= 0.001) {
      if (o.ghost) U.ghost(V, u, v, r, col);
      return null;
    }
    const a = clamp(k * 1.8) * (o.alpha ?? 1);
    if (o.pad !== false) U.pad(V, u, v, r, col, { alpha: a, lit: o.lit, pulse: k < 1 ? k : 0 });
    if (k < 1) I.seg(V, [u, v, 0], [u, v, 2.3], { color: col, w: 2.2 * V.zs, alpha: (1 - k) * 0.85, glow: 12 });
    return { a, h: (1 - E.out(clamp(k))) * 1.5 };
  },
  /** 이름표(받침 앞쪽 아래). */
  name(V, u, v, r, s, o = {}) {
    const [x, y] = V.P(u + r * 0.72, v + r * 0.72, 0);
    const px = (o.px ?? 12.5) * clamp(V.zs, 0.95, 1.22);
    D.text(V.g, s, x + (o.dx ?? 0), y + 15 * V.zs + (o.dy ?? 0), { px, w: 750, color: o.color ?? C_.ink, align: "center", stroke: 3.5, alpha: o.alpha ?? 1 });
    return [x + (o.dx ?? 0), y + 11 * V.zs + (o.dy ?? 0)];
  },
  _ret(V, u, v, H, a) {
    return { top: V.P(u, v, H), mid: V.P(u, v, H / 2), base: V.P(u, v, 0), H, a };
  },

  /** 서버: 랙 타워. load 0..1(불빛이 초록 → 노랑 → 빨강) · tall 높이 · w 너비 · memo(메모리 속 로그인 정보 조각 0..1) */
  server(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const g = V.g;
    const col = o.dead ? "#9aa3bd" : (o.col ?? C_.server);
    const s = U._in(V, u, v, o.r ?? 0.56, col, o);
    if (!s) return null;
    const w = o.w ?? 0.6;
    const hh = o.tall ?? 1.2;
    const h0 = s.h;
    const a = s.a;
    const load = o.load ?? 0;
    I.box(V, u, v, h0, w, w, hh, col, { alpha: a, kt: o.dead ? 0.16 : 0.26 });
    const n = Math.max(3, Math.round(hh / 0.3));
    const lc = load > 0.85 ? C_.bad : load > 0.5 ? C_.warn : C_.ok;
    for (let i = 0; i < n; i++) {
      const h = h0 + (hh * (i + 0.5)) / n;
      I.seg(V, [u + w / 2, v - w / 2 + 0.07, h], [u + w / 2, v + w / 2 - 0.07, h], { color: hexA(col, 0.4), w: V.zs, alpha: a });
      I.seg(V, [u - w / 2 + 0.07, v + w / 2, h], [u + w / 2 - 0.07, v + w / 2, h], { color: hexA(col, 0.3), w: V.zs, alpha: a });
      if (!o.dead) {
        const on = Engine.reduce ? 1 : 0.55 + 0.45 * Math.sin(g.t * (3 + i) + i * 1.7 + u * 3 + v);
        const [lx, ly] = V.P(u + w / 2, v + w / 2 - 0.13, h);
        D.dot(g, lx, ly, 1.7 * V.zs, { color: lc, alpha: a * on, glow: 5 });
        const [mx, my] = V.P(u - w / 2 + 0.13, v + w / 2, h);
        D.dot(g, mx, my, 1.3 * V.zs, { color: col, alpha: a * (1 - on * 0.5) });
      }
    }
    const q = w * 0.27;
    const H = h0 + hh;
    if (!o.dead) I.face(V, [[u - q, v - q, H], [u + q, v - q, H], [u + q, v + q, H], [u - q, v + q, H]], hexA(load > 0.85 ? C_.bad : col, 0.9), { alpha: a, glow: 10, glowCol: load > 0.85 ? C_.bad : col });
    else {
      const [x, y] = V.P(u, v, H + 0.42);
      const r = 9 * V.zs;
      D.line(g, x - r, y - r, x + r, y + r, { color: C_.bad, w: 3 * V.zs, alpha: a, glow: 10 });
      D.line(g, x + r, y - r, x - r, y + r, { color: C_.bad, w: 3 * V.zs, alpha: a, glow: 10 });
    }
    if (o.name) U.name(V, u, v, 0.56, o.name, { alpha: a, color: o.dead ? C_.ink3 : C_.ink });
    return U._ret(V, u, v, H, a);
  },

  /** 데이터베이스: 원판 세 장. crown(왕관 0..1) · shield(방패 고리 0..1) · stack · r · hot(과부하 0..1) */
  db(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const g = V.g;
    const col = o.dead ? "#9aa3bd" : (o.col ?? C_.db);
    const r0 = o.r ?? 0.44;
    const n = o.stack ?? 3;
    const s = U._in(V, u, v, r0 + 0.2, col, o);
    if (!s) return null;
    const a = s.a;
    const dh = o.dh ?? 0.3;
    const gap = 0.07;
    const hot = o.hot ?? 0;
    for (let i = 0; i < n; i++) {
      const hb = s.h + 0.06 + i * (dh + gap);
      I.cyl(V, u, v, hb, r0, dh, col, { alpha: a, kt: i === n - 1 ? 0.3 : 0.24 });
      if (!o.dead) {
        const on = Engine.reduce ? 1 : 0.6 + 0.4 * Math.sin(g.t * (2.4 + i) + i * 2.1);
        const [lx, ly] = V.P(u + r0 * 0.5, v + r0 * 0.86, hb + dh * 0.5);
        D.dot(g, lx, ly, 1.8 * V.zs, { color: hot > 0.6 ? C_.bad : C_.ok, alpha: a * on, glow: 5 });
        const [mx, my] = V.P(u + r0 * 0.86, v + r0 * 0.5, hb + dh * 0.5);
        D.dot(g, mx, my, 1.4 * V.zs, { color: col, alpha: a * 0.8 });
      }
    }
    const H = s.h + 0.06 + n * (dh + gap) - gap;
    if (!o.dead) I.disc(V, u, v, H + 0.004, r0 * 0.56, hexA(hot > 0.6 ? C_.bad : col, 0.92), { alpha: a, glow: 12, glowCol: col });
    else {
      const A = V.P(u + r0 * 0.2, v + r0, H);
      const B = V.P(u + r0 * 0.5, v + r0 * 0.85, H * 0.62);
      const Cc = V.P(u + r0 * 0.1, v + r0, H * 0.4);
      const Dd = V.P(u + r0 * 0.45, v + r0 * 0.9, 0.08);
      D.shape(g, [A, B, Cc, Dd], { stroke: C_.bad, sw: 1.6 * V.zs, open: true, alpha: a, glow: 6 });
    }
    if (hot > 0.01 && !o.dead) I.disc(V, u, v, 0.03, r0 + 0.34 + wob(g, 6) * 0.03, null, { stroke: C_.bad, sw: 2 * V.zs, alpha: a * hot, glow: 12, glowCol: C_.bad });
    if (o.shield > 0.01) {
      const rot = Engine.reduce ? 0 : g.t * 0.5;
      I.disc(V, u, v, H * 0.5, r0 + 0.36, null, { stroke: hexA(col, 0.9), sw: 1.6 * V.zs, alpha: a * o.shield, dash: [7 * V.zs, 6 * V.zs], rot, glow: 8, glowCol: col });
      I.disc(V, u, v, H * 0.5, r0 + 0.5, null, { stroke: hexA(col, 0.45), sw: V.zs, alpha: a * o.shield, rot: -rot });
    }
    if (o.crown > 0.01) U.crown(V, u, v, H + 0.5 + wob(g, 2) * 0.04, o.dead ? "#8a93ab" : col, o.crown * a, o.crownTilt ?? 0);
    if (o.name) U.name(V, u, v, r0 + 0.2, o.name, { alpha: a, color: o.dead ? C_.ink3 : C_.ink });
    return U._ret(V, u, v, H, a);
  },
  crown(V, u, v, h, col, k = 1, tilt = 0) {
    if (k <= 0.01) return null;
    const g = V.g;
    const c = g.ctx;
    const [x, y] = V.P(u, v, h);
    const s = 10 * V.zs * (0.5 + 0.5 * E.stamp(clamp(k)));
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    D.shape(g, [[-s, s * 0.55], [-s * 1.1, -s * 0.5], [-s * 0.45, 0], [0, -s * 0.85], [s * 0.45, 0], [s * 1.1, -s * 0.5], [s, s * 0.55]], { color: hexA(col, 0.95), stroke: "#fff7d6", sw: 1, alpha: clamp(k), glow: 12, glowColor: col });
    c.restore();
    return [x, y];
  },

  /** 로드 밸런서: 육각 기둥 + 떠서 도는 고리. */
  lb(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const g = V.g;
    const col = o.col ?? C_.lb;
    const s = U._in(V, u, v, 0.56, col, o);
    if (!s) return null;
    const a = s.a;
    I.cyl(V, u, v, s.h, 0.34, 0.5, col, { n: 6, alpha: a, rot: Math.PI / 6 });
    I.seg(V, [u, v, s.h + 0.5], [u, v, s.h + 1.12], { color: hexA(col, 0.9), w: 2 * V.zs, alpha: a });
    const rot = Engine.reduce ? 0.4 : g.t * 0.9;
    I.disc(V, u, v, s.h + 1.12, 0.46, hexA(col, 0.07), { stroke: col, sw: 2 * V.zs, alpha: a, glow: 10, glowCol: col });
    for (let i = 0; i < 3; i++) {
      const t = rot + i * 2.094;
      const [x, y] = V.P(u + Math.cos(t) * 0.46, v + Math.sin(t) * 0.46, s.h + 1.12);
      D.dot(g, x, y, 3 * V.zs, { color: "#ffffff", alpha: a, glow: 8 });
    }
    const [cx, cy] = V.P(u, v, s.h + 1.12);
    D.dot(g, cx, cy, 3.4 * V.zs, { color: col, alpha: a, glow: 10 });
    if (o.name) U.name(V, u, v, 0.56, o.name, { alpha: a });
    return U._ret(V, u, v, s.h + 1.12, a);
  },

  /** CDN: 받침 위 지구본. */
  cdn(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const g = V.g;
    const c = g.ctx;
    const col = o.col ?? C_.cdn;
    const s = U._in(V, u, v, 0.56, col, o);
    if (!s) return null;
    const a = s.a;
    I.cyl(V, u, v, s.h, 0.2, 0.36, col, { n: 8, alpha: a });
    const [cx, cy] = V.P(u, v, s.h + 0.98);
    const R = (g.m ? 16 : 19) * V.z;
    D.dot(g, cx, cy, R, { color: shade(col, 0.14), ring: col, ringW: 1.5 * V.zs, alpha: a, glow: 8 });
    const rot = Engine.reduce ? 0.6 : g.t * 0.5;
    c.save();
    c.globalAlpha *= a;
    c.strokeStyle = hexA(col, 0.75);
    c.lineWidth = V.zs;
    for (let i = 0; i < 3; i++) {
      const rx = Math.abs(Math.cos(rot + i * 1.047)) * R;
      c.beginPath();
      c.ellipse(cx, cy, Math.max(0.5, rx), R, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(cx, cy, R, R * 0.32, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
    I.disc(V, u, v, s.h + 0.98, 0.62, null, { stroke: hexA(col, 0.7), sw: V.zs, alpha: a, dash: [4 * V.zs, 5 * V.zs], rot });
    if (o.name) U.name(V, u, v, 0.56, o.name, { alpha: a });
    return U._ret(V, u, v, s.h + 0.98, a);
  },

  /** 캐시 · 저장소: 떠 있는 메모리 판. fill 0..1(켜진 칸) · n(칸 수) · w · off(꺼짐) */
  cache(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const g = V.g;
    const col = o.off ? "#5c6682" : (o.col ?? C_.cache);
    const s = U._in(V, u, v, o.r ?? 0.56, col, o);
    if (!s) return null;
    const a = s.a;
    const w = o.w ?? 0.78;
    const h0 = s.h + 0.34 + wob(g, 2, u) * 0.03;
    if (!o.off) I.seg(V, [u, v, 0.03], [u, v, h0], { color: hexA(col, 0.55), w: 3 * V.zs, alpha: a, glow: 10 });
    I.box(V, u, v, h0, w, w, 0.16, col, { alpha: a, kt: 0.2 });
    const n = o.n ?? 3;
    const cell = w / n;
    const fill = o.off ? 0 : (o.fill ?? 1);
    const H = h0 + 0.165;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const lit = (((i * n + j) * 7) % (n * n)) / (n * n) < fill;
        const cu = u - w / 2 + cell * (i + 0.5);
        const cv = v - w / 2 + cell * (j + 0.5);
        const q = cell * 0.36;
        I.face(V, [[cu - q, cv - q, H], [cu + q, cv - q, H], [cu + q, cv + q, H], [cu - q, cv + q, H]], lit ? hexA(col, 0.92) : shade(col, 0.2), { alpha: a, glow: lit ? 6 : 0, glowCol: col });
      }
    if (o.name) U.name(V, u, v, o.r ?? 0.56, o.name, { alpha: a, color: o.off ? C_.ink3 : C_.ink });
    return U._ret(V, u, v, H, a);
  },

  /** 메시지 큐: 긴 관. fill = 들어 있는 메시지 수 · cap = 칸 수 · len = 길이(u 방향, +u 쪽이 꺼내는 쪽) */
  queue(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const col = o.col ?? C_.queue;
    const k = o.k ?? 1;
    if (k <= 0.001) {
      if (o.ghost) U.ghost(V, u, v, 0.56, col);
      return null;
    }
    const a = clamp(k * 1.8) * (o.alpha ?? 1);
    const len = o.len ?? 1.6;
    const dv = 0.5;
    const h0 = (1 - E.out(clamp(k))) * 1.5 + 0.1;
    const u0 = u - len / 2;
    const u1 = u + len / 2;
    I.face(V, [[u0 - 0.14, v - dv / 2 - 0.14, 0.015], [u1 + 0.14, v - dv / 2 - 0.14, 0.015], [u1 + 0.14, v + dv / 2 + 0.14, 0.015], [u0 - 0.14, v + dv / 2 + 0.14, 0.015]], shade(col, 0.1), { alpha: a, stroke: hexA(col, 0.6), sw: 1.4 * V.zs, glow: 5, glowCol: col });
    if (k < 1) I.seg(V, [u, v, 0], [u, v, 2.3], { color: col, w: 2.2 * V.zs, alpha: (1 - k) * 0.85, glow: 12 });
    const cap = o.cap ?? 8;
    const fill = o.fill ?? 0;
    const step = (len - 0.16) / cap;
    // 뒤 벽 → 메시지 → 앞 유리 순서
    I.face(V, [[u0, v - dv / 2, h0], [u1, v - dv / 2, h0], [u1, v - dv / 2, h0 + 0.36], [u0, v - dv / 2, h0 + 0.36]], shade(col, 0.07), { alpha: a, stroke: hexA(col, 0.35), sw: V.zs });
    for (let i = cap - 1; i >= 0; i--) {
      const f = clamp(fill - i);
      if (f <= 0) continue;
      const mu = u1 - 0.08 - step * (i + 0.5);
      I.box(V, mu, v, h0 + 0.04, step * 0.62, 0.3, 0.22, o.msgCol ?? C_.write, { alpha: a * f, kt: 0.85, ku: 0.55, kv: 0.34, edgeA: 0.5 });
    }
    const edge = hexA(col, 0.85);
    I.face(V, [[u0, v + dv / 2, h0], [u1, v + dv / 2, h0], [u1, v + dv / 2, h0 + 0.36], [u0, v + dv / 2, h0 + 0.36]], hexA(col, 0.05), { alpha: a, stroke: edge, sw: 1.2 * V.zs });
    I.face(V, [[u1, v - dv / 2, h0], [u1, v + dv / 2, h0], [u1, v + dv / 2, h0 + 0.36], [u1, v - dv / 2, h0 + 0.36]], hexA(col, 0.08), { alpha: a, stroke: edge, sw: 1.2 * V.zs });
    I.face(V, [[u0, v - dv / 2, h0 + 0.36], [u1, v - dv / 2, h0 + 0.36], [u1, v + dv / 2, h0 + 0.36], [u0, v + dv / 2, h0 + 0.36]], hexA(col, 0.07), { alpha: a, stroke: edge, sw: 1.2 * V.zs, glow: 6, glowCol: col });
    if (o.name) {
      const [x, y] = V.P(u + 0.3, v + dv / 2 + 0.3, 0);
      D.text(V.g, o.name, x, y + 15 * V.zs, { px: 12.5 * clamp(V.zs, 0.95, 1.22), w: 750, align: "center", stroke: 3.5, alpha: a });
    }
    return { top: V.P(u, v, h0 + 0.36), mid: V.P(u, v, h0 + 0.2), base: V.P(u, v, 0), tail: V.P(u0, v, h0 + 0.2), head: V.P(u1, v, h0 + 0.2), H: h0 + 0.36, a };
  },

  /** 워커: 작은 일꾼. busy(일하는 중) */
  worker(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const g = V.g;
    const col = o.col ?? C_.worker;
    const s = U._in(V, u, v, 0.36, col, o);
    if (!s) return null;
    const a = s.a;
    const h0 = s.h + 0.24 + wob(g, 2.6, u * 2 + v) * 0.04;
    I.seg(V, [u, v, 0.03], [u, v, h0], { color: hexA(col, 0.45), w: 2 * V.zs, alpha: a });
    I.box(V, u, v, h0, 0.36, 0.36, 0.36, col, { alpha: a, kt: 0.36 });
    const [ex, ey] = V.P(u + 0.18, v + 0.04, h0 + 0.2);
    D.dot(g, ex, ey, 2.4 * V.zs, { color: o.busy ? C_.write : "#ffffff", alpha: a, glow: 7 });
    I.seg(V, [u, v, h0 + 0.36], [u, v, h0 + 0.58], { color: col, w: 1.4 * V.zs, alpha: a });
    const [tx, ty] = V.P(u, v, h0 + 0.6);
    D.dot(g, tx, ty, 2 * V.zs, { color: col, alpha: a, glow: 6 });
    if (o.name) U.name(V, u, v, 0.36, o.name, { alpha: a, px: 11.5 });
    return U._ret(V, u, v, h0 + 0.36, a);
  },

  /** 레이트 리미터: 기둥 둘과 빛 차단기. shut 0..1(막는 순간 붉게) · half(기둥 사이 반폭) */
  limiter(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const g = V.g;
    const col = o.col ?? C_.limiter;
    const k = o.k ?? 1;
    const half = o.half ?? 0.78;
    if (k <= 0.001) {
      if (o.ghost) U.ghost(V, u, v, 0.56, col);
      return null;
    }
    const a = clamp(k * 1.8) * (o.alpha ?? 1);
    const h0 = (1 - E.out(clamp(k))) * 1.5;
    I.face(V, [[u - 0.2, v - half - 0.2, 0.015], [u + 0.2, v - half - 0.2, 0.015], [u + 0.2, v + half + 0.2, 0.015], [u - 0.2, v + half + 0.2, 0.015]], shade(col, 0.1), { alpha: a, stroke: hexA(col, 0.6), sw: 1.4 * V.zs, glow: 5, glowCol: col });
    if (k < 1) I.seg(V, [u, v, 0], [u, v, 2.3], { color: col, w: 2.2 * V.zs, alpha: (1 - k) * 0.85, glow: 12 });
    const shut = o.shut ?? 0;
    const bc = shut > 0.5 ? C_.bad : col;
    I.box(V, u, v - half, h0, 0.18, 0.18, 1, col, { alpha: a, kt: 0.5 });
    for (const h of [0.3, 0.55, 0.8]) I.seg(V, [u, v - half, h0 + h], [u, v + half, h0 + h], { color: bc, w: (1.6 + shut) * V.zs, alpha: a * (0.75 + 0.25 * wob(g, 5, h * 9)), glow: 8 + shut * 8 });
    I.box(V, u, v + half, h0, 0.18, 0.18, 1, col, { alpha: a, kt: 0.5 });
    if (o.name) {
      const [x, y] = V.P(u + 0.2, v + half + 0.2, 0);
      D.text(g, o.name, x, y + 15 * V.zs, { px: 12.5 * clamp(V.zs, 0.95, 1.22), w: 750, align: "center", stroke: 3.5, alpha: a });
    }
    return U._ret(V, u, v, h0 + 1, a);
  },

  /** 서킷 브레이커: 스위치 상자. open 0..1(열림 = 끊음) */
  breaker(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const g = V.g;
    const col = o.col ?? C_.breaker;
    const s = U._in(V, u, v, 0.4, col, o);
    if (!s) return null;
    const a = s.a;
    I.box(V, u, v, s.h, 0.44, 0.44, 0.34, col, { alpha: a, kt: 0.3 });
    const H = s.h + 0.345;
    const open = o.open ?? 0;
    const A = V.P(u - 0.14, v, H);
    const B = V.P(u + 0.14, v, H);
    D.dot(g, A[0], A[1], 2.6 * V.zs, { color: col, alpha: a, glow: 6 });
    D.dot(g, B[0], B[1], 2.6 * V.zs, { color: col, alpha: a, glow: 6 });
    const tip = V.P(u - 0.14 + 0.28 * Math.cos(open * 0.9), v, H + 0.28 * Math.sin(open * 0.9));
    D.line(g, A[0], A[1], tip[0], tip[1], { color: open > 0.5 ? C_.bad : C_.ok, w: 2.6 * V.zs, alpha: a, glow: 8 });
    if (o.name) U.name(V, u, v, 0.4, o.name, { alpha: a, px: 11.5 });
    return U._ret(V, u, v, H, a);
  },

  /** 결제사(바깥 서버): 전장 밖 섬 위의 탑. slow 0..1 */
  ext(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const g = V.g;
    const col = o.col ?? C_.ext;
    const s = U._in(V, u, v, 0.7, col, o);
    if (!s) return null;
    const a = s.a;
    const slow = o.slow ?? 0;
    I.box(V, u, v, s.h, 0.9, 0.9, 0.12, col, { alpha: a, kt: 0.18 });
    I.box(V, u, v, s.h + 0.12, 0.48, 0.48, 1.55, col, { alpha: a, kt: 0.3 });
    for (let i = 0; i < 5; i++) {
      const h = s.h + 0.34 + i * 0.27;
      const on = Engine.reduce ? 1 : 0.5 + 0.5 * Math.sin(g.t * (slow > 0.5 ? 0.6 : 3) + i * 1.3);
      const [x, y] = V.P(u + 0.24, v + 0.1, h);
      D.dot(g, x, y, 1.6 * V.zs, { color: slow > 0.5 ? C_.bad : col, alpha: a * on, glow: 5 });
      I.seg(V, [u - 0.16, v + 0.24, h], [u + 0.16, v + 0.24, h], { color: hexA(col, 0.35), w: V.zs, alpha: a });
    }
    I.seg(V, [u, v, s.h + 1.67], [u, v, s.h + 2.05], { color: col, w: 1.6 * V.zs, alpha: a });
    const [tx, ty] = V.P(u, v, s.h + 2.08);
    D.dot(g, tx, ty, 2.6 * V.zs, { color: slow > 0.5 ? C_.bad : col, alpha: a, glow: 8 });
    if (o.name) U.name(V, u, v, 0.7, o.name, { alpha: a });
    return U._ret(V, u, v, s.h + 1.67, a);
  },

  /** 백업: 금고. */
  backup(V, u, v, o = {}) {
    V = scaleView(V, u, v, o.s ?? US);
    const g = V.g;
    const col = o.col ?? C_.backup;
    const s = U._in(V, u, v, 0.72, col, o);
    if (!s) return null;
    const a = s.a;
    I.box(V, u, v, s.h, 0.92, 0.92, 0.78, col, { alpha: a, kt: 0.26 });
    const pts = [];
    const rot = Engine.reduce ? 0 : g.t * 0.3;
    for (let i = 0; i < 20; i++) {
      const t = (i / 20) * Math.PI * 2;
      pts.push(V.P(u + 0.46, v + Math.cos(t) * 0.27, s.h + 0.39 + Math.sin(t) * 0.27));
    }
    D.shape(g, pts, { color: shade(col, 0.3), stroke: col, sw: 1.5 * V.zs, alpha: a, glow: 6 });
    for (let i = 0; i < 3; i++) {
      const t = rot + (i / 3) * Math.PI * 2;
      I.seg(V, [u + 0.46, v, s.h + 0.39], [u + 0.46, v + Math.cos(t) * 0.2, s.h + 0.39 + Math.sin(t) * 0.2], { color: col, w: 1.4 * V.zs, alpha: a });
    }
    if (o.name) U.name(V, u, v, 0.72, o.name, { alpha: a });
    return U._ret(V, u, v, s.h + 0.78, a);
  },

  /** 요청이 들어오는 문(손님 쪽). */
  portal(V, u, v, o = {}) {
    const g = V.g;
    const col = o.col ?? C_.gate;
    const a = o.alpha ?? 1;
    const r = o.r ?? 0.82;
    I.face(V, [[u - 0.3, v - r - 0.1, 0.015], [u + 0.3, v - r - 0.1, 0.015], [u + 0.3, v + r + 0.1, 0.015], [u - 0.3, v + r + 0.1, 0.015]], shade(col, 0.1), { alpha: a, stroke: hexA(col, 0.5), sw: V.zs });
    const ring = (rr, n = 26, rot = 0) => {
      const pts = [];
      for (let i = 0; i < n; i++) {
        const t = rot + (i / n) * Math.PI * 2;
        pts.push(V.P(u, v + Math.cos(t) * rr, 0.92 + Math.sin(t) * rr));
      }
      return pts;
    };
    const [cx, cy] = V.P(u, v, 0.92);
    I.glow(g, cx, cy, 44 * V.z, col, 0.5 * a);
    D.shape(g, ring(r), { color: hexA(col, 0.07), stroke: col, sw: 2.2 * V.zs, alpha: a, glow: 12 });
    const rot = Engine.reduce ? 0 : g.t * 0.6;
    D.shape(g, ring(r * 0.72, 26, rot), { stroke: hexA(col, 0.7), sw: V.zs, alpha: a, dash: [5 * V.zs, 6 * V.zs] });
    D.shape(g, ring(r * 0.4, 18, -rot * 1.4), { stroke: hexA(col, 0.5), sw: V.zs, alpha: a, dash: [2 * V.zs, 5 * V.zs] });
    if (o.name) {
      const [x, y] = V.P(u + 0.3, v + r, 0);
      D.text(g, o.name, x, y + 16 * V.zs, { px: 12.5 * clamp(V.zs, 0.95, 1.22), w: 750, align: "center", stroke: 3.5, alpha: a });
    }
    return { top: V.P(u, v, 0.92 + r), mid: [cx, cy], base: V.P(u, v, 0) };
  },

  /** 요청 하나. shape: "dot" 읽기 · "dia" 쓰기 · "sq" 파일 · "spike" 봇. */
  orb(V, p3, o = {}) {
    const g = V.g;
    const [x, y] = V.P(p3[0], p3[1], p3[2] ?? 0.42);
    const a = o.alpha ?? 1;
    if (a <= 0.01) return [x, y];
    const shape = o.shape ?? "dot";
    const col = o.col ?? (shape === "dia" ? C_.write : shape === "sq" ? C_.file : shape === "spike" ? C_.bot : C_.read);
    const r = (o.r ?? 4.6) * V.zs;
    if (o.glow !== false) I.glow(g, x, y, r * 3.4, col, 0.55 * a);
    if (shape === "dot") D.dot(g, x, y, r, { color: col, alpha: a });
    else if (shape === "dia") D.shape(g, [[x, y - r * 1.35], [x + r * 1.1, y], [x, y + r * 1.35], [x - r * 1.1, y]], { color: col, alpha: a });
    else if (shape === "sq") D.rect(g, x - r * 0.95, y - r * 0.95, r * 1.9, r * 1.9, { color: col, alpha: a, r: 1 });
    else {
      const pts = [];
      const rot = Engine.reduce ? 0 : g.t * 3;
      for (let i = 0; i < 10; i++) {
        const t = rot + (i / 10) * Math.PI * 2;
        const rr = i % 2 ? r * 0.6 : r * 1.55;
        pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]);
      }
      D.shape(g, pts, { color: col, alpha: a });
    }
    D.dot(g, x, y, r * 0.42, { color: "#ffffff", alpha: a * 0.9 });
    return [x, y];
  },

  /** 보스 표식(화면 좌표). glyph: down · slow · rush · ext · king 또는 짧은 글자. dead 0..1(부서짐) · k(등장) */
  boss(g, x, y, R, o = {}) {
    const k = o.k ?? 1;
    if (k <= 0.01) return;
    const col = o.col ?? C_.boss;
    const t = Engine.reduce ? 0.3 : g.t;
    const dead = clamp(o.dead ?? 0);
    const a = clamp(k) * (o.alpha ?? 1);
    const sc = (0.6 + 0.4 * E.stamp(clamp(k))) * (1 + (Engine.reduce ? 0 : Math.sin(t * 3) * 0.035));
    const r = R * sc;
    if (dead > 0) {
      for (let i = 0; i < 12; i++) {
        const an = (i / 12) * Math.PI * 2 + 0.3;
        const d = r * (0.5 + dead * (1.6 + (i % 3) * 0.5));
        const px = x + Math.cos(an) * d;
        const py = y + Math.sin(an) * d + dead * dead * 26;
        const q = r * 0.3 * (1 - dead * 0.5);
        D.shape(g, [[px, py - q], [px + q * 0.8, py + q * 0.6], [px - q * 0.7, py + q * 0.4]], { color: hexA(col, 0.85), alpha: a * (1 - dead) });
      }
      if (dead >= 0.7) return;
    }
    const ca = a * (1 - dead / 0.7);
    I.glow(g, x, y, r * 2.6, col, 0.7 * ca);
    const sp = [];
    for (let i = 0; i < 20; i++) {
      const an = t * 0.5 + (i / 20) * Math.PI * 2;
      const rr = i % 2 ? r * 0.92 : r * 1.3;
      sp.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr]);
    }
    D.shape(g, sp, { color: shade(col, 0.22), stroke: col, sw: 1.6, alpha: ca, glow: 14 });
    const hx = [];
    for (let i = 0; i < 6; i++) {
      const an = -t * 0.3 + (i / 6) * Math.PI * 2;
      hx.push([x + Math.cos(an) * r * 0.78, y + Math.sin(an) * r * 0.78]);
    }
    D.shape(g, hx, { color: "rgba(10,4,10,0.96)", stroke: hexA(col, 0.9), sw: 1.4, alpha: ca });
    const s = r * 0.36;
    const w = Math.max(1.8, r * 0.085);
    const gl = o.glyph ?? "down";
    const st = { color: "#ffffff", w, alpha: ca, glow: 8 };
    if (gl === "down") {
      D.line(g, x - s, y - s, x + s, y + s, st);
      D.line(g, x + s, y - s, x - s, y + s, st);
    } else if (gl === "slow") {
      D.shape(g, [[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], { stroke: "#ffffff", sw: w, alpha: ca, glow: 8 });
    } else if (gl === "rush") {
      for (const dy of [-s * 0.8, 0, s * 0.8]) D.shape(g, [[x - s, y + dy - s * 0.45], [x, y + dy + s * 0.25], [x + s, y + dy - s * 0.45]], { stroke: "#ffffff", sw: w, alpha: ca, open: true, glow: 8 });
    } else if (gl === "ext") {
      D.line(g, x - s * 1.1, y, x - s * 0.3, y, st);
      D.line(g, x + s * 0.3, y, x + s * 1.1, y, st);
      D.line(g, x - s * 0.1, y - s * 0.7, x + s * 0.1, y + s * 0.7, { ...st, color: col });
    } else if (gl === "king") {
      D.shape(g, [[x - s, y + s * 0.6], [x - s * 1.1, y - s * 0.5], [x - s * 0.45, y], [x, y - s * 0.9], [x + s * 0.45, y], [x + s * 1.1, y - s * 0.5], [x + s, y + s * 0.6]], { stroke: "#ffffff", sw: w, alpha: ca, glow: 8 });
      D.line(g, x - s * 0.15, y - s * 0.9, x + s * 0.2, y + s * 0.6, { ...st, color: col });
    } else D.text(g, gl, x, y + r * 0.02, { px: r * 0.62, w: 800, fam: "disp", color: "#ffffff", align: "center", base: "middle", alpha: ca, glow: 8 });
  },
};
