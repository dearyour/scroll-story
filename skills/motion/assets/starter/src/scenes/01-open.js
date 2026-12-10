/* s01 주문 한 줄을 보내요 — 노트북 화면 위에 주문 한 줄이 떠 있어요.
   카메라가 물러나면 노트북은 건물 창 하나의 불빛이 되고, 맞은편 건물 창에 API 서버가 보여요(다른 건물).
   더 물러나면 곧은 땅이 지구의 곡선으로 휘고, 둘 사이에 바다와 국경이 끼어들어요(다른 나라).
   마지막에 둘 사이에 보라 길이 가운데서 양쪽 끝으로 깔리며 라우터 점이 켜지고, 양 끝에 같은 약속 카드가 찍히고,
   주문 한 줄이 길을 건너간 뒤 「네트워크」가 찍혀요. */

function lay01(g) {
  const { G, m } = g;
  const cx = G.x + G.w / 2;
  if (m) {
    return {
      m,
      cx,
      A: { x: cx, y: G.y + G.h * 0.56, s: 0.86 },
      gy: G.y + G.h * 0.84,
      bL: { x: G.x + G.w * 0.22, w: 128, h: 250, wy: 0.5 },
      bR: { x: G.x + G.w * 0.78, w: 120, h: 214, wy: 0.52 },
      sB: 0.2,
      sC: 0.16,
      ay: G.y + G.h * 0.7,
      R: 420,
      lx: G.x + G.w * 0.15,
      sx: G.x + G.w * 0.85,
      sea: [cx - G.w * 0.06, cx + G.w * 0.14],
      host: { B: [82, 52], C: [60, 40] },
      pill: { A: 1.05, B: 0.66, C: 0.58 },
    };
  }
  return {
    m,
    cx,
    A: { x: G.x + G.w * 0.5, y: G.y + G.h * 0.6, s: 1.05 },
    gy: G.y + G.h * 0.86,
    bL: { x: G.x + G.w * 0.13, w: 200, h: G.h * 0.58, wy: 0.46 },
    bR: { x: G.x + G.w * 0.87, w: 192, h: G.h * 0.44, wy: 0.52 },
    sB: 0.27,
    sC: 0.2,
    ay: G.y + G.h * 0.66,
    R: 1150,
    lx: G.x + G.w * 0.13,
    sx: G.x + G.w * 0.87,
    sea: [cx - G.w * 0.05, cx + G.w * 0.1],
    host: { B: [128, 80], C: [92, 58] },
    pill: { A: 1.15, B: 0.78, C: 0.66 },
  };
}
/** 땅의 높이: z2 = 0이면 곧은 땅(gy), 1이면 지구 곡선. */
const ground01 = (L, x, z2) => {
  const arc = L.ay + L.R - Math.sqrt(Math.max(0, L.R * L.R - (x - L.cx) ** 2));
  return lerp(L.gy, arc, z2);
};

/** 노트북: (cx, cy) = 화면 가운데, s = 크기. 화면 크기를 돌려준다. */
function laptop01(g, cx, cy, s, a = 1) {
  const w = 330 * s;
  const h = 206 * s;
  D.rect(g, cx - w / 2, cy - h / 2, w, h, { color: "rgba(243,239,228,0.03)", stroke: C_.client, sw: Math.max(1.3, 2.2 * s), r: Math.max(3, 12 * s), alpha: a });
  const c = g.ctx;
  const by = cy + h / 2 + 3 * s;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = C_.client;
  c.lineWidth = Math.max(1.2, 2 * s);
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(cx - w / 2 - 6 * s, by);
  c.lineTo(cx + w / 2 + 6 * s, by);
  c.lineTo(cx + w / 2 + 34 * s, by + 18 * s);
  c.lineTo(cx - w / 2 - 34 * s, by + 18 * s);
  c.closePath();
  c.fillStyle = "rgba(243,239,228,0.05)";
  c.fill();
  c.stroke();
  c.restore();
  return { w, h, bottom: by + 18 * s };
}

/** 건물 한 채: 창 격자(옅게) + 불 켜진 창 하나(win). */
function building01(g, x, gy, w, h, a, win) {
  if (a <= 0.01) return;
  D.rect(g, x - w / 2, gy - h, w, h, { color: "rgba(243,239,228,0.02)", stroke: C_.ink3, sw: 1.4, r: 4, alpha: a });
  const cols = 3;
  const rows = Math.max(3, Math.floor(h / 46));
  const cw = (w - 30) / cols;
  const ch = (h - 30) / rows;
  for (let r = 0; r < rows; r++)
    for (let k = 0; k < cols; k++) {
      const wx = x - w / 2 + 15 + k * cw + 5;
      const wy = gy - h + 15 + r * ch + 5;
      const ww = cw - 10;
      const wh = ch - 14;
      if (win && Math.abs(wx + ww / 2 - win.x) < cw * 0.9 && Math.abs(wy + wh / 2 - win.y) < ch * 0.9) continue;
      D.rect(g, wx, wy, ww, wh, { stroke: C_.line2, sw: 1, r: 2, alpha: a });
    }
  if (win) D.rect(g, win.x - win.w / 2, win.y - win.h / 2, win.w, win.h, { color: "rgba(255,194,74,0.06)", stroke: C_.amber, sw: 1.2, r: 4, alpha: a * 0.7 });
}

/** 알약 반너비(글씨 최소 13px까지 반영). */
function pillHalf01(g, s0, text) {
  const s = s0 * (g.m ? 0.82 : 1);
  const c = g.ctx;
  c.save();
  D.font(g, 15 * s, 700, MONO);
  const tw = c.measureText(text ?? `${ROW.date}  ${ROW.menu}  ${ROW.won}`).width;
  c.restore();
  return (tw + 34 * s) / 2;
}

/** 약속 카드: 양 끝이 똑같이 들고 있는 규칙 한 장(줄 세 개 + 맞춤 점). */
function rule01(g, x, y, s, a) {
  if (a <= 0.01) return;
  const w = 34 * s;
  const h = 42 * s;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: "rgba(196,155,255,0.10)", stroke: C_.router, sw: 1.5, r: 5 * s, alpha: a, glow: 12 });
  for (let i = 0; i < 3; i++) D.line(g, x - w / 2 + 7 * s, y - h / 2 + 11 * s + i * 9 * s, x + w / 2 - 7 * s - (i === 2 ? 8 * s : 0), y - h / 2 + 11 * s + i * 9 * s, { color: C_.router, w: 1.6, alpha: a });
}

scene({
  id: "s01",
  len: 330,
  ...T("s01", [0, 0.33, 0.64]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay01(g);
    const z1 = E.inOut(seg(p, 0.03, 0.3)); // 노트북 → 건물 두 채
    const z2 = E.inOut(seg(p, 0.36, 0.55)); // 곧은 땅 → 지구 곡선
    const bk = E.stamp(seg(p, 0.55, 0.61)); // 국경 · 「다른 나라」
    const rk = E.out(seg(p, 0.67, 0.78)); // 길이 가운데서 양 끝으로
    const ck = E.stamp(seg(p, 0.78, 0.82)); // 약속 카드
    const tk = E.inOut(seg(p, 0.82, 0.93)); // 주문 한 줄이 건넌다
    const nk = E.stamp(seg(p, 0.93, 0.975)); // 「네트워크」

    /* 노트북 자리: A(크게) → B(왼쪽 건물 창) → C(곡선 위 작은 점) */
    const winL = { x: L.bL.x, y: L.gy - L.bL.h * L.bL.wy };
    const yC = (x) => ground01(L, x, 1) - (m ? 22 : 30);
    const lapB = [winL.x, winL.y];
    const lapC = [L.lx, yC(L.lx)];
    const lap = z2 > 0 ? [lerp(lapB[0], lapC[0], z2), lerp(ground01(L, L.bL.x, 0) - L.bL.h * L.bL.wy, lapC[1], z2)] : [lerp(L.A.x, lapB[0], z1), lerp(L.A.y, lapB[1], z1)];
    const ls = z2 > 0 ? lerp(L.sB, L.sC, z2) : lerp(L.A.s, L.sB, z1);

    /* 땅: B에서 그려지고, C에서 휜다 */
    const gA = E.reveal(seg(p, 0.12, 0.3));
    if (gA > 0.01) {
      const pts = [];
      const n = 48;
      for (let i = 0; i <= n; i++) {
        const x = G.x + (G.w * i) / n;
        pts.push([x, ground01(L, x, z2)]);
      }
      D.poly(g, pts, 1, { color: C_.ink3, w: 1.4, alpha: gA * (1 - 0.55 * z2) });
      // 땅 · 바다(C): 땅은 굵게, 바다는 물결
      if (z2 > 0.01) {
        const land = (x0, x1) => {
          const q = [];
          for (let i = 0; i <= 24; i++) {
            const x = lerp(x0, x1, i / 24);
            q.push([x, ground01(L, x, z2)]);
          }
          D.poly(g, q, 1, { color: C_.ink2, w: m ? 4 : 5, alpha: z2 * 0.55 });
        };
        land(G.x, L.sea[0]);
        land(L.sea[1], G.x + G.w);
        const q = [];
        for (let i = 0; i <= 40; i++) {
          const x = lerp(L.sea[0], L.sea[1], i / 40);
          q.push([x, ground01(L, x, z2) + 4 + Math.sin(i * 1.3) * 2.2]);
        }
        D.poly(g, q, 1, { color: "#7aa8ff", w: 1.6, alpha: z2 * 0.8 });
        // 땅 아래: 지구 안쪽 옅은 위도선
        for (let j = 1; j <= 3; j++) {
          const pts2 = [];
          for (let i = 0; i <= n; i++) {
            const x = G.x + (G.w * i) / n;
            pts2.push([x, ground01(L, x, z2) + j * (m ? 34 : 44)]);
          }
          D.poly(g, pts2, 1, { color: C_.line2, w: 1, alpha: z2 * 0.5, dash: [2, 8] });
        }
      }
      // 국경: 바다 건너 첫 땅에 점선이 찍힌다
      if (bk > 0.01) {
        const bx = L.sea[1] + (m ? 8 : 14);
        const by = ground01(L, bx, z2);
        D.line(g, bx, by - (m ? 26 : 34) * clamp(bk), bx, by + (m ? 26 : 34) * clamp(bk), { color: C_.ink2, w: 1.6, dash: [4, 4] });
        const tx = m ? G.x + G.w * 0.74 : G.x + G.w * 0.72;
        D.text(g, "다른 나라", tx, ground01(L, tx, z2) + (m ? 96 : 52), { px: (m ? 16 : 20) * (0.8 + 0.2 * clamp(bk)), w: 800, color: C_.ink, align: "center", alpha: clamp(bk * 1.6) });
      }
    }

    /* 건물 두 채: 노트북이 작아지며 왼쪽 건물이 둘레에 그려지고, 오른쪽 건물이 들어온다. C에서 작아지며 사라진다 */
    const bA = E.reveal(seg(p, 0.1, 0.28)) * (1 - E.out(seg(p, 0.36, 0.5)));
    const bs = lerp(1, 0.35, z2);
    const lw = L.sB * 330 + 26;
    const lh = L.sB * 206 + 34;
    building01(g, L.bL.x, L.gy, L.bL.w * bs, L.bL.h * bs, bA, { x: winL.x, y: winL.y, w: lw, h: lh });
    const slideR = (1 - z1) * (G.w * 0.4);
    const winR = { x: L.bR.x + slideR, y: L.gy - L.bR.h * L.bR.wy };
    building01(g, winR.x, L.gy, L.bR.w * bs, L.bR.h * bs, bA, { x: winR.x, y: winR.y, w: L.host.B[0] + 26, h: L.host.B[1] + 26 });
    if (bA > 0.01 && z2 < 0.5) D.text(g, "다른 건물", winR.x, L.gy + (m ? 30 : 36), { px: m ? 16 : 19, w: 800, color: C_.ink, align: "center", alpha: bA * (1 - z2 * 2) });

    /* 서버(API): A에서는 화면 밖 오른쪽, B에서 맞은편 건물 창, C에서 바다 건너 곡선 위 */
    const srvB = [winR.x, winR.y];
    const srvC = [L.sx, yC(L.sx)];
    const srv = [lerp(srvB[0], srvC[0], z2), lerp(srvB[1], srvC[1], z2)];
    const hw = lerp(L.host.B[0], L.host.C[0], z2);
    const hh = lerp(L.host.B[1], L.host.C[1], z2);
    const sA = clamp(z1 * 1.4 - 0.2);
    const arrived = tk >= 1 ? 1 : 0;
    if (sA > 0.01) W.host(g, srv[0], srv[1], "API", C_.server, { w: hw, h: hh, alpha: sA, glow: 10 + 20 * arrived });

    /* 노트북 */
    const lapBox = laptop01(g, lap[0], lap[1], ls);
    D.text(g, "노트북", lap[0], lapBox.bottom + (m ? 22 : 26) - (1 - z1) * 4, { px: m ? 15 : lerp(18, 16, z1), w: 800, color: C_.client, align: "center" });

    /* 길: 가운데(시선 자리)에서 양 끝으로 깔린다. 라우터 점은 길이 닿으면 켜진다 */
    const lift = m ? 12 : 16;
    const roadY = (x) => ground01(L, x, z2) - lift;
    const gx0 = lapC[0] + (m ? 26 : 40);
    const gx1 = srvC[0] - (m ? 26 : 40);
    if (rk > 0.001) {
      const half0 = (L.cx - gx0) * rk;
      const half1 = (gx1 - L.cx) * rk;
      const pts = [];
      for (let i = 0; i <= 50; i++) {
        const x = lerp(L.cx - half0, L.cx + half1, i / 50);
        pts.push([x, roadY(x)]);
      }
      D.poly(g, pts, 1, { color: C_.router, w: m ? 3 : 4, glow: 16 });
      [0.18, 0.36, 0.64, 0.82].forEach((f) => {
        const x = lerp(gx0, gx1, f);
        const on = x >= L.cx - half0 - 1 && x <= L.cx + half1 + 1;
        if (on) D.dot(g, x, roadY(x), m ? 5 : 7, { color: "#0b0a10", ring: C_.router, ringW: 2.4, glow: 10 });
      });
      const lx2 = lerp(gx0, L.cx, m ? 0.72 : 0.42);
      D.text(g, "길", lx2, roadY(lx2) + (m ? 34 : 44), { px: m ? 16 : 20, w: 800, color: C_.router, align: "center", alpha: clamp((rk - 0.4) / 0.4) });
    }
    /* 약속: 양 끝이 같은 카드를 든다 */
    if (ck > 0.01) {
      const cs = (m ? 0.72 : 1) * (0.7 + 0.3 * clamp(ck));
      const off = m ? -44 : 84;
      const cy0 = m ? 30 : -8;
      rule01(g, lapC[0] - off, lapC[1] + cy0, cs, clamp(ck * 1.5));
      rule01(g, srvC[0] + off, srvC[1] + cy0, cs, clamp(ck * 1.5));
      const rx = srvC[0] + off;
      if (!m) D.text(g, "약속", rx, srvC[1] + cy0 + 50, { px: 20, w: 800, color: C_.router, align: "center", alpha: clamp(ck * 1.5) });
      else D.text(g, "약속", rx, srvC[1] + cy0 + 42, { px: 15, w: 800, color: C_.router, align: "center", alpha: clamp(ck * 1.5) });
    }

    /* 주문 한 줄: A에서는 화면 위, 물러나면 노트북 위에 뜬다. 마지막 박자에서 길을 따라 건너간다 */
    const pS = z2 > 0 ? lerp(L.pill.B, L.pill.C, z2) : lerp(L.pill.A, L.pill.B, z1);
    const lift1 = E.inOut(seg(p, 0.08, 0.26));
    const pillA = [L.A.x, L.A.y - 206 * L.A.s * 0.2];
    const pillB = [lapB[0], winL.y - lh / 2 - (m ? 24 : 32)];
    const pillC = [lapC[0], lapC[1] - (m ? 46 : 62)];
    let px;
    let py;
    if (z2 > 0) {
      px = lerp(pillB[0], pillC[0], z2);
      py = lerp(pillB[1], pillC[1], z2);
    } else {
      px = lerp(pillA[0], pillB[0], lift1);
      py = lerp(pillA[1], pillB[1], lift1);
    }
    if (tk > 0) {
      const x = lerp(lapC[0], srvC[0], tk);
      px = x;
      py = yC(x) - (m ? 46 : 62) - Math.sin(tk * Math.PI) * (m ? 14 : 24);
    }
    // 화면 안쪽으로(알약이 왼쪽 · 오른쪽 끝을 넘지 않게). 모바일은 글씨가 13px 아래로 줄지 않아, 물러나면 짧은 알약(메뉴)으로 바꾼다.
    const short = m ? E.inOut(seg(z2 > 0 ? 1 : z1, 0.45, 0.85)) : 0;
    const half = pillHalf01(g, pS, short > 0.5 ? ROW.menu : null);
    px = clamp(px, G.x + half, G.x + G.w - half);
    if (short < 1) W.row(g, px, py, { s: pS, glow: 24, alpha: 1 - short });
    if (short > 0) W.row(g, px, py, { s: pS, glow: 24, alpha: short, text: ROW.menu });

    /* 네트워크: 길 · 약속을 한데 묶는 이름 */
    if (nk > 0.01) {
      const y = L.ay + (m ? 150 : 112);
      D.text(g, "네트워크", L.cx, y, { px: (m ? 30 : 46) * (0.75 + 0.25 * clamp(nk)), w: 900, color: C_.router, align: "center", alpha: clamp(nk * 1.4), glow: 18 });
      const by = roadY(L.cx) + (m ? 10 : 14);
      D.line(g, gx0, by + 6, gx1, by + 6, { color: C_.router, w: 1, alpha: 0.35 * clamp(nk), dash: [3, 6] });
    }

    /* 시선 자리 */
    g.mark("row", pillA[0], pillA[1]);
    g.mark("far", srvB[0], srvB[1] - L.host.B[1] / 2 - 8);
    g.mark("road", L.cx, roadY(L.cx) - 6);
  },
});
