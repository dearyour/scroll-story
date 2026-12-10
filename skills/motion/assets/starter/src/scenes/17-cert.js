/* s17 인증서 — 똑같이 생긴 가짜 서버가 아래에서 올라와 길 한가운데 끼어들고, 자물쇠도 노트북 쪽으로 옮겨 채워져요. 노트북 위에 물음표가 떠요.
   진짜 서버의 인증서 카드(이름 order.example.com)에 기관 도장이 위에서 내려와 쾅 찍히고(충격 고리), 카드가 노트북 앞으로 미끄러져 와요.
   노트북이 카드를 훑어 이름 · 서명에 ✓를 찍고, 가짜가 내민 카드는 도장이 기관 것이 아니라 서명에 빨간 ✕ → 노트북과 가짜 사이 연결이 끊어져 떨어지고,
   노트북과 진짜 서버가 바로 이어져요. 위는 길, 가운데는 카드, 아래 띠는 글 자리예요. */
const AT = [0, 0.33, 0.64];
const NAME = "order.example.com";

function lay(g) {
  const { G, m } = g;
  if (m) {
    const Y = G.y + 150;
    const cy = Y + 158;
    return {
      m,
      Y,
      N: G.x + 40,
      R: G.x + G.w - 40,
      F: G.x + G.w * 0.5,
      Fy0: Y + 168,
      sink: 34,
      hw: 72,
      hh: 50,
      seal: [G.x + G.w - 64, G.y + 40],
      C1: [G.x + G.w - 80, cy],
      CR: [G.x + 80, cy],
      CF: [G.x + G.w - 80, cy],
      cw: 156,
      ch: 112,
    };
  }
  const Y = G.y + G.h * 0.255;
  const cy = Y + 182;
  const CR = [G.x + 262, cy];
  return {
    m,
    Y,
    N: G.x + 92,
    R: G.x + G.w - 92,
    F: G.x + G.w * 0.52,
    Fy0: Y + 210,
    sink: 56,
    hw: 130,
    hh: 74,
    seal: [G.x + G.w * 0.79, G.y + 40],
    C1: [G.x + G.w * 0.79, cy],
    CR,
    CF: [CR[0] + 360, cy],
    cw: 320,
    ch: 160,
  };
}

/** 자물쇠(잠김). */
function padlock(g, x, y, a, s = 1) {
  const bw = 20 * s;
  const bh = 16 * s;
  const r = 6.5 * s;
  const c = g.ctx;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = C_.lock;
  c.lineWidth = 2.4 * s;
  c.shadowColor = C_.lock;
  c.shadowBlur = 10;
  c.beginPath();
  c.moveTo(x - r, y - bh / 2 + 1);
  c.lineTo(x - r, y - bh / 2 - r);
  c.arc(x, y - bh / 2 - r, r, Math.PI, 0);
  c.lineTo(x + r, y - bh / 2 + 1);
  c.stroke();
  c.restore();
  D.rect(g, x - bw / 2, y - bh / 2, bw, bh, { color: C_.lock, r: 3 * s, alpha: a, glow: 12 });
  D.dot(g, x, y + 1, 2 * s, { color: "#2a1a00", alpha: a });
}
/** 도장. 진짜(기관): 두 겹 고리 + 「기관」. 가짜: 삐뚤어진 빨간 점선 고리 + 낙서. */
function seal(g, x, y, r, a, fake) {
  if (a <= 0.01) return;
  if (!fake) {
    D.dot(g, x, y, r, { color: "rgba(255,194,74,0.14)", ring: C_.lock, ringW: 2.6, alpha: a, glow: 14 });
    D.dot(g, x, y, r * 0.72, { fill: false, ring: C_.lock, ringW: 1.4, alpha: a });
    D.text(g, "기관", x, y + 5, { px: 13, w: 900, color: C_.lock, align: "center", alpha: a });
    return;
  }
  const c = g.ctx;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = C_.bad;
  c.lineWidth = 2;
  c.setLineDash([4, 4]);
  c.beginPath();
  c.ellipse(x + 2, y - 1, r * 1.05, r * 0.82, -0.35, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(x - r * 0.55, y + 3);
  c.bezierCurveTo(x - r * 0.2, y - r * 0.6, x + r * 0.1, y + r * 0.6, x + r * 0.5, y - 4);
  c.stroke();
  c.restore();
}
const tick = (g, x, y, s, a, col = C_.server) => D.poly(g, [[x - 7 * s, y], [x - 2 * s, y + 6 * s], [x + 8 * s, y - 7 * s]], 1, { color: col, w: 3 * s, alpha: a, glow: 10 });
const cross = (g, x, y, s, a, w = 3) => {
  D.line(g, x - 8 * s, y - 8 * s, x + 8 * s, y + 8 * s, { color: C_.bad, w: w * s, alpha: a, glow: 12 });
  D.line(g, x + 8 * s, y - 8 * s, x - 8 * s, y + 8 * s, { color: C_.bad, w: w * s, alpha: a, glow: 12 });
};

/** 인증서 카드. (cx, cy) = 가운데. o.stamp = 진짜 도장이 찍힌 정도(0..1), o.fake = 가짜 도장, o.scan = 훑는 막대 위치(0..1),
    o.okName · o.okSeal = ✓(0..1), o.badSeal = 서명 ✕(0..1). 돌려주는 값: 도장 자리. */
function card(g, L, cx, cy, o = {}) {
  const { m } = L;
  const k = o.s ?? 1;
  const w = L.cw * k;
  const h = L.ch * k;
  const a = o.alpha ?? 1;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const edge = o.fake ? C_.bad : C_.lock;
  D.rect(g, x, y, w, h, { color: "#0d0c0a", r: 12, alpha: a });
  D.rect(g, x, y, w, h, { color: o.fake ? "rgba(255,90,110,0.06)" : "rgba(255,194,74,0.07)", stroke: edge, sw: 1.8, r: 12, alpha: a, glow: 12 });
  if (k < 0.85) return [cx, cy];
  const pad = m ? 10 : 18;
  D.text(g, "인증서", x + pad, y + (m ? 21 : 33), { px: m ? 14 : 20, w: 900, color: C_.lock, alpha: a });
  // 이름 줄
  D.text(g, "이름", x + pad, y + (m ? 42 : 62), { px: m ? 13 : 15, w: 700, color: C_.ink3, alpha: a });
  D.text(g, NAME, x + pad, y + (m ? 60 : 90), { px: m ? 13 : 18, w: 700, fam: "mono", color: C_.ink, alpha: a });
  // 서명 줄: 이름표 바로 옆에 도장 자리
  const sr = m ? 13 : 20;
  const ly = y + (m ? 92 : 135);
  D.text(g, "서명", x + pad, ly, { px: m ? 13 : 15, w: 700, color: C_.ink3, alpha: a });
  const sx = x + pad + (m ? 46 : 68);
  const sy = ly - (m ? 5 : 6);
  if (o.fake) seal(g, sx, sy, sr, a, true);
  else {
    D.dot(g, sx, sy, sr, { fill: false, ring: C_.line2, ringW: 1.3, alpha: a });
    if (o.stamp > 0) seal(g, sx, sy, sr, a * o.stamp, false);
  }
  // 훑는 막대
  if (o.scan > 0 && o.scan < 1) {
    const bx = x + w * o.scan;
    D.line(g, bx, y + 4, bx, y + h - 4, { color: C_.ink, w: 2.4, alpha: 0.9 * a, glow: 16 });
  }
  // 표시: 줄 끝 오른쪽 칸
  const mx = x + w - (m ? 14 : 26);
  const ts = m ? 0.85 : 1.35;
  if (o.okName > 0) tick(g, mx, y + (m ? 40 : 62), ts, Math.min(1, o.okName * 2) * a);
  if (o.okSeal > 0) tick(g, mx, sy, ts, Math.min(1, o.okSeal * 2) * a);
  if (o.badSeal > 0) cross(g, mx, sy, ts, Math.min(1, o.badSeal * 2) * a);
  return [sx, sy];
}

scene({
  id: "s17",
  len: 360,
  ...T("s17", AT, [0.3, 0.32, 0.36]),
  draw(g, p) {
    const L = lay(g);
    const { m, Y } = L;
    const rd = Engine.reduce;

    // ── 진행 ──
    // 박자 1: 가짜가 올라와 끼어든다 → 자물쇠가 노트북 쪽으로 → 물음표
    const rise = E.inOut(seg(p, 0.02, 0.2));
    const lockMv = E.inOut(seg(p, 0.2, 0.25));
    const qk = seg(p, 0.25, 0.3);
    // 박자 2: 기관 도장이 내려와 찍힌다 → 카드가 노트북 앞으로
    const stampGo = E.inOut(seg(p, 0.35, 0.44));
    const press = seg(p, 0.44, 0.48);
    const slide = E.inOut(seg(p, 0.49, 0.61));
    // 박자 3: 진짜 카드 훑기(✓ ✓) → 가짜 카드(서명 ✕) → 연결 끊기 → 진짜와 잇기
    const scanR = seg(p, 0.66, 0.74);
    const fOut = E.inOut(seg(p, 0.745, 0.8));
    const scanF = seg(p, 0.8, 0.87);
    const cut = seg(p, 0.875, 0.92);
    const join = E.inOut(seg(p, 0.915, 0.975));

    const N = [L.N, Y];
    const R = [L.R, Y];
    const Fp = [L.F, lerp(L.Fy0, Y, rise) + (cut > 0 ? L.sink * E.inOut(cut) : 0)];
    const landed = rise >= 1;

    // ── 길 ──
    const lw = m ? 2 : 2.6;
    if (!landed) {
      D.line(g, ...N, ...R, { color: C_.router, w: lw, alpha: 0.8, glow: 6 });
    } else {
      // 노트북 — 가짜: 끊길 때 가운데에서 갈라져 양쪽으로 늘어진다
      const mid = [(N[0] + L.F) / 2, Y];
      if (cut <= 0) D.line(g, ...N, L.F, Y, { color: C_.router, w: lw, alpha: 0.85, glow: 6 });
      else {
        const k = E.out(cut);
        const fa = 1 - 0.55 * seg(cut, 0.4, 1);
        const dl = (m ? 26 : 46) * k;
        D.line(g, ...N, mid[0] - 8 * k, mid[1] + dl, { color: C_.router, w: lw, alpha: 0.8 * fa });
        D.line(g, Fp[0], Fp[1], mid[0] + 8 * k, mid[1] + dl, { color: C_.router, w: lw, alpha: 0.8 * fa });
      }
      // 가짜 — 진짜: 가짜가 몰래 넘겨주는 길(점선)
      D.line(g, Fp[0], Fp[1], ...R, { color: C_.router, w: 1.4, dash: [4, 6], alpha: 0.5 * (1 - seg(cut, 0, 0.6)) });
    }
    // 노트북 — 진짜: 끊은 뒤 바로 잇는다
    if (join > 0) D.line(g, N[0], Y, lerp(N[0], R[0], join), Y, { color: C_.lock, w: lw + 0.6, alpha: 0.95, glow: 14 });

    // 자물쇠: 노트북—진짜 가운데 → 노트북—가짜 가운데 → (끊기면 떨어짐) → 노트북—진짜 가운데
    const lkA = [(N[0] + R[0]) / 2, Y];
    const lkB = [(N[0] + L.F) / 2, Y];
    const ls = m ? 0.85 : 1.15;
    if (cut <= 0) {
      const lx = lerp(lkA[0], lkB[0], lockMv);
      padlock(g, lx, Y - (m ? 0 : 0), 1, ls);
      if (!m) D.text(g, "자물쇠", lx, Y - 28, { px: 13, w: 800, color: C_.lock, align: "center", alpha: 1 - seg(p, 0.33, 0.36) });
    } else {
      padlock(g, lkB[0], Y + (m ? 40 : 70) * E.inOut(cut), 1 - seg(cut, 0.3, 0.9), ls);
      if (join > 0.6) padlock(g, lkA[0], Y, seg(join, 0.6, 1), ls);
    }
    // 끊김 ✕
    if (cut > 0) {
      const st = E.stamp(cut);
      const dl = (m ? 26 : 46) * E.out(cut);
      cross(g, lkB[0], Y + dl + (m ? 14 : 20), (m ? 1.1 : 1.6) * (0.7 + 0.3 * st), Math.min(1, cut * 2), 3.5);
    }

    // ── 컴퓨터 ──
    W.host(g, ...N, "노트북", C_.client, { w: L.hw, h: L.hh });
    W.host(g, ...R, "서버", C_.server, { w: L.hw, h: L.hh, addr: m ? undefined : NAME, glow: join > 0.9 ? 16 : 0 });
    const fA = 1 - 0.75 * seg(cut, 0.2, 1);
    W.host(g, ...Fp, "서버", C_.server, { w: L.hw, h: L.hh, addr: m ? undefined : NAME, alpha: fA });
    // 진짜 · 가짜 꼬리표(읽는 사람에게만)
    const tagY = (y) => y - L.hh / 2 - (m ? 10 : 14);
    D.text(g, "진짜", R[0], tagY(Y), { px: m ? 13 : 15, w: 900, color: C_.server, align: "center" });
    D.text(g, "가짜", Fp[0], tagY(Fp[1]), { px: m ? 13 : 15, w: 900, color: C_.bad, align: "center", alpha: fA });
    // 노트북의 물음표
    const qa = qk * (1 - seg(scanR, 0.75, 1));
    if (qa > 0.01) {
      const st = E.stamp(qk);
      D.text(g, "?", N[0] + (m ? 0 : 0), tagY(Y) - (m ? 2 : 4), { px: (m ? 22 : 30) * (0.7 + 0.3 * st), w: 900, color: C_.ink, align: "center", alpha: Math.min(1, qa * 2) });
    }

    // ── 기관(박자 2부터) ──
    if (p >= AT[1]) {
      const [gx, gy] = L.seal;
      const ga = 1 - 0.6 * seg(p, 0.62, 0.66);
      const gr = m ? 18 : 28;
      seal(g, gx, gy, gr, ga, false);
      // 모바일은 오른쪽에 자리가 없어 이름을 도장 왼쪽에 둔다
      D.text(g, "믿을 만한 기관", m ? gx - gr - 8 : gx + gr + 12, gy + 5, { px: m ? 13 : 15, w: 800, color: C_.lock, alpha: ga, align: m ? "right" : "left" });
    }

    // ── 진짜 카드: 박자 2 시작에 진짜 서버 밑에 나와 있다 → 도장 → 노트북 앞으로 ──
    if (p >= AT[1]) {
      const cx = lerp(L.C1[0], L.CR[0], slide);
      const cyy = L.C1[1] - Math.sin(slide * Math.PI) * (m ? 20 : 34);
      // 카드와 진짜 서버를 잇는 가는 끈(카드가 떠나면 걷힌다)
      const tether = 1 - seg(slide, 0, 0.4);
      if (tether > 0.01) D.line(g, R[0], Y + L.hh / 2 + (m ? 4 : 44), cx + (m ? 30 : 60), cyy - L.ch / 2, { color: C_.server, w: 1.2, dash: [3, 5], alpha: 0.6 * tether });
      const stamped = press > 0 ? 1 : 0;
      const ok1 = seg(scanR, 0.3, 0.45);
      const ok2 = seg(scanR, 0.7, 0.85);
      const [sx, sy] = card(g, L, cx, cyy, { stamp: stamped, scan: scanR, okName: ok1, okSeal: ok2 });
      // 도장이 기관에서 내려와 쾅
      if (stampGo > 0 && press < 1) {
        const [gx, gy] = L.seal;
        const x = lerp(gx, sx, stampGo);
        const y = lerp(gy, sy, stampGo) - Math.sin(stampGo * Math.PI) * (m ? 20 : 40);
        const r = (m ? 13 : 20) * (1 + 0.35 * (1 - stampGo));
        seal(g, x, y, r, 1, false);
      }
      if (press > 0 && press < 1 && !rd) {
        D.dot(g, sx, sy, (m ? 13 : 20) + press * (m ? 46 : 90), { fill: false, ring: C_.lock, ringW: 3.5 * (1 - press), alpha: 1 - press, glow: 14 });
      }
    }

    // ── 가짜 카드(박자 3): 가짜 서버에서 나와 진짜 카드 옆에 선다 → 서명 ✕ ──
    if (fOut > 0) {
      const cx = lerp(Fp[0], L.CF[0], fOut);
      const cyy = lerp(Fp[1] + L.hh / 2, L.CF[1], fOut);
      const s = lerp(0.3, 1, fOut);
      const okN = seg(scanF, 0.3, 0.45);
      const bad = seg(scanF, 0.7, 0.85);
      card(g, L, cx, cyy, { fake: true, s, alpha: Math.min(1, fOut * 3), scan: scanF, okName: okN, badSeal: bad });
      if (bad > 0 && bad < 1 && !rd) {
        const w = L.cw + 20 * bad;
        const h = L.ch + 20 * bad;
        D.rect(g, cx - w / 2, cyy - h / 2, w, h, { stroke: C_.bad, sw: 3 * (1 - bad), r: 16, alpha: 1 - bad, glow: 18 });
      }
    }

    // ── 시선 자리 ──
    // 동작 줄이기는 완성 그림 기준: 끼어든 가짜, 노트북 앞에 온 카드
    g.mark("fake", L.F, rd ? Y : L.Fy0);
    g.mark("cert", ...(rd ? [L.CR[0] + L.cw / 2 - 8, L.CR[1]] : L.C1));
    g.mark("check", ...L.CR);
  },
});
