/* s06 패킷 — 주문 한 줄은 패킷 하나에 쏙 실려요. 옆의 큰 파일은 금이 2 · 4 · 8 · 16칸으로 번지다가 2천 개 넘는 작은 조각으로
   부서져 한 판을 덮어요(수천 개). 주문 패킷 위에 머리표(보내는 주소 198.51.100.7 · 받는 주소 203.0.113.10)가 찍히고,
   그 물결이 수천 조각 하나하나에 흰 머리표 띠를 남기며 지나가요. 마지막에 주문 패킷이 라우터를 한 칸씩 갈아타며 서버로 가고,
   이어서 조각 더미가 빠져나가며 서로 다른 세 길로 흩어졌다가 같은 서버로 모여요. */
const FROM = "198.51.100.7";
const TO = "203.0.113.10";
// 라우터 그물(데스크톱 기준 u = 가로, v = 세로. 모바일은 뒤집어 쓴다)
const NODES = {
  A: [0.0, 0.22],
  B: [0.0, 0.78],
  C: [0.34, 0.05],
  D: [0.38, 0.5],
  E: [0.34, 0.95],
  F: [0.7, 0.24],
  N: [0.7, 0.76],
  H: [1.0, 0.5],
};
const EDGES = ["AC", "AD", "BD", "BE", "CF", "DF", "DN", "EN", "FH", "NH", "CD", "DE"];
const ROUTES = [
  ["A", "C", "F", "H"],
  ["A", "D", "N", "H"],
  ["B", "D", "F", "H"],
  ["B", "E", "N", "H"],
];
const NP = 130; // 흘러가는 조각(보이는 것만)
const PART = (() => {
  const r = rng(606);
  return Array.from({ length: NP }, (_, i) => ({ route: 1 + (i % 3), d: r() * 0.55, t: r(), j: r() }));
})();

function lay(g) {
  const { G, m } = g;
  if (m) {
    const HX = G.x + G.w / 2;
    const PY = G.y + 0.29 * G.h;
    const M = { x0: G.x + 0.05 * G.w, x1: G.x + 0.95 * G.w, y0: G.y + 0.63 * G.h, y1: G.y + 0.885 * G.h };
    const node = (k) => [lerp(M.x0, M.x1, NODES[k][1]), lerp(M.y0, M.y1, NODES[k][0])];
    return {
      m,
      HX,
      PY,
      pillS: 1,
      stripH: 44,
      cap: 13,
      val: 14,
      file: { x: HX - 100, y: G.y + 0.45 * G.h - 52, w: 200, h: 104 },
      grid: { x: G.x + 6, y: G.y + 0.37 * G.h, w: G.w - 12, h: 0.19 * G.h, cw: 4.6, ch: 3.8 },
      node,
      S: [HX, G.y + 0.955 * G.h],
      sw: 70,
      sh: 36,
      rw: 34,
      rh: 22,
    };
  }
  const HX = G.x + 0.17 * G.w;
  const PY = G.y + 0.47 * G.h;
  const M = { x0: G.x + 0.45 * G.w, x1: G.x + 0.85 * G.w, y0: G.y + 0.34 * G.h, y1: G.y + 0.94 * G.h };
  const node = (k) => [lerp(M.x0, M.x1, NODES[k][0]), lerp(M.y0, M.y1, NODES[k][1])];
  return {
    m,
    HX,
    PY,
    pillS: 1,
    stripH: 52,
    cap: 15,
    val: 16,
    file: { x: HX - 110, y: G.y + 0.775 * G.h - 75, w: 220, h: 150 },
    grid: { x: HX - 165, y: G.y + 0.58 * G.h, w: 330, h: 0.39 * G.h, cw: 6.6, ch: 5.4 },
    node,
    S: [G.x + 0.94 * G.w, lerp(M.y0, M.y1, 0.5)],
    sw: 100,
    sh: 66,
    rw: 46,
    rh: 30,
  };
}

/** 라우터 한 대(작은 상자 + 두 갈래 화살). */
function router(g, x, y, w, h, o = {}) {
  const a = o.alpha ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: "rgba(8,8,10,0.9)", stroke: C_.router, sw: 1.5, r: 7, alpha: a, glow: o.glow ?? 0 });
  const s = h * 0.22;
  D.line(g, x - w * 0.22, y - s, x + w * 0.22, y - s, { color: C_.router, w: 1.4, alpha: a });
  D.line(g, x - w * 0.22, y + s, x + w * 0.22, y + s, { color: C_.router, w: 1.4, alpha: a });
  D.dot(g, x + w * 0.22, y - s, 2, { color: C_.router, alpha: a });
  D.dot(g, x - w * 0.22, y + s, 2, { color: C_.router, alpha: a });
}
/** 점 배열 위에서 k(0..1) 지점. */
function along(pts, k) {
  let total = 0;
  const L = [];
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    L.push(l);
    total += l;
  }
  let left = total * clamp(k);
  for (let i = 1; i < pts.length; i++) {
    if (left <= L[i - 1]) {
      const f = left / (L[i - 1] || 1);
      return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)];
    }
    left -= L[i - 1];
  }
  return pts[pts.length - 1];
}

scene({
  id: "s06",
  len: 310,
  ...T("s06", [0, 0.34, 0.67], [0.36, null, 0.34]),
  draw(g, p) {
    const L = lay(g);
    const { m, HX, PY } = L;
    const c = g.ctx;

    // ── 박자별 진행 ──
    const wrap = seg(p, 0.03, 0.13); // 주문 한 줄이 패킷에 실림
    const crack = seg(p, 0.13, 0.2); // 큰 파일에 금
    const burst = seg(p, 0.19, 0.3); // 수천 조각으로
    const many = seg(p, 0.27, 0.31);
    const stamp = seg(p, 0.37, 0.47); // 머리표 찍기
    const wave = seg(p, 0.47, 0.64); // 조각마다 머리표
    const t3 = seg(p, 0.69, 0.98); // 길 떠나기
    const meshK = E.out(seg(t3, 0, 0.12));
    const shrink = E.inOut(seg(t3, 0.02, 0.14));
    const hop = seg(t3, 0.14, 0.56);
    const flow = seg(t3, 0.4, 1);

    // ── 패킷 · 머리표 자리 ──
    const s = L.pillS * (m ? 0.82 : 1);
    D.font(g, 15 * s, 700, MONO);
    const pw = c.measureText(`${ROW.date}  ${ROW.menu}  ${ROW.won}`).width + 34 * s;
    const ph = 34 * s;
    const stripTop = PY - ph / 2 - 8 - L.stripH;
    const head = E.out(stamp);
    const frameTop = lerp(PY - ph / 2 - 10, stripTop - 10, head);
    const frame = { x: HX - pw / 2 - 10, y: frameTop, w: pw + 20, h: PY + ph / 2 + 10 - frameTop };
    const heroAt = [HX, PY - (L.stripH * head) / 2];

    g.mark("split", HX, PY);
    g.mark("label", HX, stripTop + L.stripH / 2);
    g.mark("hops", HX, stripTop + L.stripH / 2);

    // ── 그물(박자 1 · 2에서는 옅게 기다린다) ──
    const N = {};
    for (const k of Object.keys(NODES)) N[k] = L.node(k);
    const [sx, sy] = L.S;
    const base = 0.22 + 0.78 * meshK;
    for (const e of EDGES) D.line(g, N[e[0]][0], N[e[0]][1], N[e[1]][0], N[e[1]][1], { color: C_.router, w: 1.2, alpha: 0.28 * base });
    D.line(g, N.H[0], N.H[1], sx, sy, { color: C_.router, w: 1.2, alpha: 0.28 * base });
    // 길이 밝아진다: 주문 패킷의 길은 지나간 만큼, 나머지 세 길은 조각이 흐를 때
    const routePts = (ri, start) => [start, ...ROUTES[ri].map((k) => N[k]), [sx, sy]];
    const heroStart = [HX, PY - L.stripH / 2];
    const gridOut = m ? [HX, L.grid.y + L.grid.h] : [L.grid.x + L.grid.w, L.grid.y + L.grid.h * 0.5];
    for (let ri = 1; ri < 4; ri++) {
      const a = seg(flow, 0.02 + ri * 0.05, 0.3 + ri * 0.05);
      if (a > 0) D.poly(g, routePts(ri, gridOut), a, { color: C_.row, w: m ? 1.6 : 2, alpha: 0.5, glow: 8 });
    }
    // 그물 안 라우터
    const lit = {};
    const heroPts = routePts(0, heroStart);
    const hopSeg = heroPts.length - 1; // 구간 수
    const hk = hop * hopSeg;
    const hi = Math.min(hopSeg - 1, Math.floor(hk));
    const hf = hk - hi;
    // 구간마다 70%는 움직이고 30%는 라우터에서 머문다
    const hPos = hop <= 0 ? heroPts[0] : hop >= 1 ? heroPts[hopSeg] : at(heroPts[hi], heroPts[hi + 1], E.inOut(clamp(hf / 0.7)));
    if (hop > 0) {
      const trail = [...heroPts.slice(0, hi + 1), hPos];
      D.poly(g, trail, 1, { color: C_.row, w: m ? 2.2 : 3, alpha: 0.85, glow: 14 });
      for (let i = 1; i <= hi + (hf >= 0.7 ? 1 : 0) && i < heroPts.length - 1; i++) lit[ROUTES[0][i - 1]] = i === hi + 1 && hf >= 0.7 ? 1 : 0.55;
    }
    for (let ri = 1; ri < 4; ri++) if (seg(flow, 0.02 + ri * 0.05, 0.3 + ri * 0.05) > 0.4) for (const k of ROUTES[ri]) lit[k] = Math.max(lit[k] ?? 0, 0.55);
    for (const k of Object.keys(NODES)) {
      const l = lit[k] ?? 0;
      router(g, N[k][0], N[k][1], L.rw, L.rh, { alpha: 0.35 + 0.65 * Math.max(meshK, l), glow: l > 0.9 ? 22 : l > 0 ? 8 : 0 });
    }
    if (meshK > 0) D.text(g, "라우터", N.A[0], N.A[1] + (m ? -L.rh / 2 - 8 : L.rh / 2 + 20), { px: m ? 14 : 15, w: 800, color: C_.router, align: m ? "center" : "center", alpha: meshK, stroke: 4 });

    // ── 서버 ──
    const got = seg(t3, 0.5, 0.56) + seg(flow, 0.8, 1);
    const sa = 0.4 + 0.6 * meshK;
    D.rect(g, sx - L.sw / 2, sy - L.sh / 2, L.sw, L.sh, { color: "rgba(8,8,10,0.9)", stroke: C_.server, sw: 1.6, r: 10, alpha: sa, glow: 4 + 14 * Math.min(1, got) });
    for (let i = 0; i < 2; i++) D.line(g, sx - L.sw / 2 + 12, sy - L.sh / 2 + 12 + i * 9, sx + L.sw / 2 - 12, sy - L.sh / 2 + 12 + i * 9, { color: C_.server, alpha: 0.35 * sa });
    if (m) {
      D.text(g, "서버", sx - L.sw / 2 - 10, sy + 6, { px: 15, w: 800, color: C_.server, align: "right", alpha: sa });
      D.text(g, TO, sx + L.sw / 2 + 8, sy + 6, { px: 13, w: 700, fam: "mono", color: C_.ink2, align: "left", alpha: sa });
    } else {
      D.text(g, "서버", sx, sy + L.sh / 2 + 22, { px: 16, w: 800, color: C_.server, align: "center", alpha: sa });
      D.text(g, TO, sx, sy + L.sh / 2 + 44, { px: 15, w: 700, fam: "mono", color: C_.ink2, align: "center", alpha: sa });
    }

    // ── 큰 파일 → 수천 조각 ──
    const F0 = L.file;
    const GR = L.grid;
    const cols = Math.floor(GR.w / GR.cw);
    const rows = Math.floor(GR.h / GR.ch);
    const total = cols * rows;
    if (burst < 0.02) {
      // 파일 한 덩어리 + 금(2 · 4 · 8 · 16칸)
      D.rect(g, F0.x, F0.y, F0.w, F0.h, { color: "rgba(255,154,77,0.12)", stroke: C_.ink2, sw: 1.6, r: 6, glow: 0 });
      for (let i = 0; i < 5; i++) D.line(g, F0.x + 18, F0.y + 22 + i * (F0.h - 36) / 4, F0.x + F0.w - 18 - (i === 4 ? F0.w * 0.3 : 0), F0.y + 22 + i * (F0.h - 36) / 4, { color: C_.ink3, w: 2, alpha: 0.6 * (1 - crack) });
      if (crack > 0) {
        const lv = Math.min(4, Math.floor(crack * 4.999));
        for (let l = 0; l <= lv; l++) {
          const n = 2 ** (l + 1);
          const a = l < lv ? 0.75 : clamp(crack * 5 - lv);
          for (let i = 1; i < n; i++) {
            D.line(g, F0.x + (F0.w * i) / n, F0.y, F0.x + (F0.w * i) / n, F0.y + F0.h, { color: C_.row, w: 1, alpha: a * 0.8 });
            D.line(g, F0.x, F0.y + (F0.h * i) / n, F0.x + F0.w, F0.y + (F0.h * i) / n, { color: C_.row, w: 1, alpha: a * 0.8 });
          }
        }
      }
      D.text(g, "큰 파일", F0.x, F0.y - 10, { px: m ? 15 : 16, w: 800, color: C_.ink2 });
    } else {
      // 조각마다: 파일 안 제자리 → 판 위 자리. 가운데에서 먼 조각부터 튀어나간다.
      const drained = Math.floor(E.inOut(seg(flow, 0.05, 0.8)) * total);
      const tw = GR.cw - (m ? 1 : 1.2);
      const th = GR.ch - (m ? 1 : 1.2);
      const waveX = (w) => lerp(-0.25, 1.25, w);
      c.save();
      for (let pass = 0; pass < 2; pass++) {
        c.fillStyle = pass === 0 ? C_.row : C_.ink;
        c.globalAlpha *= pass === 0 ? 0.9 : 1;
        for (let r = 0; r < rows; r++) {
          for (let q = 0; q < cols; q++) {
            // 오른쪽(모바일은 아래쪽) 조각부터 길로 빠져나간다
            const order = m ? (rows - 1 - r) * cols + q : (cols - 1 - q) * rows + r;
            if (order < drained) continue;
            const u = (q + 0.5) / cols;
            const v = (r + 0.5) / rows;
            const dc = Math.hypot(u - 0.5, v - 0.5);
            const k = E.out(clamp((burst - dc * 0.55) / 0.45));
            const x = lerp(F0.x + u * F0.w, GR.x + q * GR.cw, k);
            const y = lerp(F0.y + v * F0.h, GR.y + r * GR.ch, k);
            const sz = lerp(1.25, 1, k);
            if (pass === 0) c.fillRect(x, y, tw * sz, th * sz);
            else {
              // 머리표 띠: 물결이 지나간 조각에만(왼쪽 위 → 오른쪽 아래)
              const wv = waveX(wave) - (u * 0.6 + v * 0.4);
              if (wv > 0) c.fillRect(x, y, Math.max(1, tw * 0.38), th);
            }
          }
        }
        c.globalAlpha = 1;
      }
      c.restore();
      // 물결 앞머리(밝은 띠)
      if (wave > 0 && wave < 1) {
        const wx = waveX(wave);
        const pts = [];
        for (let i = 0; i <= 12; i++) {
          const v = i / 12;
          const u = (wx - v * 0.4) / 0.6;
          if (u >= 0 && u <= 1) pts.push([GR.x + u * GR.w, GR.y + v * GR.h]);
        }
        if (pts.length > 1) D.poly(g, pts, 1, { color: C_.ink, w: 2, alpha: 0.85, glow: 16 });
      }
      // 「수천 개」: 조각 판 한가운데 어두운 이름표(길을 떠나면 사라진다)
      const ma = Math.min(1, many * 2) * (1 - meshK);
      if (ma > 0.01) {
        const st = E.stamp(many);
        const px = (m ? 20 : 28) * (0.7 + 0.3 * st);
        D.font(g, px, 900);
        const lw = c.measureText("수천 개").width + (m ? 24 : 34);
        const lh = px + (m ? 14 : 20);
        const mx = GR.x + GR.w / 2;
        const my = GR.y + GR.h / 2;
        D.rect(g, mx - lw / 2, my - lh / 2, lw, lh, { color: "rgba(8,8,10,0.92)", stroke: C_.row, sw: 1.5, r: lh / 2, alpha: ma, glow: 14 });
        D.text(g, "수천 개", mx, my + px * 0.36, { px, w: 900, color: C_.row, align: "center", alpha: ma });
      }
      if (flow >= 0.8) D.rect(g, GR.x - 3, GR.y - 3, GR.w + 6, GR.h + 6, { stroke: C_.line2, sw: 1, r: 6, dash: [3, 6], alpha: seg(flow, 0.8, 0.9) });
    }

    // ── 흘러가는 조각(세 길로 흩어졌다가 서버에서 모인다) ──
    if (flow > 0 && flow < 1) {
      for (const P of PART) {
        const q = clamp((flow - P.d) / 0.42);
        if (q <= 0 || q >= 1) continue;
        const start = m ? [GR.x + P.t * GR.w, GR.y + GR.h * (0.75 + 0.25 * P.j)] : [GR.x + GR.w * (0.75 + 0.25 * P.j), GR.y + P.t * GR.h];
        const pts = [start, ...ROUTES[P.route].map((k) => N[k]), [sx, sy]];
        const [x, y] = along(pts, E.inOut(q));
        c.save();
        c.fillStyle = C_.row;
        c.globalAlpha *= 0.95 * Math.min(1, q * 6) * Math.min(1, (1 - q) * 8);
        c.fillRect(x - 3, y - 2.2, 6, 4.4);
        c.fillStyle = C_.ink;
        c.fillRect(x - 3, y - 2.2, 2.2, 4.4);
        c.restore();
      }
    }

    // ── 주문 한 줄 → 패킷 하나(박자 1) · 머리표(박자 2) · 길 떠나기(박자 3) ──
    const big = 1 - shrink;
    if (big > 0.01) {
      c.save();
      // 작아지며 길 입구로: 가운데를 기준으로 줄인다
      const sc = lerp(1, m ? 0.25 : 0.2, shrink);
      c.translate(heroAt[0], heroAt[1]);
      c.scale(sc, sc);
      c.translate(-heroAt[0], -heroAt[1]);
      c.globalAlpha *= big > 0.3 ? 1 : big / 0.3;
      // 패킷 틀: 박자 1에서 주문 한 줄을 둘러 그려진다
      const fk = E.inOut(wrap);
      if (fk > 0) {
        const r = frame;
        const pts = [
          [r.x + r.w / 2, r.y],
          [r.x + r.w, r.y],
          [r.x + r.w, r.y + r.h],
          [r.x, r.y + r.h],
          [r.x, r.y],
          [r.x + r.w / 2, r.y],
        ];
        D.rect(g, r.x, r.y, r.w, r.h, { color: "rgba(255,154,77,0.06)", r: 12, alpha: fk });
        D.poly(g, pts, fk, { color: C_.row, w: 2, glow: 14 });
        // 「패킷」 이름표: 데스크톱은 틀 오른쪽, 모바일은 틀 위 오른쪽
        if (m) D.text(g, "패킷", r.x + r.w, r.y - 9, { px: 15, w: 900, color: C_.row, align: "right", alpha: seg(wrap, 0.5, 1) });
        else D.text(g, "패킷", r.x + r.w + 14, PY + 7, { px: 18, w: 900, color: C_.row, alpha: seg(wrap, 0.5, 1) });
      }
      W.row(g, HX, PY, { s: L.pillS, glow: 18 });
      // 머리표 띠: 보내는 주소 · 받는 주소
      if (stamp > 0) {
        const st = E.stamp(stamp);
        const sw = pw;
        const cw = sw / 2;
        const y0 = stripTop;
        const cells = [
          { cap: "보내는 주소", val: FROM, col: C_.router },
          { cap: "받는 주소", val: TO, col: C_.server },
        ];
        cells.forEach((cell, i) => {
          const k = clamp(stamp * 2.2 - i * 0.6);
          if (k <= 0) return;
          const kk = E.stamp(k);
          const x = HX - sw / 2 + i * cw;
          const sc2 = 0.6 + 0.4 * kk;
          const cx = x + cw / 2;
          const cy = y0 + L.stripH / 2;
          c.save();
          c.translate(cx, cy);
          c.scale(sc2, sc2);
          c.translate(-cx, -cy);
          D.rect(g, x + 3, y0, cw - 6, L.stripH, { color: "rgba(8,8,10,0.95)", stroke: C_.ink2, sw: 1.4, r: 8, alpha: Math.min(1, k * 3), glow: 10 * (1 - st) + 4 });
          D.text(g, cell.cap, x + 13, y0 + (m ? 17 : 20), { px: L.cap, w: 800, color: C_.ink3, alpha: Math.min(1, k * 3) });
          D.text(g, cell.val, x + 13, y0 + L.stripH - (m ? 9 : 11), { px: L.val, w: 700, fam: "mono", color: cell.col, alpha: Math.min(1, k * 3) });
          c.restore();
        });
        D.text(g, "머리표", frame.x, frame.y - 9, { px: m ? 15 : 17, w: 900, color: C_.ink, alpha: seg(stamp, 0.5, 1) });
      }
      c.restore();
    }
    // 작아진 주문 패킷이 라우터를 갈아타며 간다
    if (shrink > 0.01) {
      const pos = hop > 0 ? hPos : at(heroAt, heroStart, shrink);
      const arrived = seg(t3, 0.5, 0.56);
      W.packet(g, pos[0], pos[1], { s: m ? 1.05 : 1.3, head: C_.ink, glow: 16, alpha: Math.min(1, shrink * 3) * (1 - arrived) });
    }
  },
});

function at(A, B, k) {
  return [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
}
