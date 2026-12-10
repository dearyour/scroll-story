/* s14 응답 번호 — 서버 위에 빈 세 칸이 떠 있어요. 주문 한 줄이 /orders 문으로 들어가면 서버에서 불씨 셋이 튀어 올라 칸마다 박혀 200(초록)이 되고
   체크가 그어져요. 다음 박자에 첫 칸이 돌다 「4」에 멈추면 빨간 줄이 길을 따라 노트북까지 달려가 「보낸 쪽」을 가리키고,
   새 요청이 점선뿐인 「없는 주소」 문에 부딪혀 튕겨 나오면 남은 두 칸이 0 · 4로 박혀요(404).
   마지막 박자에 첫 칸이 「5」에 멈추면 빨간 줄이 아래 서버를 가리키고, 요청이 쏟아져 서버 안 세 자리를 다 채운 뒤
   문 앞 줄이 노트북까지 밀려 덜덜 막혀요. 남은 칸이 0 · 3으로 박히고(503) 줄 선 요청이 빨갛게 되돌려져요. */
const OK = "#8be07a"; // 200 성공
const BAD = C_.bad;
const tint = (hex, a) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

function lay(g) {
  const { G, m } = g;
  if (m) {
    const Y0 = G.y + 410;
    const srv = { x: G.x + G.w - 150, y: Y0 - 84, w: 150, h: 168 };
    const cw = 62;
    const chh = 84;
    const gap = 8;
    const dx = G.x + G.w / 2;
    const dy = G.y + 172;
    return { m, Y0, srv, host: { x: G.x + 42, w: 80, h: 54 }, cw, chh, gap, dx, dy, px: 50, fam: [dx, dy + chh / 2 + 34], famAlign: "center", door1: Y0 - 34, door2: Y0 + 42, slotX: srv.x + srv.w - 34, slotW: 44, slotH: 26, slotGap: 34 };
  }
  const Y0 = G.y + G.h * 0.66;
  const srv = { x: G.x + G.w - 240, y: Y0 - 108, w: 230, h: 216 };
  const cw = 82;
  const chh = 110;
  const gap = 12;
  const dx = srv.x - 18;
  const dy = srv.y - 40 - chh / 2;
  return { m, Y0, srv, host: { x: G.x + 82, w: 140, h: 90 }, cw, chh, gap, dx, dy, px: 70, fam: [dx + (3 * cw + 2 * gap) / 2 + 18, dy + 8], famAlign: "left", door1: Y0 - 44, door2: Y0 + 54, slotX: srv.x + srv.w - 52, slotW: 66, slotH: 36, slotGap: 48 };
}

/** 길 위 점: 점 배열에서 처음부터 거리 d만큼 간 자리. */
function along(pts, d) {
  let left = d;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (left <= l) {
      const f = left / (l || 1);
      return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)];
    }
    left -= l;
  }
  return pts[pts.length - 1];
}
const plen = (pts) => pts.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);

/** 요청 한 장(파란 작은 종이). */
function req(g, x, y, o = {}) {
  const w = g.m ? 24 : 32;
  const h = g.m ? 17 : 22;
  const col = o.color ?? C_.ram;
  const a = o.alpha ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: tint(col, 0.18), stroke: col, sw: 1.5, r: 4, alpha: a, glow: o.glow ?? 8 });
  D.line(g, x - w / 2 + 5, y - 2, x + w / 2 - 5, y - 2, { color: col, w: 1.4, alpha: a * 0.8 });
  D.line(g, x - w / 2 + 5, y + 3, x + w / 4, y + 3, { color: col, w: 1.4, alpha: a * 0.8 });
}

/** 번호 칸 하나. digit 없으면 빈칸(점선), spin 0→1이면 돌아가는 줄무늬. */
function reel(g, L, x, y, digit, col, spin, stamp) {
  const { cw, chh } = L;
  const on = digit != null;
  D.rect(g, x - cw / 2, y - chh / 2, cw, chh, {
    color: on ? tint(col, 0.1) : "rgba(243,239,228,0.03)",
    stroke: on || spin > 0 ? col : C_.line2,
    sw: on ? 2 : 1.4,
    r: 12,
    dash: on || spin > 0 ? undefined : [5, 6],
    glow: on ? 14 : 0,
  });
  if (spin > 0 && spin < 1 && !Engine.reduce) {
    const c = g.ctx;
    c.save();
    c.beginPath();
    c.rect(x - cw / 2 + 3, y - chh / 2 + 3, cw - 6, chh - 6);
    c.clip();
    for (let j = 0; j < 7; j++) {
      const yy = y - chh / 2 + (((j / 7 + spin * 4) % 1) + 1) % 1 * chh;
      D.line(g, x - cw * 0.26, yy, x + cw * 0.26, yy, { color: col, w: g.m ? 4 : 6, alpha: 0.55 });
    }
    c.restore();
  }
  if (on) {
    const st = stamp < 1 ? E.stamp(stamp) : 1;
    D.text(g, digit, x, y + L.px * 0.36, { px: L.px * (0.6 + 0.4 * st), w: 800, fam: "mono", color: col, align: "center", glow: 16, alpha: Math.min(1, stamp * 3) });
  }
}

scene({
  id: "s14",
  len: 340,
  ...T("s14", [0, 0.33, 0.66], [0.32, 0.32, 0.32]),
  draw(g, p) {
    const L = lay(g);
    const { m, Y0, srv, host, cw, gap, dx, dy } = L;
    const rd = Engine.reduce;
    const hx = host.x;
    const hR = hx + host.w / 2;
    const rx = (i) => dx + (i - 1) * (cw + gap);
    const dBot = dy + L.chh / 2;

    // ── 시간표 ──
    const o1 = seg(p, 0.02, 0.07); // 주문이 문으로 들어감
    const fly = [0, 1, 2].map((i) => seg(p, 0.07 + i * 0.03, 0.13 + i * 0.03));
    const o3 = seg(p, 0.22, 0.29); // 체크 · 성공
    const c1 = seg(p, 0.35, 0.39); // 첫 칸 → 4
    const c2 = seg(p, 0.39, 0.45); // 보낸 쪽을 가리키는 줄
    const c3 = seg(p, 0.46, 0.57); // 없는 주소에 부딪혀 튕김
    const c4 = seg(p, 0.57, 0.63); // 0 · 4
    const v1 = seg(p, 0.68, 0.72); // 첫 칸 → 5
    const v2 = seg(p, 0.72, 0.77); // 서버를 가리키는 줄
    const v3 = seg(p, 0.78, 0.9); // 요청이 쏟아져 줄이 넘침
    const v4 = seg(p, 0.9, 0.96); // 0 · 3, 되돌려짐
    const ph = p < 0.33 ? 1 : p < 0.66 ? 2 : 3;

    // ── 길: 노트북 → 갈림 → /orders 문 · 없는 주소 문 ──
    const fork = [srv.x - (m ? 34 : 74), Y0];
    const P1 = [[hR + 6, Y0], fork, [srv.x - 10, L.door1]];
    const P2 = [[hR + 6, Y0], fork, [srv.x - 10, L.door2]];
    D.poly(g, P1, 1, { color: C_.line2, w: 1.6 });
    D.poly(g, [fork, P2[2]], 1, { color: C_.line2, w: 1.6, dash: [3, 6] });

    // ── 노트북 ──
    const blame = ph === 2 ? E.out(seg(c2, 0.7, 1)) : ph === 3 ? 1 - seg(v1, 0, 0.5) : 0;
    W.host(g, hx, Y0, "노트북", blame > 0.5 ? BAD : C_.client, { w: host.w, h: host.h, glow: 22 * blame });
    if (blame > 0) {
      const st = E.stamp(seg(c2, 0.7, 1));
      D.text(g, "보낸 쪽", hx, Y0 + host.h / 2 + (m ? 42 : 48), { px: (m ? 15 : 19) * (ph === 2 ? 0.7 + 0.3 * st : 1), w: 900, color: BAD, align: "center", alpha: blame });
    }

    // ── 서버 ──
    const sBlame = ph === 3 ? E.out(seg(v2, 0.6, 1)) : 0;
    const busy = ph === 3 ? seg(v3, 0.25, 0.35) : 0;
    W.box(g, srv.x, srv.y, srv.w, srv.h, "서버", sBlame > 0.5 ? BAD : C_.server, { glow: (ph === 1 && o1 > 0 && o1 < 1 ? 20 : 0) + 22 * sBlame, sw: 1.6 + sBlame, px: m ? 14 : 17 });
    // 문 두 개
    const dh = m ? 30 : 44;
    D.rect(g, srv.x - 7, L.door1 - dh / 2, 14, dh, { color: tint(C_.server, 0.5), stroke: C_.server, sw: 1.4, r: 3 });
    D.text(g, "/orders", srv.x + (m ? 12 : 16), L.door1 + 5, { px: m ? 13 : 15, w: 800, fam: "mono", color: C_.server });
    const hit = ph === 2 ? seg(c3, 0.55, 0.62) * (1 - seg(c3, 0.62, 0.85)) : 0;
    D.rect(g, srv.x - 7, L.door2 - dh / 2, 14, dh, { stroke: hit > 0 ? BAD : C_.ink3, sw: 1.4, r: 3, dash: [3, 3], glow: hit * 20 });
    D.text(g, "없는 주소", srv.x + (m ? 12 : 16), L.door2 + 5, { px: m ? 13 : 15, w: 800, color: ph === 2 && c3 > 0.55 ? BAD : C_.ink3 });
    // 서버 안 세 자리
    const slotY = (j) => (m ? srv.y + 40 : srv.y + 54) + j * L.slotGap;
    for (let j = 0; j < 3; j++) {
      D.rect(g, L.slotX - L.slotW / 2, slotY(j), L.slotW, L.slotH, { stroke: busy > 0.5 ? BAD : C_.line2, sw: 1.2, r: 6, dash: [3, 4], alpha: 0.9 });
    }
    if (busy > 0) {
      const st = E.stamp(busy);
      D.text(g, "바빠서", L.slotX, slotY(2) + L.slotH + (m ? 20 : 26), { px: (m ? 14 : 17) * (0.7 + 0.3 * st), w: 900, color: BAD, align: "center", alpha: Math.min(1, busy * 2) });
    }

    // ── 박자 1: 주문 한 줄이 /orders 문으로 들어간다 ──
    if (ph === 1) {
      const a = 1 - seg(o1, 0.5, 1);
      if (a > 0) {
        const x = lerp(srv.x - (m ? 52 : 70), srv.x + (m ? 30 : 50), E.inOut(o1));
        W.row(g, x, L.door1 - (m ? 22 : 30), { text: ROW.menu, s: m ? 1.06 : 0.9, alpha: a, glow: 16 });
      }
      // 서버에서 불씨 셋이 칸으로
      for (let i = 0; i < 3; i++) {
        const f = fly[i];
        if (f > 0 && f < 1 && !rd) {
          const t = E.inOut(f);
          const sxp = srv.x + srv.w * (0.3 + i * 0.2);
          const x = lerp(sxp, rx(i), t);
          const y = lerp(srv.y + 10, dy, t) - Math.sin(t * Math.PI) * 30;
          D.dot(g, x, y, m ? 5 : 7, { color: OK, glow: 22 });
        }
      }
    }

    // ── 번호 세 칸 ──
    const reels = [0, 1, 2].map((i) => {
      if (ph === 1) {
        const f = fly[i];
        return f >= 1 ? { d: ["2", "0", "0"][i], col: OK, st: seg(p, 0.13 + i * 0.03, 0.17 + i * 0.03), spin: 0 } : { d: null, col: OK, spin: 0 };
      }
      if (ph === 2) {
        if (i === 0) return c1 >= 0.7 ? { d: "4", col: BAD, st: seg(c1, 0.7, 1), spin: 0 } : { d: null, col: BAD, spin: c1 / 0.7 };
        const k = seg(c4, (i - 1) * 0.4, (i - 1) * 0.4 + 0.6);
        return k >= 0.6 ? { d: ["0", "4"][i - 1], col: BAD, st: seg(k, 0.6, 1), spin: 0 } : { d: null, col: BAD, spin: k > 0 ? k / 0.6 : 0 };
      }
      if (i === 0) return v1 >= 0.7 ? { d: "5", col: BAD, st: seg(v1, 0.7, 1), spin: 0 } : { d: null, col: BAD, spin: v1 / 0.7 };
      const k = seg(v4, (i - 1) * 0.3, (i - 1) * 0.3 + 0.5);
      return k >= 0.6 ? { d: ["0", "3"][i - 1], col: BAD, st: seg(k, 0.6, 1), spin: 0 } : { d: null, col: BAD, spin: k > 0 ? k / 0.6 : 0 };
    });
    reels.forEach((r, i) => reel(g, L, rx(i), dy, r.d, r.col, r.spin, r.st ?? 1));

    // ── 번호 묶음 이름: 성공 · 400번대 · 500번대 ──
    const [fx, fy] = L.fam;
    const fpx = m ? 17 : 22;
    if (ph === 1 && o3 > 0) {
      const ck = E.out(o3);
      const cx = m ? fx - 30 : fx + 14;
      const cy = m ? fy - 6 : fy - 14;
      const s = m ? 10 : 14;
      D.poly(g, [[cx - s, cy], [cx - s * 0.3, cy + s * 0.7], [cx + s, cy - s * 0.8]], ck, { color: OK, w: m ? 3.5 : 4.5, glow: 18 });
      D.text(g, "성공", m ? fx + 14 : fx, m ? fy + 1 : fy + 30, { px: fpx, w: 900, color: OK, align: m ? "center" : "left", alpha: seg(o3, 0.3, 1) });
    }
    if (ph === 2 && c1 >= 0.7) D.text(g, "400번대", fx, fy + (m ? 0 : 14), { px: fpx * (0.7 + 0.3 * E.stamp(seg(c1, 0.7, 1))), w: 900, color: BAD, align: L.famAlign, alpha: 1 });
    if (ph === 3 && v1 >= 0.7) D.text(g, "500번대", fx, fy + (m ? 0 : 14), { px: fpx * (0.7 + 0.3 * E.stamp(seg(v1, 0.7, 1))), w: 900, color: BAD, align: L.famAlign, alpha: 1 });

    // ── 박자 2: 「4」에서 빨간 줄이 노트북까지(보낸 쪽) ──
    const beamY = Y0 + (m ? 18 : 26);
    const B4 = [[rx(0), dBot + 6], [rx(0), beamY], [hR + 10, beamY]];
    if (ph === 2 && c2 > 0) {
      const a = 1 - seg(c3, 0, 0.25) * 0.6;
      const head = D.poly(g, B4, E.inOut(c2), { color: BAD, w: m ? 2.5 : 3, glow: 16, alpha: a });
      if (c2 >= 1) D.arrow(g, hR + 40, beamY, hR + 10, beamY, { color: BAD, w: 3, head: m ? 11 : 14, alpha: a });
      else D.dot(g, head[0], head[1], m ? 5 : 7, { color: BAD, glow: 20 });
    }
    // 새 요청이 없는 주소 문에 부딪혀 튕긴다
    if (ph === 2 && c3 > 0) {
      const Lp = plen(P2);
      let d;
      if (c3 < 0.6) d = E.inOut(c3 / 0.6) * (Lp - 12);
      else {
        const b = (c3 - 0.6) / 0.4;
        d = Lp - 12 - (m ? 44 : 80) * Math.sin(Math.min(1, b * 1.4) * Math.PI * 0.5) * (1 - 0.15 * Math.sin(b * Math.PI * 3) * (1 - b));
      }
      const [x, y] = along(P2, d);
      req(g, x, y, { color: c3 > 0.6 ? BAD : C_.ram, glow: c3 > 0.6 ? 16 : 8 });
      if (c3 > 0.58 && c3 < 0.8 && !rd) D.dot(g, srv.x - 10, L.door2, 8 + 30 * seg(c3, 0.58, 0.8), { fill: false, ring: BAD, ringW: 2, alpha: 1 - seg(c3, 0.58, 0.8) });
    }

    // ── 박자 3: 「5」에서 빨간 줄이 서버로 → 요청이 쏟아져 줄이 넘친다 ──
    if (ph === 3 && v2 > 0) {
      const ex = m ? srv.x + 24 : srv.x + 34;
      const B5 = [[rx(0) + (m ? 8 : 14), dBot + 6], [rx(0) + (m ? 8 : 14), dBot + (m ? 56 : 22)], [ex, dBot + (m ? 56 : 22)], [ex, srv.y - 4]];
      const head = D.poly(g, B5, E.inOut(v2), { color: BAD, w: m ? 2.5 : 3, glow: 16 });
      if (v2 >= 1) D.arrow(g, ex, srv.y - 20, ex, srv.y - 2, { color: BAD, w: 3, head: m ? 11 : 14 });
      const st = E.stamp(seg(v2, 0.6, 1));
      if (v2 > 0.6) D.text(g, "서버 쪽", ex + (m ? 10 : 14), srv.y - (m ? 6 : 8), { px: (m ? 15 : 19) * (0.7 + 0.3 * st), w: 900, color: BAD, alpha: sBlame });
      else D.dot(g, head[0], head[1], m ? 5 : 7, { color: BAD, glow: 20 });
    }
    if (ph === 3 && v3 > 0) {
      const N = m ? 10 : 18;
      const Lp = plen(P1);
      const sp = m ? 26 : 42;
      for (let k = 0; k < N; k++) {
        const t0 = (k / N) * 0.72;
        const t = seg(v3, t0, t0 + 0.28);
        if (t <= 0) continue;
        const jam = seg(v3, 0.5, 1);
        const sh = rd ? 0 : D.shake(g, (m ? 1.5 : 2.5) * jam, 1 + k * 0.13);
        if (k < 3) {
          // 서버 안 세 자리를 채운다
          const q = E.inOut(t);
          let x;
          let y;
          if (q < 0.7) [x, y] = along(P1, (q / 0.7) * Lp);
          else {
            const f = (q - 0.7) / 0.3;
            x = lerp(srv.x - 10, L.slotX, f);
            y = lerp(L.door1, slotY(k) + L.slotH / 2, f);
          }
          req(g, x, y, { color: busy > 0.5 ? BAD : C_.ram });
        } else {
          // 문 앞에 줄을 선다: 문에서부터 뒤로
          const q = k - 3;
          const target = Lp - 14 - q * sp;
          const d = E.out(t) * target;
          let [x, y] = d > 0 ? along(P1, d) : along(P1, 0);
          if (target < 0) {
            // 길이 모자라 노트북 위로 밀려 쌓인다
            const j = Math.round(-target / sp);
            const e = E.out(t);
            const tx = hR - (m ? 14 : 20) - (j - 1) * (m ? 22 : 30);
            const ty = Y0 - host.h / 2 - (m ? 12 : 16) - ((j - 1) % 2) * (m ? 10 : 14);
            [x, y] = [lerp(hR + 6, tx, e), lerp(Y0, ty, e)];
          }
          const r = v4 > 0 ? seg(v4, 0.4 + q * 0.02, 0.7 + q * 0.02) : 0;
          if (r > 0) x -= (m ? 6 : 10) * Math.sin(r * Math.PI);
          req(g, x + sh, y, { color: r > 0 ? BAD : C_.ram, glow: r > 0 ? 14 : 6 });
        }
      }
    }

    // ── 시선 자리 ──
    const pinX = m ? rx(0) : rx(0) - cw / 2; // 첫 칸 왼쪽 가장자리: 글이 칸에 바짝 붙지 않게
    g.mark("ok", pinX, dy);
    g.mark("client", pinX, dy);
    g.mark("server", pinX, dy);
  },
});
