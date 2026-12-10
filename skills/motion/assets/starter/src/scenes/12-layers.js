/* s12 봉투 안의 봉투 — 주문 한 줄이 위에서 떨어져 파란 HTTP 요청 봉투에 담기고, 노란 TCP 칼날이 봉투를 낱말 사이에서 잘라
   번호 붙은 조각 셋(TCP 1 · 2 · 3)에 나눠 담아요. 조각마다 보라 IP 머리표 봉투가 위에서 덧씌워지면, 조각은 노트북 속으로
   빨려 들어가 와이파이 물결 → 공유기 → 랜선 펄스로 모양을 바꿔 서버까지 건너가요. 서버 위로 떠오른 조각은 바깥 봉투부터
   한 겹씩 들려 날아가고(보라 → 노랑), 남은 조각이 번호대로 붙어 HTTP 요청이 되살아나면 주문 한 줄이 튀어나와요.
   겹마다 색과 이름: HTTP 요청 파랑 · TCP 노랑 · IP 머리표 보라. 머리 띠가 바깥으로 갈수록 한 줄씩 위에 쌓여요. */
const HC = C_.ram; // HTTP 요청
const TC = C_.disk; // TCP
const IC = C_.router; // IP 머리표 · 공유기
const PILL = `${ROW.date}  ${ROW.menu}  ${ROW.won}`;
const I3 = [0, 1, 2];
const tint = (hex, a) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

/** 배치: 봉투 크기 · 자르는 자리 · 조각 자리 · 보내는 쪽(A) · 받는 쪽(B) · 노트북 · 서버. */
function lay(g) {
  const { G, m } = g;
  const ps = m ? 1.06 : 1.15; // W.row 배율(모바일은 글자가 13px 아래로 줄지 않게)
  const ss = ps * (m ? 0.82 : 1);
  const c = g.ctx;
  c.save();
  D.font(g, 15 * ss, 700, MONO);
  const tw = c.measureText(PILL).width;
  const pre1 = c.measureText(`${ROW.date} `).width;
  const pre2 = c.measureText(`${ROW.date}  ${ROW.menu} `).width;
  c.restore();
  const pw = tw + 34 * ss;
  const ph = 34 * ss;
  const padX = m ? 8 : 24;
  const sh = m ? 20 : 28; // 머리 띠 높이(HTTP · TCP · IP 모두 같은 높이)
  const bp = m ? 14 : 22; // 본문 위아래 여백
  const eW = pw + 2 * padX;
  const eH = sh + 2 * bp + ph;
  const tl = padX + (pw - tw) / 2; // 알약 글 시작
  const cuts = [0, tl + pre1, tl + pre2, eW]; // 낱말 사이 빈칸에서 자른다
  const w = I3.map((i) => cuts[i + 1] - cuts[i]);
  const sx = I3.map((i) => (cuts[i] + cuts[i + 1]) / 2);
  const gp = m ? 5 : 16;
  const pad = m ? clamp((G.w - 2 - eW - 2 * gp) / 12, 2.5, 5) : 8;
  const OW = w.map((v) => v + 4 * pad);
  const T = OW[0] + OW[1] + OW[2] + 2 * gp;
  const band = 3 * sh + 4 * pad + 2 * bp + ph;
  let acc = -T / 2;
  const off = I3.map((i) => {
    const o = acc + OW[i] / 2;
    acc += OW[i] + gp;
    return o;
  });
  const off0 = I3.map((i) => -eW / 2 + sx[i]);
  const hw = m ? 80 : 136;
  const hh = m ? 54 : 86;
  let A;
  let B;
  let hy;
  let hA;
  let hB;
  if (m) {
    const ya = G.y + 150 + band / 2;
    hy = ya + band / 2 + 62;
    A = { x: G.x + G.w / 2, y: ya };
    B = { x: G.x + G.w / 2, y: hy + hh / 2 + 66 + band / 2 };
    hA = { x: G.x + hw / 2 + 4, y: hy };
    hB = { x: G.x + G.w - hw / 2 - 4, y: hy };
  } else {
    const y = G.y + G.h * 0.42;
    const side = Math.max(G.w * 0.25, T / 2 + 4);
    A = { x: G.x + side, y };
    B = { x: G.x + G.w - side, y };
    hy = y + band / 2 + 74;
    hA = { x: A.x, y: hy };
    hB = { x: B.x, y: hy };
  }
  const eTop = (Z) => Z.y - band / 2 + 2 * sh + 2 * pad;
  return { m, ps, ph, padX, sh, bp, eW, eH, cuts, w, sx, gp, pad, T, band, off, off0, A, B, hy, hA, hB, hw, hh, eTop };
}

/** HTTP 요청 봉투(알약 빼고). (x0, y0) = 왼쪽 위. env 0→1 펼쳐짐, seal 0→1 머리 띠. */
function envHTTP(g, L, x0, y0, o = {}) {
  const k = o.env ?? 1;
  if (k <= 0) return;
  const c = g.ctx;
  c.save();
  const cy = y0 + L.eH * 0.62;
  const ky = lerp(0.12, 1, E.out(k));
  c.translate(0, cy);
  c.scale(1, ky);
  c.translate(0, -cy);
  c.globalAlpha *= Math.min(1, k * 1.6);
  D.rect(g, x0, y0, L.eW, L.eH, { color: tint(HC, 0.07), stroke: HC, sw: 1.7, r: 10, glow: o.glow ?? 0 });
  c.restore();
  const s = o.seal ?? 1;
  if (s > 0) {
    D.rect(g, x0 + 1.5, y0 + 1.5, (L.eW - 3) * E.out(s), L.sh - 1.5, { color: tint(HC, 0.26), r: 8 });
    D.text(g, "HTTP 요청", x0 + 12, y0 + L.sh / 2 + 5, { px: g.m ? 13 : 16, w: 800, color: HC, alpha: s });
  }
}

/** 바깥 봉투 한 겹(lv 1 = TCP, 2 = IP). k 0→1 위에서 내려와 씌워짐, out 0→1 들려 날아감. */
function sleeve(g, L, i, X, Y, lv, k, out, col, name) {
  if (k <= 0 || out >= 1) return;
  const { pad, sh, eH } = L;
  const wi = L.w[i];
  const dy = -30 * (1 - E.out(k)) - 52 * E.inOut(out);
  const a = Math.min(1, k * 1.5) * (1 - out);
  const x = X - wi / 2 - lv * pad;
  const y = Y - lv * pad - lv * sh + dy;
  const fw = wi + 2 * lv * pad;
  const fh = eH + 2 * lv * pad + lv * sh;
  D.rect(g, x, y, fw, fh, { stroke: col, sw: 1.7, r: 8 + lv * 2, alpha: a, glow: 8 });
  D.rect(g, x + 1.5, y + 1.5, fw - 3, sh - 1, { color: tint(col, 0.24), r: 6, alpha: a });
  const st = k < 1 ? E.stamp(k) : 1;
  D.text(g, name, X, y + sh / 2 + 5, { px: (g.m ? 13 : 16) * (0.7 + 0.3 * st), w: 800, color: col, align: "center", alpha: a });
}

/** 조각 하나: HTTP 봉투를 잘라 낸 몫 + 자른 자리 + 바깥 봉투들. (X, Y) = 조각 가운데 x, HTTP 봉투 윗변 y. */
function piece(g, L, i, X, Y, o) {
  const c = g.ctx;
  const wi = L.w[i];
  c.save();
  c.globalAlpha *= o.a ?? 1;
  if (o.s != null && o.s !== 1) {
    const oy = Y + L.eH / 2;
    c.translate(X, oy);
    c.scale(o.s, o.s);
    c.translate(-X, -oy);
  }
  c.save();
  c.beginPath();
  c.rect(X - wi / 2, Y - 3, wi, L.eH + 6);
  c.clip();
  const x0 = X - L.sx[i];
  envHTTP(g, L, x0, Y, {});
  W.row(g, x0 + L.eW / 2, Y + L.sh + L.bp + L.ph / 2, { s: L.ps, glow: 10 });
  c.restore();
  if (o.seam > 0) {
    const sy0 = Y - 4;
    const sy1 = Y + L.eH + 4;
    if (i > 0) D.line(g, X - wi / 2, sy0, X - wi / 2, sy1, { color: TC, w: 1.6, dash: [4, 4], alpha: o.seam });
    if (i < 2) D.line(g, X + wi / 2, sy0, X + wi / 2, sy1, { color: TC, w: 1.6, dash: [4, 4], alpha: o.seam });
  }
  sleeve(g, L, i, X, Y, 1, o.tcp ?? 0, o.outT ?? 0, TC, `TCP ${i + 1}`);
  sleeve(g, L, i, X, Y, 2, o.ip ?? 0, o.outI ?? 0, IC, "IP 머리표");
  c.restore();
}

/** 신호 한 덩어리: 공기(와이파이)는 물결, 랜선은 네모 펄스. */
function signal(g, x, y, len, kind, a) {
  const n = 44;
  const pts = [];
  const amp = g.m ? 11 : 18;
  if (kind === "air") {
    for (let j = 0; j <= n; j++) {
      const t = j / n - 0.5;
      const env = Math.exp(-((t * 3.2) ** 2));
      pts.push([x + t * len, y - Math.sin(t * Math.PI * 9 - x * 0.08) * amp * env]);
    }
  } else {
    const bits = [1, 0, 1, 1, 0, 1, 0];
    const step = len / bits.length;
    let px = x - len / 2;
    pts.push([px, y]);
    bits.forEach((b) => {
      const yy = b ? y - amp : y;
      pts.push([px, yy], [px + step, yy]);
      px += step;
    });
    pts.push([px, y]);
  }
  D.poly(g, pts, 1, { color: C_.ink, w: g.m ? 2 : 2.4, glow: 16, alpha: a });
}

scene({
  id: "s12",
  len: 440,
  ...T("s12", [0, 0.22, 0.44, 0.74], [0.3, 0.3, 0.32, 0.32]),
  draw(g, p) {
    const L = lay(g);
    const { m, A, B, eW, eH, sh, pad, ph, off, off0, hy, hA, hB, hw, hh } = L;
    const rd = Engine.reduce;
    const eA = L.eTop(A);
    const eB = L.eTop(B);
    const pillBody = eA + sh + L.bp + ph / 2;
    const pillStart = m || Engine.reduce ? pillBody : eA - 70;

    // ── 시간표 ──
    const envK = seg(p, 0.02, 0.08);
    const dropK = seg(p, 0.07, 0.14);
    const sealK = seg(p, 0.13, 0.19);
    const bladeK = seg(p, 0.24, 0.3);
    const spreadK = E.inOut(seg(p, 0.3, 0.35));
    const tcpK = I3.map((i) => seg(p, 0.345 + i * 0.017, 0.385 + i * 0.017));
    const ipK = I3.map((i) => seg(p, 0.46 + i * 0.016, 0.5 + i * 0.016));
    const txK = I3.map((i) => seg(p, 0.54 + i * 0.03, 0.65 + i * 0.03));
    const peelI = I3.map((i) => seg(p, 0.76 + i * 0.012, 0.8 + i * 0.012));
    const peelT = I3.map((i) => seg(p, 0.82 + i * 0.012, 0.86 + i * 0.012));
    const joinK = E.inOut(seg(p, 0.88, 0.92));
    const healK = seg(p, 0.915, 0.94);
    const popK = seg(p, 0.935, 0.97);

    // ── 바닥: 노트북 ─ 와이파이 ─ 공유기 ─ 랜선 ─ 서버 ──
    const xa = hA.x + hw / 2;
    const xb = hB.x - hw / 2;
    const mx = (xa + xb) / 2;
    const rw = m ? 30 : 42;
    const rh = m ? 18 : 24;
    const medA = p >= 0.44 && p < 0.74 ? 1 : 0.34;
    // 지금 신호가 어디쯤인가(조각마다)
    const sig = I3.map((i) => {
      const t = txK[i];
      return t > 0.2 && t < 0.8 ? lerp(xa, xb, E.inOut((t - 0.2) / 0.6)) : null;
    });
    const near = (x0, x1) => sig.some((x) => x != null && x > x0 && x < x1);
    const airOn = near(xa - 10, mx);
    const routerOn = near(mx - rw, mx + rw);
    for (let j = 0; j < 3; j++) {
      const r = (m ? 9 : 12) + j * (m ? 7 : 10);
      const c = g.ctx;
      c.save();
      c.globalAlpha *= (airOn ? 0.9 : 0.5) * medA * (1 - j * 0.22);
      c.strokeStyle = C_.ink2;
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(xa + 2, hy, r, -0.75, 0.75);
      c.stroke();
      c.restore();
    }
    D.line(g, xa + (m ? 30 : 40), hy, mx - rw / 2 - 4, hy, { color: C_.line2, dash: [2, 7], alpha: medA });
    D.line(g, mx + rw / 2, hy, xb, hy, { color: C_.ink2, w: 2.2, alpha: 0.75 * medA });
    D.rect(g, mx - rw / 2, hy - rh / 2, rw, rh, { color: tint(IC, 0.12), stroke: IC, sw: 1.5, r: 5, alpha: medA, glow: routerOn ? 18 : 0 });
    D.line(g, mx - rw / 4, hy - rh / 2, mx - rw / 4 - 4, hy - rh / 2 - (m ? 8 : 11), { color: IC, w: 1.5, alpha: medA });
    D.line(g, mx + rw / 4, hy - rh / 2, mx + rw / 4 + 4, hy - rh / 2 - (m ? 8 : 11), { color: IC, w: 1.5, alpha: medA });
    const lp = m ? 13 : 14;
    D.text(g, "공유기", mx, hy + rh / 2 + (m ? 16 : 20), { px: lp, w: 700, color: IC, align: "center", alpha: medA });
    D.text(g, "와이파이", (xa + mx) / 2 + (m ? 4 : 6), hy - (m ? 18 : 22), { px: lp, w: 700, color: C_.ink2, align: "center", alpha: medA });
    D.text(g, "랜선", (mx + xb) / 2, hy - (m ? 14 : 18), { px: lp, w: 700, color: C_.ink2, align: "center", alpha: medA });
    // 노트북 · 서버
    const inA = I3.some((i) => txK[i] > 0.02 && txK[i] < 0.22);
    const inB = I3.some((i) => txK[i] > 0.78 && txK[i] < 0.98);
    W.host(g, hA.x, hy, "노트북", C_.client, { w: hw, h: hh, glow: inA ? 22 : 0 });
    W.host(g, hB.x, hy, "서버", C_.server, { w: hw, h: hh, glow: inB ? 22 : 0 });
    D.text(g, "받는 쪽", hB.x, hy + hh / 2 + (m ? 38 : 42), { px: 13, w: 700, color: C_.ink3, align: "center" });

    // ── 박자 1: 주문 한 줄이 HTTP 요청 봉투에 담긴다 ──
    if (bladeK <= 0) {
      envHTTP(g, L, A.x - eW / 2, eA, { env: envK, seal: sealK, glow: 14 * Math.sin(Math.PI * sealK) });
      const dk = m ? 1 : E.inOut(dropK);
      let py = lerp(pillStart, pillBody, dk);
      if (!m && dropK > 0.75 && dropK < 1) py += Math.sin(((dropK - 0.75) / 0.25) * Math.PI) * 6;
      W.row(g, A.x, py, { s: L.ps, glow: 18 });
    }

    // ── 박자 2: TCP 칼날이 낱말 사이를 잘라 조각 셋 → 노란 봉투에 번호 붙여 담기 ──
    const bx = lerp(A.x - eW / 2 - 14, A.x + eW / 2 + 14, E.inOut(bladeK));
    const seamOn = (j) => (bladeK >= 1 ? 1 : clamp((bx - (A.x - eW / 2 + L.cuts[j])) / 12));
    // ── 조각들 ──
    if (bladeK > 0) {
      for (const i of I3) {
        const t = txK[i];
        const seam = Math.max(i > 0 ? seamOn(i) : 0, i < 2 ? seamOn(i + 1) : 0) * (1 - healK);
        if (t <= 0) {
          piece(g, L, i, A.x + lerp(off0[i], off[i], spreadK), eA, { tcp: tcpK[i], ip: ipK[i], seam });
        } else if (t < 0.2) {
          // 노트북 속으로 빨려 들어간다
          const q = E.inOut(t / 0.2);
          const X0 = A.x + off[i];
          const cy = lerp(eA + eH / 2, hy, q);
          piece(g, L, i, lerp(X0, hA.x, q), cy - eH / 2, { tcp: 1, ip: 1, seam, s: lerp(1, 0.1, q), a: 1 - 0.5 * q });
          if (!rd) D.dot(g, lerp(X0, hA.x, q), cy, 4 + 6 * q, { color: C_.ink, glow: 18, alpha: q });
        } else if (t < 0.8) {
          // 신호가 되어 건너간다: 와이파이 물결 → 공유기 → 랜선 펄스
          const x = sig[i];
          signal(g, x, hy, m ? 40 : 76, x < mx ? "air" : "wire", 1);
        } else if (t < 1) {
          // 서버에서 조각으로 다시 솟아오른다
          const q = E.inOut((t - 0.8) / 0.2);
          const X1 = B.x + off[i];
          const cy = lerp(hy, eB + eH / 2, q);
          piece(g, L, i, lerp(hB.x, X1, q), cy - eH / 2, { tcp: 1, ip: 1, seam, s: lerp(0.1, 1, q), a: 0.5 + 0.5 * q });
          if (!rd) D.dot(g, lerp(hB.x, X1, q), cy, 10 - 6 * q, { color: C_.ink, glow: 18, alpha: 1 - q });
        } else if (joinK < 1) {
          // ── 박자 4: 바깥 봉투부터 한 겹씩 벗겨진다 → 조각이 번호대로 붙는다 ──
          piece(g, L, i, B.x + lerp(off[i], off0[i], joinK), eB, { tcp: 1, ip: 1, outI: peelI[i], outT: peelT[i], seam });
        }
      }
      // 칼날
      if (bladeK > 0 && bladeK < 1) {
        D.line(g, bx, eA - 22, bx, eA + eH + 16, { color: TC, w: 3, glow: 22 });
        D.text(g, "TCP", bx, eA - 30, { px: m ? 14 : 16, w: 900, color: TC, align: "center", glow: 10 });
        for (const j of [1, 2]) {
          const cx = A.x - eW / 2 + L.cuts[j];
          const f = (bx - cx) / 30;
          if (!rd && f > 0 && f < 1) {
            for (let s = 0; s < 6; s++) {
              const ang = (s / 6) * Math.PI * 2 + j;
              const r = 6 + 18 * f;
              D.line(g, cx + Math.cos(ang) * r * 0.4, pillBody + Math.sin(ang) * r * 0.4, cx + Math.cos(ang) * r, pillBody + Math.sin(ang) * r, { color: TC, w: 1.5, alpha: 1 - f });
            }
          }
        }
      }
    }

    // ── 박자 4 끝: 다시 붙은 HTTP 요청 → 주문 한 줄이 튀어나온다 ──
    if (joinK >= 1) {
      const x0 = B.x - eW / 2;
      envHTTP(g, L, x0, eB, { glow: 26 * Math.sin(Math.PI * healK) + 6 * popK });
      for (const j of [1, 2]) {
        const cx = x0 + L.cuts[j];
        D.line(g, cx, eB - 4, cx, eB + eH + 4, { color: TC, w: 1.6, dash: [4, 4], alpha: 1 - healK });
      }
      const body = eB + sh + L.bp + ph / 2;
      const top = eB - ph / 2 - (m ? 10 : 14);
      const pk = E.out(popK);
      W.row(g, B.x, lerp(body, top, pk), { s: L.ps, glow: 14 + 22 * popK });
    }

    // ── 시선 자리 ──
    g.mark("http", A.x, pillStart);
    g.mark("tcp", A.x, eA + eH / 2);
    g.mark("ip", rd ? B.x + off[1] : A.x + off[1], rd ? eB - 2 * pad - 1.5 * sh : eA - pad - sh);
    g.mark("unwrap", B.x + off[1], m ? eB + eH * 0.8 : eB - 2 * pad - 1.5 * sh);
  },
});
