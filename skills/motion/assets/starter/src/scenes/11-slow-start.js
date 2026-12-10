/* s11 천천히 시작 — 왕복마다 보내는 조각 묶음이 기둥으로 솟아요: 1 → 2 → 4 → 8. 16개를 보낸 기둥에서 조각 하나가 빨간 연기로 터지면
   다음 기둥이 8로 뚝 떨어지고(빨간 화살), 다시 하나씩 늘다가 또 터지면 또 떨어져요. 기둥 꼭대기를 잇는 호박색 톱니 곡선(「예시」)이 남아요.
   마지막에 그 톱니가 옅어지고, 「악수」 표시마다 1 → 2 → 4에서 끊기는 짧은 톱니가 되풀이되며 낮게 깔려요. */

const WIN11 = [1, 2, 4, 8, 16, 8, 9, 10, 11, 12, 6, 7, 8, 9];
const LOSS11 = { 4: 11, 9: 9 }; // 기둥 번호: 터지는 조각 칸
const NEW11 = [0, 1, 2, 4, 0, 1, 2, 4, 0, 1, 2, 4, 0, 1]; // 매번 새로 맺기(0 = 악수만 하는 왕복)
/** 기둥이 솟는 때: [시작, 끝] */
const BUILD11 = [
  [-1, -0.5],
  [0.04, 0.1],
  [0.11, 0.18],
  [0.19, 0.28],
  [0.34, 0.41],
  [0.455, 0.475],
  [0.49, 0.505],
  [0.51, 0.525],
  [0.53, 0.545],
  [0.548, 0.562],
  [0.588, 0.598],
  [0.6, 0.61],
  [0.612, 0.622],
  [0.624, 0.634],
];

function lay11(g) {
  const { G, m } = g;
  if (m) {
    const ax = G.x + 34;
    const sp = (G.x + G.w - 6 - ax) / 14;
    return { m, ax, sp, yB: G.y + G.h * 0.55, ch: 10, cw: sp * 0.66, x1: G.x + G.w - 4 };
  }
  const ax = G.x + 104;
  const sp = (G.x + G.w - 24 - ax) / 14;
  return { m, ax, sp, yB: G.y + G.h * 0.62, ch: 14, cw: Math.min(52, sp * 0.64), x1: G.x + G.w - 16 };
}

scene({
  id: "s11",
  len: 340,
  ...T("s11", [0, 0.32, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay11(g);
    const { ax, sp, yB, ch, cw } = L;
    const xs = (i) => ax + sp * (i + 0.5);
    const topY = (n) => yB - n * ch;
    const ghost = E.inOut(seg(p, 0.67, 0.71));
    const kNew = seg(p, 0.72, 0.95) * 14;

    // ── 축 ──
    D.line(g, ax, yB, L.x1, yB, { color: C_.line2, w: 1.4 });
    D.line(g, ax, yB, ax, topY(17.5), { color: C_.line2, w: 1.4 });
    D.text(g, "보내는 양", ax - (m ? 20 : 8), topY(17.5) - 10, { px: m ? 13 : 16, w: 800, color: C_.ink2 });
    D.text(g, "왕복 →", L.x1, yB + (m ? 18 : 22), { px: m ? 13 : 15, w: 700, color: C_.ink3, align: "right" });
    // 눈금: 1 · 8 · 16
    for (const v of [1, 8, 16]) {
      D.line(g, ax - 5, topY(v), ax, topY(v), { color: C_.ink3, w: 1.2 });
      D.text(g, String(v), ax - 9, topY(v) + 5, { px: m ? 13 : 14, w: 700, fam: "mono", color: C_.ink3, align: "right" });
    }

    // ── 기둥(조각 묶음) ──
    const built = WIN11.map((n, i) => {
      const [a, b] = BUILD11[i];
      return i === 0 ? 1 : seg(p, a, b);
    });
    const tops = [];
    WIN11.forEach((n, i) => {
      const k = built[i];
      if (k <= 0) return;
      const x = xs(i);
      const shown = k * n;
      const lossC = LOSS11[i];
      for (let c = 0; c < n; c++) {
        const ck = clamp(shown - c);
        if (ck <= 0) break;
        const y = yB - (c + 1) * ch;
        const pop = E.stamp(ck);
        if (c === lossC) {
          // 조각이 길에서 사라진다: 기둥이 다 솟은 뒤 터진다
          const kb = seg(p, BUILD11[i][1], BUILD11[i][1] + 0.035);
          if (kb > 0) {
            const kk = E.out(kb);
            for (let j = 0; j < 9; j++) {
              const h = hash(j * 331 + i * 17);
              const an = ((h % 1000) / 1000) * Math.PI * 2;
              const r = (m ? 14 : 26) * (0.5 + ((h >> 10) % 100) / 200);
              D.dot(g, x + Math.cos(an) * r * kk, y + ch / 2 + Math.sin(an) * r * kk, (m ? 2 : 3) + kk * (m ? 4 : 7), { color: C_.bad, alpha: (1 - kb) * 0.6 * (1 - ghost), glow: 10 });
            }
            D.rect(g, x - cw / 2, y + 1, cw, ch - 2.5, { stroke: C_.bad, sw: 1.3, r: 2, dash: [2, 2], alpha: Math.min(1, kb * 3) * (1 - ghost * 0.7) });
            continue;
          }
        }
        const a = ck * (1 - ghost * 0.78);
        D.rect(g, x - (cw / 2) * pop, y + 1, cw * pop, ch - 2.5, { color: "rgba(255,154,77,0.22)", stroke: C_.row, sw: 1.1, r: 2, alpha: a, glow: ghost > 0.5 ? 0 : 6 });
      }
      if (k >= 1) tops.push([x, topY(n)]);
    });
    // 톱니 곡선(기둥 꼭대기) + 「예시」
    if (tops.length > 1) {
      const pts = [];
      tops.forEach(([x, y], j) => {
        if (j > 0 && y > tops[j - 1][1] + 0.5) pts.push([x - sp * 0.5, tops[j - 1][1]]);
        pts.push([x, y]);
      });
      D.poly(g, pts, 1, { color: C_.amber, w: m ? 2 : 2.6, alpha: 0.9 * (1 - ghost * 0.65), glow: ghost > 0.5 ? 0 : 12 });
      const [ex, ey] = tops[tops.length - 1];
      if (tops.length >= 4) D.text(g, "예시", ex + (m ? 0 : 10), ey - (m ? 10 : 12), { px: m ? 13 : 14, w: 800, color: C_.amber, align: m ? "right" : "left", alpha: 0.85 });
    }
    // 확 줄인다: 떨어지는 빨간 화살
    for (const i of [5, 10]) {
      const kd = E.stamp(seg(p, BUILD11[i][0] - 0.012, BUILD11[i][0] + 0.012));
      if (kd <= 0) continue;
      const xa = xs(i - 1) + sp * 0.5;
      const y0 = topY(WIN11[i - 1]) - 4;
      const y1 = topY(WIN11[i]) - 6;
      D.arrow(g, xa, y0, xa, lerp(y0, y1, Math.min(1, kd)), { color: C_.bad, w: m ? 2.4 : 3.4, head: m ? 9 : 13, alpha: (1 - ghost * 0.7), glow: 14 });
    }

    // ── 매번 새로 맺으면: 악수 → 1 → 2 → 4, 다시 악수 ──
    if (kNew > 0) {
      const newTops = [];
      NEW11.forEach((n, i) => {
        const k = clamp(kNew - i);
        if (k <= 0) return;
        const x = xs(i);
        if (n === 0) {
          // 악수 표시: 짧은 지그재그(SYN · SYN-ACK · ACK)
          const zw = cw * 0.5;
          const zh = m ? 12 : 18;
          const zp = [
            [x - zw, yB - 4],
            [x - zw / 3, yB - 4 - zh],
            [x + zw / 3, yB - 4],
            [x + zw, yB - 4 - zh],
          ];
          D.poly(g, zp, E.out(k), { color: C_.server, w: m ? 1.6 : 2, glow: 10 });
          if (!(m && i === 12)) D.text(g, "악수", x, yB + (m ? 17 : 21), { px: m ? 13 : 14, w: 800, color: C_.server, align: "center", alpha: k });
          newTops.push([x, yB]);
          return;
        }
        for (let c = 0; c < n; c++) {
          const ck = clamp(k * n - c);
          if (ck <= 0) break;
          const pop = E.stamp(ck);
          D.rect(g, x - (cw / 2) * pop, yB - (c + 1) * ch + 1, cw * pop, ch - 2.5, { color: "rgba(243,239,228,0.2)", stroke: C_.ink, sw: 1.2, r: 2, alpha: ck, glow: 8 });
        }
        if (k >= 1) newTops.push([x, topY(n)]);
      });
      if (newTops.length > 1) {
        const pts = [];
        newTops.forEach(([x, y], j) => {
          if (j > 0 && y > newTops[j - 1][1] + 0.5) pts.push([x - sp * 0.5, newTops[j - 1][1]]);
          pts.push([x, y]);
        });
        D.poly(g, pts, 1, { color: C_.ink, w: m ? 1.8 : 2.4, alpha: 0.9, glow: 10 });
      }
      const ka = seg(p, 0.95, 0.98);
      if (ka > 0) {
        const lx = xs(11);
        D.text(g, "매번 새로 맺기", lx, topY(4) - (m ? 12 : 16), { px: m ? 14 : 17, w: 900, color: C_.ink, align: "center", alpha: ka, stroke: 5 });
      }
    }

    g.mark("slow", xs(0), yB - ch / 2);
    g.mark("drop", xs(4), yB - 8);
    g.mark("reuse", xs(0), yB - 10);
  },
});
