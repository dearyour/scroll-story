/* s02 IP 주소 — 화면 가득 컴퓨터 점마다 번호표가 붙어 있고, 그중 API 서버 하나의 번호표 203.0.113.10으로 카메라가 뛰어들어요.
   커진 숫자 네 개가 저마다 0 ~ 255 눈금 다이얼이 되어 차례로 차오르고, 다이얼은 비트 여덟 칸씩으로 접혀 32칸 띠(4바이트)가 돼요.
   마지막에 그 띠가 바이트 네 장으로 오그라들고, 바로 아래로 IPv6 주소 2001:db8::10의 바이트 열여섯 장이 길게 펼쳐져요. */
const IP4 = [203, 0, 113, 10];
const IP4S = "203.0.113.10";
const IP6 = [0x20, 0x01, 0x0d, 0xb8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x10]; // 2001:db8::10 = 16바이트
const bin8 = (v) => v.toString(2).padStart(8, "0");
const FIELD = (() => {
  const r = rng(202);
  return Array.from({ length: 160 }, () => [r(), r(), r()]);
})();

function lay02(g) {
  const { G, m } = g;
  const cx = G.x + G.w / 2;
  if (m) {
    const B = 40;
    const tg = 6;
    const rowW = 4 * B + 3 * tg;
    return {
      m,
      cx,
      field: { x0: G.x + 6, x1: G.x + G.w - 6, y0: G.y + G.h * 0.42, y1: G.y + G.h * 0.97, cols: 6, rows: 9 },
      hi: [1, 0],
      Y: G.y + G.h * 0.43,
      F: 34,
      r: 52,
      dial: (i) => [cx + (i % 2 ? 78 : -78), G.y + G.h * (i < 2 ? 0.36 : 0.56)],
      cs: 15,
      gap: 2,
      sizeY: G.y + G.h * 0.36 - 64,
      B,
      tg,
      x0: cx - rowW / 2,
      y4: G.y + G.h * 0.3,
      tile6: (k) => [cx - rowW / 2 + (k % 4) * (B + tg), G.y + G.h * 0.47 + Math.floor(k / 4) * (B + 12)],
      rowW,
    };
  }
  const S = Math.min(240, G.w / 4.15);
  const B = Math.min(54, (G.w - 40 - 15 * 6) / 16);
  const tg = 6;
  const rowW = 16 * B + 15 * tg;
  return {
    m,
    cx,
    field: { x0: G.x + 10, x1: G.x + G.w - 10, y0: G.y + G.h * 0.38, y1: G.y + G.h * 0.97, cols: 15, rows: 6 },
    hi: [4, 0],
    Y: G.y + G.h * 0.5,
    F: 66,
    r: 72,
    dial: (i) => [cx + (i - 1.5) * S, G.y + G.h * 0.5],
    cs: 24,
    gap: 3,
    sizeY: G.y + G.h * 0.5 + 58,
    B,
    tg,
    x0: cx - rowW / 2,
    y4: G.y + G.h * 0.38,
    tile6: (k) => [cx - rowW / 2 + k * (B + tg), G.y + G.h * 0.64],
    rowW,
  };
}

/** 비트 한 칸(값이 보이는 칸). */
function cell02(g, x, y, s, on, a) {
  D.rect(g, x, y, s, s, { color: on ? C_.server : "rgba(243,239,228,0.05)", stroke: on ? C_.server : C_.line2, sw: 1.2, r: 3, alpha: a, glow: on ? 8 : 0 });
  if (s >= 13) D.text(g, on ? "1" : "0", x + s / 2, y + s / 2 + 1, { px: s * 0.55, w: 800, fam: "mono", color: on ? "#06140f" : C_.ink3, align: "center", base: "middle", alpha: a });
}
/** 바이트 한 장: 비트 8개를 세로 줄무늬로. */
function tile02(g, x, y, B, v, a, col = C_.server) {
  D.rect(g, x, y, B, B, { color: "rgba(243,239,228,0.04)", stroke: col, sw: 1.2, r: 5, alpha: a * 0.8 });
  const sw = B / 8;
  for (let k = 0; k < 8; k++) if ((v >> (7 - k)) & 1) D.rect(g, x + k * sw + sw * 0.18, y + B * 0.14, sw * 0.64, B * 0.72, { color: col, alpha: a * 0.92 });
}
/** 작은 컴퓨터 한 대 + 번호표. */
function pc02(g, x, y, s, a, hot) {
  const w = 18 * s;
  const h = 12 * s;
  D.rect(g, x - w / 2, y - h / 2, w, h, { stroke: hot ? C_.server : C_.ink3, sw: 1.2, r: 2, alpha: a * (hot ? 1 : 0.75), glow: hot ? 10 : 0 });
  D.line(g, x, y + h / 2, x, y + h / 2 + 4 * s, { color: hot ? C_.server : C_.ink3, alpha: a * 0.6 });
  if (!hot) D.rect(g, x + w / 2 + 4 * s, y - h / 2 - 9 * s, 26 * s, 10 * s, { stroke: C_.line2, sw: 1, r: 3 * s, alpha: a });
}
/** 주소 글자열 안에서 i번째 숫자(0..3) · 점(0..2)의 가운데 x. */
function partX02(g, F, cx) {
  const c = g.ctx;
  c.save();
  D.font(g, F, 800, MONO);
  const full = c.measureText(IP4S).width;
  const parts = IP4S.split(".");
  const nums = [];
  const dots = [];
  let pre = "";
  parts.forEach((s, i) => {
    const a = c.measureText(pre).width;
    const b = c.measureText(pre + s).width;
    nums.push(cx - full / 2 + (a + b) / 2);
    pre += s;
    if (i < 3) {
      const d0 = c.measureText(pre).width;
      const d1 = c.measureText(`${pre}.`).width;
      dots.push(cx - full / 2 + (d0 + d1) / 2);
      pre += ".";
    }
  });
  c.restore();
  return { nums, dots, full };
}

scene({
  id: "s02",
  len: 330,
  ...T("s02", [0, 0.33, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay02(g);
    const z = E.inOut(seg(p, 0.03, 0.29)); // 카메라가 번호표 하나로 뛰어든다
    const sp = E.inOut(seg(p, 0.35, 0.41)); // 숫자 네 개가 다이얼 자리로
    const gi = (i) => E.inOut(seg(p, 0.41 + i * 0.038, 0.45 + i * 0.038)); // 다이얼이 차례로 차오른다
    const fk = E.inOut(seg(p, 0.57, 0.625)); // 다이얼 → 비트 여덟 칸
    const lk = E.stamp(seg(p, 0.615, 0.645)); // 4바이트 · 32비트
    const ck = E.inOut(seg(p, 0.68, 0.76)); // 띠 → 바이트 네 장
    const un = seg(p, 0.78, 0.93); // IPv6 바이트 열여섯 장이 펼쳐진다
    const ek = E.stamp(seg(p, 0.93, 0.97)); // 16바이트 · 128비트

    /* 1) 컴퓨터 들판: 점마다 번호표. 하나(API 서버)만 번호가 읽힌다 */
    const Fd = L.field;
    const cw = (Fd.x1 - Fd.x0) / Fd.cols;
    const ch = (Fd.y1 - Fd.y0) / Fd.rows;
    const at = (c, r) => {
      const j = FIELD[(r * Fd.cols + c) % FIELD.length];
      return [Fd.x0 + (c + 0.25 + j[0] * 0.4) * cw, Fd.y0 + (r + 0.3 + j[1] * 0.4) * ch];
    };
    const H = at(L.hi[0], L.hi[1]);
    const tag0 = [H[0] + (m ? 64 : 78), H[1] - (m ? 18 : 20)];
    const fa = 1 - z;
    // 주인공: 주문 한 줄이 이 번호표를 향한다(들판 안, 번호표 아래). 카메라가 뛰어들면 들판과 함께 물러난다.
    const pill = [m ? L.cx : H[0] + 70, H[1] + ch * (m ? 1.05 : 1.15)];
    const pillHW = m ? 136 : 150;
    const underPill = (x, y) => Math.abs(x - pill[0]) < pillHW + 14 && Math.abs(y - pill[1]) < 30;
    if (fa > 0.01) {
      const Z = 1 + 4 * z;
      for (let r = 0; r < Fd.rows; r++)
        for (let c = 0; c < Fd.cols; c++) {
          if (c === L.hi[0] && r === L.hi[1]) continue;
          const [x, y] = at(c, r);
          if (underPill(x, y)) continue;
          const sx = H[0] + (x - H[0]) * Z;
          const sy = H[1] + (y - H[1]) * Z;
          pc02(g, sx, sy, (m ? 1.05 : 1.4) * (1 + z * 1.5), fa ** 1.5, false);
        }
      pc02(g, H[0], H[1], (m ? 1.3 : 1.6) * (1 + z), fa, true);
      D.line(g, H[0] + (m ? 14 : 18), H[1] - 6, tag0[0] - (m ? 52 : 62), tag0[1] + 4, { color: C_.server, alpha: fa * 0.7 });
      const ps = [H[0] + (pill[0] - H[0]) * Z, H[1] + (pill[1] - H[1]) * Z];
      D.line(g, ps[0], ps[1] - 18, tag0[0], tag0[1] + 18, { color: C_.row, alpha: fa * 0.6, dash: [3, 5] });
      W.row(g, ps[0], ps[1], { s: m ? 0.95 : 1, alpha: fa, glow: 14 });
    }

    /* 2) 번호표 → 큰 주소 → 다이얼 · 비트 */
    const big = partX02(g, L.F, L.cx);
    const tagF = lerp(m ? 15 : 17, L.F, z);
    const tagX = lerp(tag0[0], L.cx, z);
    const tagY = lerp(tag0[1], L.Y, z);
    if (sp <= 0) {
      if (z < 0.02) D.rect(g, tagX - (m ? 62 : 74), tagY - (m ? 15 : 17), m ? 124 : 148, m ? 30 : 34, { color: "rgba(95,227,176,0.08)", stroke: C_.server, sw: 1.4, r: 8, glow: 12 });
      D.text(g, IP4S, tagX, tagY, { px: tagF, w: 800, fam: "mono", color: C_.server, align: "center", base: "middle", glow: lerp(6, 22, z) });
      if (z > 0.6) D.text(g, "IP 주소", L.cx, L.Y - L.F * 0.62 - 26, { px: m ? 17 : 22, w: 800, color: C_.ink2, align: "center", alpha: (z - 0.6) / 0.4 });
    } else {
      const Fn = lerp(L.F, m ? 24 : 32, sp);
      const ringA = sp * (1 - fk);
      IP4.forEach((v, i) => {
        const [dx, dy] = L.dial(i);
        const nx = lerp(big.nums[i], dx, sp);
        const ny = lerp(L.Y, dy, sp);
        // 다이얼: 0 → 255 눈금, 값만큼 차오른다
        if (ringA > 0.01) {
          const a0 = Math.PI * 0.75;
          const a1 = Math.PI * 2.25;
          const c = g.ctx;
          c.save();
          c.globalAlpha *= ringA;
          c.lineCap = "round";
          c.lineWidth = m ? 5 : 7;
          c.strokeStyle = "rgba(243,239,228,0.16)";
          c.beginPath();
          c.arc(dx, dy, L.r, a0, a1);
          c.stroke();
          for (let t = 0; t <= 8; t++) {
            const a = lerp(a0, a1, t / 8);
            D.line(g, dx + Math.cos(a) * (L.r + 7), dy + Math.sin(a) * (L.r + 7), dx + Math.cos(a) * (L.r + 12), dy + Math.sin(a) * (L.r + 12), { color: C_.ink3, w: 1.2, alpha: 0.8 });
          }
          const k = gi(i) * (v / 255);
          if (k > 0.002) {
            c.strokeStyle = C_.server;
            c.shadowColor = C_.server;
            c.shadowBlur = 14;
            c.beginPath();
            c.arc(dx, dy, L.r, a0, lerp(a0, a1, k));
            c.stroke();
          }
          c.restore();
          const ah = lerp(a0, a1, k);
          D.dot(g, dx + Math.cos(ah) * L.r, dy + Math.sin(ah) * L.r, m ? 5 : 7, { color: C_.ink, alpha: ringA * clamp(gi(i) * 3), glow: 12 });
          const lr = L.r + (m ? 14 : 20);
          D.text(g, "0", dx + Math.cos(a0) * lr, dy + Math.sin(a0) * lr + (m ? 12 : 14), { px: m ? 14 : 15, w: 700, fam: "mono", color: C_.ink3, align: "center", alpha: ringA });
          D.text(g, "255", dx + Math.cos(a1) * lr, dy + Math.sin(a1) * lr + (m ? 12 : 14), { px: m ? 14 : 15, w: 700, fam: "mono", color: C_.ink3, align: "center", alpha: ringA });
        }
        // 숫자: 다이얼 가운데 → 접히면 비트 띠 위로
        const gw = 8 * L.cs + 7 * L.gap;
        const by = dy - L.cs / 2;
        const ty = lerp(ny, by - (m ? 14 : 20), fk);
        const ta = 1 - clamp(ck * 2.5);
        if (ta > 0.01) D.text(g, String(v), nx, ty, { px: lerp(Fn, m ? 17 : 22, fk), w: 800, fam: "mono", color: C_.server, align: "center", base: "middle", alpha: ta, glow: 10 });
        // 비트 여덟 칸: 가운데에서 양옆으로 펼쳐진다. 띠가 오그라들면 바이트 한 장의 줄무늬가 된다
        if (fk > 0.01) {
          const bits = bin8(v);
          const gx0 = dx - gw / 2;
          for (let j = 0; j < 8; j++) {
            const on = bits[j] === "1";
            const x = lerp(dx - L.cs / 2, gx0 + j * (L.cs + L.gap), fk);
            if (ck <= 0) cell02(g, x, by, L.cs, on, fk);
            else {
              const sw = L.B / 8;
              const tx = L.x0 + i * (L.B + L.tg) + j * sw + sw * 0.18;
              const tyy = L.y4 + L.B * 0.14;
              const rx = lerp(x, tx, ck);
              const ry = lerp(by, tyy, ck);
              const rw = lerp(L.cs, sw * 0.64, ck);
              const rh = lerp(L.cs, L.B * 0.72, ck);
              D.rect(g, rx, ry, rw, rh, { color: on ? C_.server : "rgba(243,239,228,0.06)", stroke: on ? C_.server : C_.line2, sw: 1, r: lerp(3, 1, ck), alpha: on ? 1 : 1 - ck });
            }
          }
        }
      });
      // 점 세 개: 다이얼 사이 → 띠 사이
      const dotA = (1 - ck) * (m ? 1 - sp : 1);
      if (dotA > 0.01)
        big.dots.forEach((x0, i) => {
          const [ax] = L.dial(i);
          const [bx] = L.dial(i + 1);
          const tx = (ax + bx) / 2;
          D.text(g, ".", lerp(x0, tx, sp), lerp(L.Y, L.Y + L.r * 0.35, sp * (1 - fk)), { px: lerp(L.F, m ? 26 : 34, sp), w: 900, fam: "mono", color: C_.server, align: "center", base: "middle", alpha: dotA });
        });
    }
    // 4바이트 · 32비트
    if (lk > 0.01) {
      const la = clamp(lk * 1.5);
      if (ck < 1) {
        const y = m ? L.sizeY : L.sizeY;
        D.text(g, "4바이트 · 32비트", L.cx, y, { px: (m ? 22 : 30) * (0.8 + 0.2 * clamp(lk)), w: 900, color: C_.ink, align: "center", base: "middle", alpha: la * (1 - clamp(ck * 2.5)), glow: 8 });
      }
    }

    /* 3) 바이트 네 장 아래로 IPv6 열여섯 장 */
    if (ck > 0.01) {
      for (let i = 0; i < 4; i++) D.rect(g, L.x0 + i * (L.B + L.tg), L.y4, L.B, L.B, { color: "rgba(243,239,228,0.04)", stroke: C_.server, sw: 1.2, r: 5, alpha: ck * 0.8 });
      const lx = L.x0;
      const na = seg(ck, 0.6, 1);
      D.text(g, IP4S, lx, L.y4 - (m ? 12 : 16), { px: m ? 16 : 20, w: 800, fam: "mono", color: C_.server, alpha: na });
      D.text(g, "4바이트", m ? L.x0 + L.rowW : L.x0 + 4 * (L.B + L.tg) + 8, m ? L.y4 - 12 : L.y4 + L.B / 2 + 7, { px: m ? 16 : 20, w: 800, color: C_.ink, align: m ? "right" : "left", alpha: na });
    }
    if (un > 0) {
      const n = un * 16;
      IP6.forEach((v, k) => {
        const a = clamp(n - k);
        if (a <= 0) return;
        const [x, y] = L.tile6(k);
        tile02(g, x + (1 - a) * (m ? 0 : -14), y + (m ? (1 - a) * -10 : 0), L.B, v, a, C_.ram);
      });
      const [x0, y0] = L.tile6(0);
      D.text(g, "IPv6  2001:db8::10", x0, y0 - (m ? 12 : 16), { px: m ? 16 : 20, w: 800, fam: "mono", color: C_.ram, alpha: clamp(un * 6) });
    }
    if (ek > 0.01) {
      const [x15, y15] = L.tile6(15);
      D.text(g, "16바이트 · 128비트", x15 + L.B, y15 + L.B + (m ? 30 : 38), { px: (m ? 18 : 24) * (0.8 + 0.2 * clamp(ek)), w: 900, color: C_.ram, align: "right", alpha: clamp(ek * 1.5), glow: 8 });
    }

    /* 시선 자리 */
    g.mark("ip", tag0[0], tag0[1]);
    g.mark("four", L.cx, L.Y - L.F * 0.55);
    g.mark("v6", L.cx, L.sizeY);
  },
});
