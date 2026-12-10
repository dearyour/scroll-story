/* s13 HTTP 요청 — 빈 요청 한 장에 위에서부터 글자가 타자로 찍혀요: POST(메서드) · /orders(경로) · 헤더 두 줄(흐리게) · 본문(주문 한 줄).
   그다음 요청 옆에서 길이 두 갈래로 갈라져요. 위 GET 길로는 요청이 서버에 닿자 서버 서랍(/orders)의 주문이 거꾸로 걸어 나오고(가져오기),
   아래 POST 길로는 본문의 주문 한 줄이 서랍 속으로 들어가 칸이 하나 늘어요(넣기).
   마지막에 길이 물러나고 헤더 두 줄이 밝아지며, 그 위로 「본문 형식」 · 「로그인 토큰」 꼬리표가 흔들리며 떨어져 붙어요. */
const HC = C_.ram; // HTTP 요청
const MET = "POST";
const PATH = "/orders";
const H1 = ["Content-Type: ", "application/json"];
const H2 = ["Authorization: ", "●●●●●●●●"];
const tint = (hex, a) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const typed = (s, k) => s.slice(0, Math.ceil(clamp(k) * s.length));

function lay(g) {
  const { G, m } = g;
  const S = m
    ? { strip: 24, gut: 40, lab: 46, start: 76, sPx: 24, h1: 136, h2: 190, hPx: 13, pill: 234, H: 262, ps: 1.06 }
    : { strip: 30, gut: 66, lab: 60, start: 102, sPx: 30, h1: 186, h2: 262, hPx: 16, pill: 326, H: 366, ps: 1.1 };
  const SW = m ? G.w : 404;
  const sx = m ? G.x : G.x + 6;
  const sy = m ? G.y + 124 : G.y + G.h * 0.57 - S.H / 2;
  const c = g.ctx;
  c.save();
  D.font(g, S.sPx, 800, MONO);
  const metW = c.measureText(`${MET} `).width;
  const pathW = c.measureText(PATH).width;
  D.font(g, S.hPx, 700, MONO);
  const k1W = c.measureText(H1[0]).width;
  const v1W = c.measureText(H1[1]).width;
  const k2W = c.measureText(H2[0]).width;
  const v2W = c.measureText(H2[1]).width;
  c.restore();
  const x0 = sx + S.gut; // 글 시작
  // 서버(서랍 /orders 포함)
  const srv = m ? { x: G.x + 6, y: sy + S.H + 120, w: G.w - 12, h: 118 } : { x: G.x + G.w - 206, y: sy + 26, w: 200, h: S.H - 26 };
  const up = m ? { x: G.x + G.w * 0.33 } : { y: sy + S.start - S.sPx * 0.36 }; // GET 길
  const dn = m ? { x: G.x + G.w * 0.67 } : { y: sy + S.pill }; // POST 길
  return { m, S, SW, sx, sy, x0, metW, pathW, k1W, v1W, k2W, v2W, srv, up, dn };
}

/** 둥근 표(GET · POST · 꼬리표). (x, y) = 가운데. 돌려주는 값: 너비. */
function chip(g, s, x, y, col, o = {}) {
  const px = o.px ?? (g.m ? 14 : 16);
  D.font(g, px, 800, o.mono ? MONO : SANS);
  const w = g.ctx.measureText(s).width + (o.padX ?? 16) * 2;
  const h = px + (g.m ? 12 : 14);
  const a = o.alpha ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: o.fill ?? tint(col, 0.16), stroke: col, sw: 1.6, r: h / 2, alpha: a, glow: o.glow ?? 10 });
  if (o.hole) D.dot(g, x - w / 2 + 10, y, 3, { color: "#050506", ring: col, ringW: 1.4, alpha: a });
  D.text(g, s, x + (o.hole ? 5 : 0), y + px * 0.36, { px, w: 800, fam: o.mono ? "mono" : undefined, color: o.text ?? col, align: "center", alpha: a });
  return w;
}

/** 꼬리표: (ax, ay) 줄 위 붙는 자리에서 실이 올라가 표가 걸린다. k 0→1 떨어지며 흔들리다 멈춘다. */
function tag(g, s, ax, ay, k) {
  if (k <= 0) return;
  const c = g.ctx;
  const lift = g.m ? 22 : 31;
  const drop = (1 - E.out(seg(k, 0, 0.55))) * -60;
  const ang = k >= 1 || Engine.reduce ? 0 : -0.55 * Math.exp(-4.2 * k) * Math.cos(k * 15);
  const a = seg(k, 0, 0.25);
  c.save();
  c.translate(ax, ay + drop);
  c.rotate(ang);
  D.line(g, 0, 0, 0, -lift + 12, { color: C_.ink2, w: 1.3, alpha: a });
  D.dot(g, 0, 0, 3, { color: C_.ink2, alpha: a });
  chip(g, s, 0, -lift, C_.ink, { px: g.m ? 13 : 15, hole: true, alpha: a, fill: tint(HC, 0.2), text: C_.ink, glow: 14 });
  c.restore();
}

scene({
  id: "s13",
  len: 330,
  ...T("s13", [0, 0.34, 0.67], [0.32, 0.32, 0.32]),
  draw(g, p) {
    const L = lay(g);
    const { m, S, SW, sx, sy, x0, srv, up, dn } = L;
    const rd = Engine.reduce;

    // ── 시간표 ──
    const k1 = seg(p, 0.02, 0.07);
    const kl1 = seg(p, 0.06, 0.09);
    const k2 = seg(p, 0.08, 0.14);
    const kl2 = seg(p, 0.13, 0.16);
    const k3 = seg(p, 0.16, 0.23);
    const k4 = seg(p, 0.23, 0.29);
    const kl3 = seg(p, 0.27, 0.31);
    const g1 = seg(p, 0.36, 0.4); // GET 표 · 위 길
    const g2 = seg(p, 0.4, 0.445); // 요청이 서버로
    const g3 = seg(p, 0.445, 0.5); // 주문이 거꾸로(가져오기)
    const q1 = seg(p, 0.51, 0.55); // POST 표 · 아래 길
    const q2 = seg(p, 0.55, 0.62); // 주문이 서랍으로(넣기)
    const dim = p >= 0.67 ? 0.1 : 1; // 마지막 박자: 길과 서버는 물러나고 요청 한 장만 남는다
    const gl = dim < 1 ? 0 : 1; // 물러난 그림은 빛 번짐도 끈다(글 자리 잉크)
    const hk = seg(p, 0.69, 0.75);
    const t1 = seg(p, 0.75, 0.84);
    const t2 = seg(p, 0.83, 0.92);

    // ── 서버와 서랍(/orders) ──
    W.box(g, srv.x, srv.y, srv.w, srv.h, "서버", C_.server, { alpha: dim, glow: (g2 >= 1 && g3 < 1) || (q2 > 0.85 && q2 < 1) ? 20 : 0, px: m ? 14 : 16 });
    const dr = m
      ? { x: srv.x + 84, y: srv.y + 18, w: srv.w - 100, n: 4, bw: srv.w - 130, bh: 10, gap: 14 }
      : { x: srv.x + 18, y: srv.y + 62, w: srv.w - 36, n: 4, bw: srv.w - 64, bh: 12, gap: 22 };
    D.text(g, PATH, m ? srv.x + 14 : dr.x, m ? srv.y + 52 : dr.y, { px: m ? 13 : 15, w: 800, fam: "mono", color: C_.server, alpha: dim });
    const slot = (j) => [m ? dr.x + 14 + dr.bw / 2 : dr.x + 14 + dr.bw / 2, (m ? dr.y + 8 : dr.y + 26) + j * dr.gap];
    const added = q2 >= 1 ? 1 : 0;
    for (let j = 0; j < 3 + added; j++) {
      const [bx, by] = slot(j);
      const st = j === 3 ? E.stamp(seg(p, 0.6, 0.63)) : 1;
      D.rect(g, bx - (dr.bw / 2) * st, by - dr.bh / 2, dr.bw * st, dr.bh, { color: "rgba(255,154,77,0.3)", stroke: C_.row, sw: 1.2, r: dr.bh / 2, alpha: dim, glow: j === 3 ? 12 * gl : 0 });
    }

    // ── 두 갈래 길 ──
    const sheetR = sx + SW;
    const roadA = dim;
    const gx = m ? up.x : sheetR + 46;
    const px = m ? dn.x : sheetR + 52;
    const gy = m ? sy + S.H + 26 : up.y;
    const py = m ? sy + S.H + 26 : dn.y;
    // 길 끝(서버 쪽)
    const gEnd = m ? [up.x, srv.y] : [srv.x, up.y];
    const pEnd = m ? [dn.x, srv.y] : [srv.x, dn.y];
    const gStart = m ? [up.x, gy + 18] : [gx + 34, gy];
    const pStart = m ? [dn.x, py + 18] : [px + 42, py];
    if (g1 > 0) {
      chip(g, "GET", gx, gy, HC, { mono: true, alpha: seg(g1, 0, 0.4) * roadA, px: m ? 14 : 17, glow: 10 * gl });
      D.poly(g, [gStart, gEnd], E.inOut(g1), { color: HC, w: 2, dash: [5, 6], alpha: 0.8 * roadA });
    }
    if (q1 > 0) {
      chip(g, "POST", px, py, HC, { mono: true, alpha: seg(q1, 0, 0.4) * roadA, px: m ? 14 : 17, glow: 10 * gl });
      D.poly(g, [pStart, pEnd], E.inOut(q1), { color: HC, w: 2, dash: [5, 6], alpha: 0.8 * roadA });
    }
    // 길 이름 · 방향
    const lab = (s, x, y, dir, a, align) => {
      if (a <= 0) return;
      D.text(g, s, x, y, { px: m ? 15 : 18, w: 900, color: C_.row, align, alpha: a * roadA });
    };
    const ga = seg(g3, 0.2, 0.6);
    const pa = seg(q2, 0.2, 0.6);
    if (m) {
      // 모바일: 길 이름은 GET · POST 표 바깥쪽에, 방향 화살표는 그 옆에
      lab("가져오기", gx - 44, gy + 5, -1, ga, "right");
      lab("넣기", px + 40, py + 5, 1, pa, "left");
      if (ga > 0) D.arrow(g, gx - 35, gy + 22, gx - 35, gy - 6, { color: C_.row, w: 2, head: 9, alpha: ga * roadA });
      if (pa > 0) D.arrow(g, px + 80, py - 10, px + 80, py + 18, { color: C_.row, w: 2, head: 9, alpha: pa * roadA });
    } else {
      const mid = (gStart[0] + gEnd[0]) / 2;
      lab("가져오기", mid, gy - 22, -1, ga, "center");
      lab("넣기", mid, py + 36, 1, pa, "center");
      if (ga > 0) D.arrow(g, mid + 92, gy - 28, mid + 58, gy - 28, { color: C_.row, w: 2, head: 10, alpha: ga * roadA });
      if (pa > 0) D.arrow(g, mid + 38, py + 30, mid + 72, py + 30, { color: C_.row, w: 2, head: 10, alpha: pa * roadA });
    }
    // GET: 요청이 서버로 → 서랍의 주문이 거꾸로 걸어 나온다
    if (g2 > 0 && g2 < 1) {
      const t = E.inOut(g2);
      D.dot(g, lerp(gStart[0], gEnd[0], t), lerp(gStart[1], gEnd[1], t), m ? 5 : 7, { color: HC, glow: 18 });
    }
    const pillS = m ? 1.06 : 0.95;
    if (g3 > 0) {
      const [bx, by] = slot(0);
      const land = m ? [up.x, gy + 46] : [gStart[0] + 74, gy];
      let x;
      let y;
      if (g3 < 0.25) {
        const t = E.inOut(g3 / 0.25);
        x = lerp(bx, gEnd[0] + (m ? 0 : 20), t);
        y = lerp(by, gEnd[1] + (m ? -16 : 0), t);
      } else {
        const t = E.inOut((g3 - 0.25) / 0.75);
        x = lerp(gEnd[0] + (m ? 0 : 20), land[0], t);
        y = lerp(gEnd[1] + (m ? -16 : 0), land[1], t);
      }
      W.row(g, x, y, { text: ROW.menu, s: pillS, alpha: seg(g3, 0, 0.1) * roadA, glow: 16 * gl });
    }
    // POST: 본문의 주문 한 줄이 서랍으로
    if (q2 > 0 && q2 < 1) {
      const from = m ? [dn.x, sy + S.pill] : [sx + SW - 40, sy + S.pill];
      const [bx, by] = slot(3);
      let x;
      let y;
      if (q2 < 0.7) {
        const t = E.inOut(q2 / 0.7);
        const via = m ? [dn.x, srv.y - 14] : [pEnd[0] - 40, pEnd[1]];
        x = lerp(from[0], via[0], t);
        y = lerp(from[1], via[1], t);
      } else {
        const t = E.inOut((q2 - 0.7) / 0.3);
        const via = m ? [dn.x, srv.y - 14] : [pEnd[0] - 40, pEnd[1]];
        x = lerp(via[0], bx, t);
        y = lerp(via[1], by, t);
      }
      W.row(g, x, y, { text: ROW.menu, s: pillS * lerp(1, 0.6, seg(q2, 0.7, 1)), alpha: 1 - seg(q2, 0.85, 1), glow: 18 });
    }

    // ── 요청 한 장 ──
    D.rect(g, sx, sy, SW, S.H, { color: tint(HC, 0.06), stroke: HC, sw: 1.7, r: 12 });
    D.rect(g, sx + 1.5, sy + 1.5, SW - 3, S.strip - 1.5, { color: tint(HC, 0.26), r: 10 });
    D.text(g, "HTTP 요청", sx + 14, sy + S.strip / 2 + 5.5, { px: m ? 13 : 16, w: 800, color: HC });
    // 첫 줄: 메서드 · 경로
    const sY = sy + S.start;
    const met = typed(MET, k1);
    const path = typed(PATH, k2);
    D.text(g, met, x0, sY, { px: S.sPx, w: 800, fam: "mono", color: HC, glow: 8 });
    D.text(g, path, x0 + L.metW, sY, { px: S.sPx, w: 800, fam: "mono", color: C_.ink });
    // 커서
    const caretOn = p < 0.3;
    if (caretOn) {
      let cx = x0;
      let cy = sY;
      let ch = S.sPx;
      if (k3 > 0) {
        const r2 = k3 > 0.5;
        cy = sy + (r2 ? S.h2 : S.h1);
        ch = S.hPx;
        D.font(g, S.hPx, 700, MONO);
        const s = r2 ? typed(H2.join(""), (k3 - 0.5) * 2) : typed(H1.join(""), k3 * 2);
        cx = x0 + g.ctx.measureText(s).width;
      } else if (k1 > 0 || k2 > 0) {
        D.font(g, S.sPx, 800, MONO);
        cx = x0 + (k2 > 0 ? L.metW + g.ctx.measureText(path).width : g.ctx.measureText(met).width);
      }
      const blink = rd ? 1 : 0.5 + 0.5 * Math.sign(Math.sin(g.t * 8));
      if (k4 <= 0) D.rect(g, cx + 3, cy - ch * 0.82, 2.5, ch * 0.96, { color: C_.ink, alpha: blink });
    }
    // 라벨: 메서드 · 경로
    const labPx = m ? 13 : 15;
    const labY = sy + S.lab;
    if (kl1 > 0) {
      const cx = x0 + (L.metW - (m ? 7 : 9)) / 2;
      const st = E.stamp(kl1);
      D.text(g, "메서드", cx, labY, { px: labPx * (0.7 + 0.3 * st), w: 800, color: HC, align: "center", alpha: Math.min(1, kl1 * 2) });
      D.line(g, cx, labY + 5, cx, sY - S.sPx * 0.8, { color: HC, w: 1.2, alpha: 0.7 * kl1 });
    }
    if (kl2 > 0) {
      const cx = x0 + L.metW + L.pathW / 2;
      const st = E.stamp(kl2);
      D.text(g, "경로", cx, labY, { px: labPx * (0.7 + 0.3 * st), w: 800, color: C_.ink2, align: "center", alpha: Math.min(1, kl2 * 2) });
      D.line(g, cx, labY + 5, cx, sY - S.sPx * 0.8, { color: C_.ink2, w: 1.2, alpha: 0.7 * kl2 });
    }
    // 헤더 두 줄(처음엔 흐리게, 마지막 박자에 밝게)
    const hiA = lerp(0.42, 1, hk);
    const hRow = (pair, y, k) => {
      const s = typed(pair.join(""), k);
      const ks = s.slice(0, pair[0].length);
      const vs = s.slice(pair[0].length);
      D.text(g, ks, x0, y, { px: S.hPx, w: 700, fam: "mono", color: C_.ink2, alpha: hiA });
      D.font(g, S.hPx, 700, MONO);
      D.text(g, vs, x0 + g.ctx.measureText(pair[0]).width, y, { px: S.hPx, w: 700, fam: "mono", color: C_.ink, alpha: hiA });
    };
    hRow(H1, sy + S.h1, k3 * 2);
    hRow(H2, sy + S.h2, k3 * 2 - 1);
    // 헤더 묶음 괄호
    if (hk > 0) {
      const bxL = sx + (m ? 12 : 18);
      const y0 = sy + S.h1 - S.hPx * 1.1;
      const y1 = sy + S.h2 + S.hPx * 0.4;
      D.poly(g, [[bxL + 8, y0], [bxL, y0], [bxL, y1], [bxL + 8, y1]], E.out(hk), { color: HC, w: 2, alpha: 1 });
      D.text(g, "헤더", bxL + (m ? 4 : 6), (y0 + y1) / 2 + 5, { px: m ? 13 : 15, w: 900, color: HC, alpha: seg(hk, 0.4, 1), align: "left", stroke: 4 });
    }
    // 본문: 주문 한 줄
    if (k4 > 0) {
      const t = E.out(k4);
      const ss = S.ps * (m ? 0.82 : 1);
      D.font(g, 15 * ss, 700, MONO);
      const pw = g.ctx.measureText(`${ROW.date}  ${ROW.menu}  ${ROW.won}`).width + 34 * ss;
      W.row(g, x0 + pw / 2, sy + S.pill + (1 - t) * 24, { s: S.ps, alpha: t, glow: 16 });
    }
    if (kl3 > 0) {
      const st = E.stamp(kl3);
      D.text(g, "본문", sx + S.gut / 2 + (m ? 0 : 2), sy + S.pill + 5, { px: labPx * (0.7 + 0.3 * st), w: 800, color: C_.row, align: "center", alpha: Math.min(1, kl3 * 2) });
    }
    // 꼬리표: 본문 형식 · 로그인 토큰
    tag(g, "본문 형식", x0 + L.k1W + L.v1W / 2, sy + S.h1 - S.hPx - 2, t1);
    tag(g, "로그인 토큰", x0 + L.k2W + L.v2W / 2, sy + S.h2 - S.hPx - 2, t2);

    // ── 시선 자리 ──
    g.mark("req", x0 + 20, sY - S.sPx * 0.35);
    g.mark("methods", x0 + 20, sY - S.sPx * 0.35);
    g.mark("headers", m ? x0 + L.k1W + L.v1W / 2 : x0 + L.k1W + L.v1W + 6, m ? sy + S.h1 - S.hPx - 24 : sy + S.h1 - S.hPx * 0.4);
  },
});
