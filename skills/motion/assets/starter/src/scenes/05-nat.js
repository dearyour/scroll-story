/* s05 안쪽 주소와 바깥 주소 — 점선 울타리(집 · 회사 안) 안의 노트북 192.168.0.12에서 주문 한 줄이 머리표를 달고 문턱의 공유기로 가요.
   문턱 선을 지나는 순간 머리표가 그 선을 따라 잘리듯 198.51.100.7(보라)로 갈아 끼워지고, 떨어져 나간 옛 머리표는 공유기 표로 떨어져
   한 줄(192.168.0.12:51034 ↔ 198.51.100.7:51034)이 돼요. 답이 돌아오면 그 줄이 빛나고, 머리표가 거꾸로 바뀌며 노트북으로 들어가요.
   머리표는 늘 "선 안쪽이면 안쪽 주소, 바깥이면 바깥 주소"로 그려요. 그래서 바뀌는 자리는 공유기 한 곳뿐이에요. */
const IN = "192.168.0.12";
const OUT = "198.51.100.7";
const SRV = "203.0.113.10";
const NAT_L = "192.168.0.12:51034";
const NAT_R = "198.51.100.7:51034";
const BG = "rgba(8,8,10,0.94)";

function lay(g) {
  const { G, m } = g;
  if (m) {
    const fy0 = G.y + 0.18 * G.h;
    const fy1 = G.y + 0.45 * G.h;
    const X = G.x + G.w - 80;
    return {
      m,
      fy0,
      fy1,
      L: [G.x + 0.2 * G.w, G.y + 0.255 * G.h],
      lw: 80,
      lh: 54,
      R: [X, fy1],
      rw: 116,
      rh: 56,
      S: [X, G.y + 0.87 * G.h],
      sw: 92,
      sh: 52,
      // 바깥 쪽 대기 자리: 머리표 · 이름표가 문턱 선을 다 지난 자리
      rest1: [X, fy1 - 28 - 8 - 11],
      rest2: [X, fy1 + 87],
      rest1r: [X, fy1 - 28 - 8 - 11],
      rest2r: [X, fy1 + 87],
      tab: { x: G.x, y: fy1 - 31, w: 154, h: 86 },
      pillS: 0.8,
      tagPx: 14,
      tagH: 26,
      capPx: 13,
      dyTag: 30,
    };
  }
  const Ly = G.y + 0.6 * G.h;
  const R = [G.x + 0.5 * G.w, Ly];
  return {
    m,
    fy0: G.y + 0.3 * G.h,
    fy1: G.y + 0.96 * G.h,
    fx0: G.x + 4,
    L: [G.x + 0.11 * G.w, Ly],
    lw: 124,
    lh: 80,
    R,
    rw: 112,
    rh: 84,
    S: [G.x + 0.9 * G.w, Ly],
    sw: 124,
    sh: 84,
    tabY: G.y + 0.825 * G.h,
    pillS: 0.8,
    tagPx: 18,
    tagH: 32,
    capPx: 15,
    dyTag: 37,
  };
}

const pillTxt = (m) => (m ? `${ROW.menu}  ${ROW.won}` : `${ROW.date}  ${ROW.menu}  ${ROW.won}`);
function pillHalf(g, L) {
  const s = L.pillS * (g.m ? 0.82 : 1);
  D.font(g, 15 * s, 700, MONO);
  return (g.ctx.measureText(pillTxt(L.m)).width + 34 * s) / 2;
}
function tagHalf(g, L) {
  D.font(g, L.tagPx, 700, MONO);
  return (g.ctx.measureText(IN).width + (L.m ? 14 : 20)) / 2;
}

/** 머리표 한 장(안쪽 또는 바깥 주소). (x, y) = 머리표 상자 가운데. */
function tagBox(g, L, x, y, inside, o = {}) {
  const addr = inside ? IN : OUT;
  const col = inside ? C_.client : C_.router;
  const a = o.alpha ?? 1;
  const w = tagHalf(g, L) * 2;
  const h = L.tagH;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: BG, stroke: col, sw: 1.6, r: 7, alpha: a, glow: o.glow ?? 10 });
  D.text(g, addr, x, y + L.tagPx * 0.36, { px: L.tagPx, w: 700, fam: "mono", color: col, align: "center", alpha: a });
  D.text(g, inside ? "안쪽 주소" : "바깥 주소", x, y - h / 2 - 7, { px: L.capPx, w: 800, color: inside ? C_.ink2 : C_.router, align: "center", alpha: a, stroke: 4 });
}
/** 문턱 선을 기준으로 잘라 그린다: 선 안쪽 부분은 안쪽 주소, 바깥 부분은 바깥 주소. */
function tagAt(g, L, x, y, o = {}) {
  const c = g.ctx;
  const B = 1e4;
  c.save();
  c.beginPath();
  if (L.m) c.rect(-B, -B, 2 * B, L.fy1 + B);
  else c.rect(-B, -B, L.R[0] + B, 2 * B);
  c.clip();
  tagBox(g, L, x, y, true, o);
  c.restore();
  c.save();
  c.beginPath();
  if (L.m) c.rect(-B, L.fy1, 2 * B, B);
  else c.rect(L.R[0], -B, B, 2 * B);
  c.clip();
  tagBox(g, L, x, y, false, o);
  c.restore();
}
/** 보내는 것 한 덩어리: 몸통(주문 한 줄 또는 답) + 위에 머리표. (x, y) = 몸통 가운데. */
function parcel(g, L, x, y, o = {}) {
  const a = o.alpha ?? 1;
  if (a <= 0.01) return;
  if (o.reply) {
    const ps = L.m ? 1.15 : 1.35;
    D.rect(g, x - 27 * ps, y - 11 * ps, 54 * ps, 22 * ps, { color: BG, r: 5, alpha: a });
    W.packet(g, x, y, { s: ps, label: "답", alpha: a, glow: 12 });
  } else {
    const hw = pillHalf(g, L);
    const hh = (34 * L.pillS * (L.m ? 0.82 : 1)) / 2;
    D.rect(g, x - hw, y - hh, hw * 2, hh * 2, { color: BG, r: hh, alpha: a });
    W.row(g, x, y, { s: L.pillS, alpha: a, text: pillTxt(L.m) });
  }
  tagAt(g, L, x, y - L.dyTag, { alpha: a });
}
const at2 = (A, B, k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];

scene({
  id: "s05",
  len: 300,
  ...T("s05", [0, 0.34, 0.67]),
  draw(g, p) {
    const L = lay(g);
    const { m } = L;
    const [lx, ly] = L.L;
    const [rx, ry] = L.R;
    const [sx, sy] = L.S;
    // 시선 자리: 컴퓨터 윗변(글은 그 위 빈 띠에 앉는다)
    g.mark("private", lx + (m ? 0 : L.lw * 0.25), ly - L.lh / 2);
    g.mark("nat", rx, ry + (m ? L.rh / 2 : -L.rh / 2));
    g.mark("back", sx, sy - L.sh / 2);

    // 박자별 진행(읽기 구간에서는 p가 박자 시작값에 멈춘다)
    const k1 = seg(p, 0.03, 0.31); // 노트북 → 문턱 앞
    const cross = seg(p, 0.36, 0.45); // 문턱 지나기(머리표 갈아 끼우기)
    const drop = seg(p, 0.45, 0.515); // 옛 머리표가 표로 떨어짐
    const write = seg(p, 0.5, 0.57); // 표에 한 줄
    const fly = seg(p, 0.575, 0.645); // 서버로
    const back = seg(p, 0.69, 0.77); // 답이 공유기 바깥까지
    const glow = seg(p, 0.77, 0.83); // 표의 줄이 빛남
    const cb = seg(p, 0.83, 0.9); // 문턱 거꾸로 지나기
    const home = seg(p, 0.9, 0.97); // 노트북으로

    // 바깥 자리(데스크톱은 몸통 폭에 맞춰 문턱 양옆에 선다)
    let rest1 = L.rest1;
    let rest2 = L.rest2;
    let rest1r = L.rest1r;
    let rest2r = L.rest2r;
    if (!m) {
      const ph = pillHalf(g, L);
      const th = tagHalf(g, L);
      rest1 = [rx - L.rw / 2 - 10 - ph, ry];
      rest2 = [rx + L.rw / 2 + 10 + ph, ry];
      rest1r = [rx - L.rw / 2 - 10 - th, ry];
      rest2r = [rx + L.rw / 2 + 10 + th, ry];
    }

    // ── 울타리: 집 · 회사 안. 공유기와 공유기 표 자리는 비워 둔다(문) ──
    {
      const c = g.ctx;
      const fx0 = m ? g.G.x + 1 : L.fx0;
      const fx1 = m ? g.G.x + g.G.w - 1 : rx;
      const r = m ? 20 : 24;
      D.rect(g, fx0, L.fy0, fx1 - fx0, L.fy1 - L.fy0, { color: "rgba(243,239,228,0.025)", r });
      c.save();
      c.strokeStyle = "rgba(243,239,228,0.32)";
      c.lineWidth = 1.5;
      c.setLineDash([6, 8]);
      c.beginPath();
      if (m) {
        const T0 = L.tab;
        c.moveTo(rx + L.rw / 2 + 6, L.fy1);
        c.lineTo(fx1 - r, L.fy1);
        c.arcTo(fx1, L.fy1, fx1, L.fy1 - r, r);
        c.lineTo(fx1, L.fy0 + r);
        c.arcTo(fx1, L.fy0, fx1 - r, L.fy0, r);
        c.lineTo(fx0 + r, L.fy0);
        c.arcTo(fx0, L.fy0, fx0, L.fy0 + r, r);
        c.lineTo(fx0, T0.y - 6);
        c.moveTo(T0.x + T0.w + 6, L.fy1);
        c.lineTo(rx - L.rw / 2 - 6, L.fy1);
      } else {
        c.moveTo(rx, ry - L.rh / 2 - 8);
        c.lineTo(rx, L.fy0 + r);
        c.arcTo(rx, L.fy0, rx - r, L.fy0, r);
        c.lineTo(fx0 + r, L.fy0);
        c.arcTo(fx0, L.fy0, fx0, L.fy0 + r, r);
        c.lineTo(fx0, L.fy1 - r);
        c.arcTo(fx0, L.fy1, fx0 + r, L.fy1, r);
        c.lineTo(rx - r, L.fy1);
        c.arcTo(rx, L.fy1, rx, L.fy1 - r, r);
        c.lineTo(rx, L.tabY + 76 + 6);
      }
      c.stroke();
      c.restore();
      if (m) {
        D.text(g, "집 · 회사 안", fx1 - 12, L.fy0 + 24, { px: 15, w: 800, color: C_.ink3, align: "right" });
        D.text(g, "바깥", g.G.x + 6, g.G.y + g.G.h - 4, { px: 15, w: 800, color: C_.ink3 });
      } else {
        D.text(g, "집 · 회사 안", fx0 + 18, L.fy1 - 16, { px: 16, w: 800, color: C_.ink3 });
        D.text(g, "바깥", sx, L.fy1 - 16, { px: 16, w: 800, color: C_.ink3, align: "center" });
      }
    }

    // ── 길(옅은 점선) ──
    const dim = { color: C_.line2, w: 1.2, dash: [3, 7] };
    if (m) {
      D.line(g, lx + L.lw / 2, ly, rest1[0] - 40, rest1[1] - 10, dim);
      D.line(g, rx, ry + L.rh / 2, sx, sy - L.sh / 2, dim);
    } else {
      D.line(g, lx + L.lw / 2, ly, rx - L.rw / 2, ry, dim);
      D.line(g, rx + L.rw / 2, ry, sx - L.sw / 2, sy, dim);
    }

    // ── 공유기 표(박자 1부터 빈칸으로 있고, 박자 2에서 한 줄이 적힌다) ──
    const glowR = seg(glow, 0, 0.55);
    const glowL = seg(glow, 0.4, 1);
    const wL = seg(write, 0.15, 0.45);
    const wA = seg(write, 0.4, 0.6);
    const wR = seg(write, 0.55, 1);
    let rowL;
    let rowR;
    if (m) {
      const T0 = L.tab;
      D.rect(g, T0.x, T0.y, T0.w, T0.h, { color: BG, stroke: C_.router, sw: 1.3, r: 10, alpha: 0.9, glow: 4 + 16 * glow });
      D.text(g, "공유기 표", T0.x + 9, T0.y + 19, { px: 14, w: 800, color: C_.router });
      rowL = [T0.x + T0.w / 2, T0.y + 40];
      rowR = [T0.x + T0.w / 2, T0.y + 76];
      if (write <= 0) D.rect(g, T0.x + 8, T0.y + 28, T0.w - 16, 52, { stroke: C_.line2, sw: 1, r: 6, dash: [3, 5] });
      if (glowR > 0) D.rect(g, T0.x + 5, rowR[1] - 15, T0.w - 10, 21, { color: "rgba(196,155,255,0.22)", r: 5, alpha: glowR, glow: 10 });
      if (glowL > 0) D.rect(g, T0.x + 5, rowL[1] - 15, T0.w - 10, 21, { color: "rgba(243,239,228,0.16)", r: 5, alpha: glowL, glow: 10 });
      D.text(g, NAT_L, rowL[0], rowL[1], { px: 13, w: 700, fam: "mono", color: C_.client, align: "center", alpha: wL });
      D.text(g, "↕", rowL[0], (rowL[1] + rowR[1]) / 2 + 1, { px: 13, w: 700, fam: "mono", color: glow > 0 ? C_.ink : C_.ink3, align: "center", alpha: wA });
      D.text(g, NAT_R, rowR[0], rowR[1], { px: 13, w: 700, fam: "mono", color: C_.router, align: "center", alpha: wR });
    } else {
      D.font(g, 16, 700, MONO);
      const c = g.ctx;
      const wl = c.measureText(NAT_L).width;
      const wa = c.measureText("  ↔  ").width;
      const wr = c.measureText(NAT_R).width;
      const TW = wl + wa + wr + 36;
      const tx = rx - TW / 2;
      const ty = L.tabY;
      D.rect(g, tx, ty, TW, 76, { color: BG, stroke: C_.router, sw: 1.4, r: 12, alpha: 0.9, glow: 4 + 18 * glow });
      D.text(g, "공유기 표", tx + 18, ty + 26, { px: 16, w: 800, color: C_.router });
      const by = ty + 57;
      const x0 = tx + 18;
      rowL = [x0 + wl / 2, by - 5];
      rowR = [x0 + wl + wa + wr / 2, by - 5];
      if (write <= 0) D.rect(g, x0 - 6, by - 19, TW - 24, 27, { stroke: C_.line2, sw: 1, r: 6, dash: [3, 5] });
      if (glowR > 0) D.rect(g, x0 + wl + wa - 6, by - 19, wr + 12, 27, { color: "rgba(196,155,255,0.22)", r: 6, alpha: glowR, glow: 12 });
      if (glowL > 0) D.rect(g, x0 - 6, by - 19, wl + 12, 27, { color: "rgba(243,239,228,0.16)", r: 6, alpha: glowL, glow: 12 });
      D.text(g, NAT_L, x0, by, { px: 16, w: 700, fam: "mono", color: C_.client, alpha: wL });
      D.text(g, "↔", x0 + wl + wa / 2, by, { px: 16, w: 700, fam: "mono", color: glow > 0 ? C_.ink : C_.ink3, align: "center", alpha: wA });
      D.text(g, NAT_R, x0 + wl + wa, by, { px: 16, w: 700, fam: "mono", color: C_.router, alpha: wR });
    }

    // ── 노트북 ──
    const lapGlow = seg(home, 0.7, 1);
    W.host(g, lx, ly, null, C_.client, { w: L.lw, h: L.lh, glow: 6 + 22 * lapGlow });
    if (lapGlow > 0) D.rect(g, lx - L.lw / 2, ly - L.lh / 2, L.lw, L.lh, { stroke: C_.client, sw: 2.5, r: 12, alpha: lapGlow, glow: 22 });
    {
      const b = ly + L.lh / 2;
      D.text(g, "노트북", lx, b + (m ? 20 : 24), { px: m ? 15 : 16, w: 800, color: C_.client, align: "center" });
      D.text(g, IN, lx, b + (m ? 40 : 48), { px: m ? 15 : 18, w: 700, fam: "mono", color: C_.client, align: "center" });
      D.text(g, "안쪽 주소", lx, b + (m ? 58 : 69), { px: m ? 14 : 15, w: 700, color: C_.ink3, align: "center" });
    }

    // ── 서버 ──
    const srvGlow = seg(fly, 0.75, 1) * (1 - seg(back, 0, 0.3));
    W.host(g, sx, sy, null, C_.server, { w: L.sw, h: L.sh, glow: 6 + 26 * srvGlow });
    if (srvGlow > 0) D.rect(g, sx - L.sw / 2, sy - L.sh / 2, L.sw, L.sh, { stroke: C_.server, sw: 2.5, r: 12, alpha: srvGlow, glow: 24 });
    if (m) {
      D.text(g, "서버", sx - L.sw / 2 - 10, sy - 2, { px: 16, w: 800, color: C_.server, align: "right" });
      D.text(g, SRV, sx - L.sw / 2 - 10, sy + 18, { px: 14, w: 700, fam: "mono", color: C_.ink2, align: "right" });
    } else {
      const b = sy + L.sh / 2;
      D.text(g, "서버", sx, b + 24, { px: 16, w: 800, color: C_.server, align: "center" });
      D.text(g, SRV, sx, b + 48, { px: 16, w: 700, fam: "mono", color: C_.ink2, align: "center" });
    }

    // ── 공유기(문턱) ──
    const scan = Math.max(Math.sin(Math.PI * cross), Math.sin(Math.PI * cb));
    if (m) {
      const gx = rx - L.rw / 2;
      const gy = ry - L.rh / 2;
      D.rect(g, gx, gy, L.rw, L.rh, { color: BG, stroke: C_.router, sw: 1.8, r: 12, glow: 8 + 18 * scan });
      D.text(g, "공유기", rx, gy + 23, { px: 15, w: 800, color: C_.router, align: "center" });
      D.text(g, OUT, rx, gy + 44, { px: 13, w: 700, fam: "mono", color: C_.router, align: "center", alpha: 0.85 });
      if (scan > 0.01) D.line(g, gx - 8, ry, gx + L.rw + 8, ry, { color: C_.router, w: 2.5, alpha: scan, glow: 18 });
    } else {
      D.rect(g, rx - L.rw / 2, ry - L.rh / 2, L.rw, L.rh, { color: BG });
      W.host(g, rx, ry, null, C_.router, { w: L.rw, h: L.rh, glow: 8 + 20 * scan });
      const b = ry + L.rh / 2;
      D.text(g, "공유기", rx, b + 24, { px: 16, w: 800, color: C_.router, align: "center" });
      D.text(g, OUT, rx, b + 47, { px: 16, w: 700, fam: "mono", color: C_.router, align: "center" });
      D.text(g, "바깥 주소", rx, b + 67, { px: 15, w: 700, color: C_.ink3, align: "center" });
      if (scan > 0.01) D.line(g, rx, ry - L.rh / 2 - 26, rx, ry + L.rh / 2 + 4, { color: C_.router, w: 2.5, alpha: scan, glow: 18 });
    }

    // ── 박자 2: 떨어져 나간 옛 머리표가 표의 왼쪽 칸으로 ──
    if (drop > 0 && write < 0.45) {
      const from = m ? [rx - 58, ry - 16] : [rx - 70, ry - L.dyTag];
      const to = rowL;
      const e = E.inOut(drop);
      const [qx, qy] = at2(from, to, e);
      const arc = Math.sin(Math.PI * e) * (m ? -18 : -26);
      const a = 1 - seg(write, 0.15, 0.45);
      tagBox(g, L, qx, qy + arc, true, { alpha: a, glow: 16 });
    }

    // ── 나가는 주문 한 줄 ──
    if (p < 0.34) {
      if (k1 > 0) {
        const e = E.inOut(k1);
        const [qx, qy] = at2([lx, ly], rest1, e);
        parcel(g, L, qx, qy, { alpha: Math.min(1, k1 * 5) });
      }
    } else if (fly < 1) {
      let pos;
      let a = 1;
      if (fly > 0) {
        pos = at2(rest2, [sx, sy], E.inOut(fly));
        a = 1 - seg(fly, 0.72, 1);
      } else pos = at2(rest1, rest2, E.inOut(cross));
      parcel(g, L, pos[0], pos[1], { alpha: a });
    }

    // ── 박자 3: 답이 돌아온다 ──
    if (back > 0 && home < 1) {
      let pos;
      let a = 1;
      if (cb <= 0) {
        pos = at2([sx, sy], rest2r, E.out(back));
        a = Math.min(1, back * 4);
      } else if (home <= 0) pos = at2(rest2r, rest1r, E.inOut(cb));
      else {
        pos = at2(rest1r, [lx, ly], E.inOut(home));
        a = 1 - seg(home, 0.72, 1);
      }
      parcel(g, L, pos[0], pos[1], { alpha: a, reply: true });
      // 표의 줄이 빛나는 동안 표 → 공유기로 가는 가는 선
      if (glow > 0 && cb < 1) {
        const ga = Math.sin(Math.PI * Math.min(1, glow * 0.5 + cb * 0.5)) * 0.9;
        const from = m ? [L.tab.x + L.tab.w, rowL[1] - 4] : [rowL[0], rowL[1] - 18];
        D.line(g, from[0], from[1], rx + (m ? -L.rw / 2 : 0), ry + (m ? 0 : L.rh / 2), { color: C_.router, w: 1.5, alpha: ga, dash: [4, 4] });
      }
    }
  },
});
