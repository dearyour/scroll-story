/* s18 로드 밸런서 — 바쁜 API 서버 한 대가 같은 서버 네 대로 갈라져 나오고, 그 앞에 로드 밸런서가 선다.
   줄 선 주문이 하나씩 로드 밸런서로 빨려 들어가면 안의 바늘이 그때 막대가 가장 낮은(한가한) 서버를 가리키고, 주문이 그 길로 날아간다.
   바쁜 서버는 비켜 가고 빈 막대 셋이 차올라 네 막대가 고르게 맞춰진다. 맨 위 서버가 빨갛게 죽으면 그 길이 끊어져 떨어지고,
   주문은 남은 세 대로만 흐른다(세 대가 조금 더 바빠진다). */
const A = [0, 0.34, 0.67];
const N = 4;
const DEAD = 0; // 죽는 서버(맨 위 · 처음부터 있던 서버)
const L0 = [0.88, 0, 0, 0]; // 갈라진 직후 바쁜 정도
const DT = 1 / 16; // 주문 사이 간격(장면 시간)
const TT = 0.17; // 로드 밸런서 → 서버
const BUMP = 0.15; // 주문 하나가 더하는 일
const DRAIN = 1.2; // 서버가 일을 끝내는 빠르기
const SD = 1.14; // 죽는 때(박자 3 초반)

/* 장면 시간 s(0 → 2)에 따른 서버 막대 · 주문 배정. 한 번만 계산해 두고 draw는 읽기만 한다. */
const SIM = (() => {
  const steps = 600;
  const ds = 2 / steps;
  const disp = [];
  for (let k = 0; ; k++) {
    const t = 0.7 * DT + 0.001 + k * DT; // 장면 시간 0에서 맨 앞 주문이 막 펼쳐진 상태
    if (t > 1.95) break;
    disp.push({ t, to: 0 });
  }
  const load = L0.slice();
  const fr = [load.slice()];
  const fly = [];
  let di = 0;
  for (let st = 1; st <= steps; st++) {
    const s = st * ds;
    for (let i = 0; i < N; i++) load[i] *= Math.exp(-DRAIN * ds);
    for (const f of fly)
      if (!f.done && f.arr <= s) {
        f.done = true;
        load[f.to] = Math.min(1, load[f.to] + BUMP);
      }
    if (s >= SD) load[DEAD] = 0;
    while (di < disp.length && disp[di].t <= s) {
      const d = disp[di++];
      let best = 0;
      let bv = 1e9;
      for (let i = 0; i < N; i++) {
        if (i === DEAD && d.t >= SD - TT - 0.02) continue;
        const v = load[i] + fly.filter((f) => !f.done && f.to === i).length * BUMP;
        if (v < bv - 1e-9) {
          bv = v;
          best = i;
        }
      }
      d.to = best;
      fly.push({ arr: d.t + TT, to: best, done: false });
    }
    fr.push(load.slice());
  }
  return { disp, fr, steps };
})();
const loadAt = (s) => {
  const x = clamp(s / 2) * SIM.steps;
  const i = Math.min(SIM.steps - 1, Math.floor(x));
  const f = x - i;
  return SIM.fr[i].map((v, n) => lerp(v, SIM.fr[i + 1][n], f));
};

function lay(g) {
  const { G, m } = g;
  if (m) {
    const tw = 60;
    const th = 112;
    const ty = G.y + G.h * 0.55;
    return {
      m,
      lb: { x: G.x + G.w * 0.62, y: G.y + G.h * 0.36, w: 66, h: 66 },
      sv: [0, 1, 2, 3].map((i) => ({ x: G.x + G.w * (0.125 + i * 0.25) - tw / 2, y: ty, w: tw, h: th })),
    };
  }
  const sw = clamp(G.w * 0.27, 260, 320);
  const sh = 68;
  const sx = G.x + G.w - sw - 84;
  const ys = [0, 1, 2, 3].map((i) => G.y + G.h * (0.35 + i * 0.185));
  return {
    m,
    lb: { x: G.x + G.w * 0.43, y: (ys[0] + ys[3]) / 2, w: 124, h: 210 },
    sv: ys.map((y) => ({ x: sx, y: y - sh / 2, w: sw, h: sh })),
  };
}
const outP = (L) => (L.m ? [L.lb.x, L.lb.y + L.lb.h / 2] : [L.lb.x + L.lb.w / 2, L.lb.y]);
const inP = (L, r) => (L.m ? [r.x + r.w / 2, r.y] : [r.x, r.y + r.h / 2]);
const cub = (a, c1, c2, b, t) => {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1]];
};
/** 로드 밸런서 → 서버 i 길 위의 점(t 0 → 1). */
function laneAt(L, i, t) {
  const a = outP(L);
  const b = inP(L, L.sv[i]);
  const c1 = L.m ? [a[0], a[1] + 50] : [a[0] + 80, a[1]];
  const c2 = L.m ? [b[0], b[1] - 50] : [b[0] - 90, b[1]];
  return cub(a, c1, c2, b, t);
}
const lanePts = (L, i, t0 = 0, t1 = 1, n = 28) => Array.from({ length: n + 1 }, (_, j) => laneAt(L, i, lerp(t0, t1, j / n)));

/** 주문 줄 빈 알약(뒤에 선 주문). */
function pill(g, x, y, w, h, a) {
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: "rgba(255,154,77,0.10)", stroke: C_.row, sw: 1.3, r: h / 2, alpha: a });
}
/** W.row 폭(글자 최소 13px까지 반영). */
function rowW(g, s) {
  const ss = s * (g.m ? 0.82 : 1);
  const c = g.ctx;
  c.save();
  D.font(g, 15 * ss, 700, MONO);
  const tw = c.measureText(`${ROW.date}  ${ROW.menu}  ${ROW.won}`).width;
  c.restore();
  return tw + 34 * ss;
}

/** 서버 한 대. 데스크톱은 가로 판(이름 + 가로 막대), 모바일은 세로 탑(세로 막대 + 아래 이름). */
function server(g, L, r, load, o = {}) {
  const a = o.alpha ?? 1;
  const dead = o.dead ?? 0;
  const col = dead > 0.5 ? C_.bad : C_.server;
  const glow = o.glow ?? 0;
  D.rect(g, r.x, r.y, r.w, r.h, {
    color: dead > 0.5 ? "rgba(255,90,110,0.10)" : "rgba(95,227,176,0.05)",
    stroke: col,
    sw: 1.6 + glow * 1.4,
    r: L.m ? 10 : 12,
    alpha: a,
    glow: 4 + glow * 24 + dead * 18,
  });
  const barCol = load > 0.7 ? C_.amber : C_.server;
  if (L.m) {
    for (let i = 0; i < 2; i++) D.line(g, r.x + 10, r.y + 12 + i * 8, r.x + r.w - 10, r.y + 12 + i * 8, { color: col, alpha: 0.35 * a });
    const tx = r.x + r.w / 2 - 7;
    const ty0 = r.y + 32;
    const th = r.h - 44;
    D.rect(g, tx, ty0, 14, th, { stroke: C_.line2, sw: 1, r: 5, alpha: a });
    if (load > 0.005 && dead < 0.5) D.rect(g, tx, ty0 + th * (1 - load), 14, th * load, { color: barCol, r: 5, alpha: a, glow: 10 });
    D.text(g, "API 서버", r.x + r.w / 2, r.y + r.h + 20, { px: 13, w: 800, color: col, align: "center", alpha: a });
  } else {
    D.text(g, "API 서버", r.x + 20, r.y + r.h / 2 + 7, { px: 19, w: 800, color: col, alpha: a });
    const tx = r.x + r.w * 0.47;
    const tw = r.x + r.w - 20 - tx;
    const ty = r.y + r.h / 2 - 7;
    D.rect(g, tx, ty, tw, 14, { stroke: C_.line2, sw: 1, r: 7, alpha: a });
    if (load > 0.005 && dead < 0.5) D.rect(g, tx, ty, tw * load, 14, { color: barCol, r: 7, alpha: a, glow: 10 });
  }
  if (dead > 0.01) {
    const cx = L.m ? r.x + r.w / 2 : r.x + r.w * 0.47 + (r.w * 0.53 - 18) / 2;
    const cy = r.y + r.h / 2 + (L.m ? 6 : 0);
    const xr = (L.m ? 13 : 16) * dead;
    D.line(g, cx - xr, cy - xr, cx + xr, cy + xr, { color: C_.bad, w: 3, glow: 10 });
    D.line(g, cx - xr, cy + xr, cx + xr, cy - xr, { color: C_.bad, w: 3, glow: 10 });
  }
  // 바쁜 정도 꼬리표: 막대가 낮으면 「한가함」, 높으면 「바쁨」, 죽으면 「죽음」
  const tag = (txt, color, al) => {
    if (al <= 0.01) return;
    if (L.m) D.text(g, txt, r.x + r.w / 2, r.y - 9, { px: 13, w: 800, color, align: "center", alpha: al * a });
    else D.text(g, txt, r.x + r.w + 14, r.y + r.h / 2 + 7, { px: 18, w: 800, color, alpha: al * a });
  };
  if (dead > 0.01) tag("죽음", C_.bad, clamp(dead));
  else if (o.tags !== false) {
    tag("한가함", C_.server, clamp((0.3 - load) / 0.12));
    tag("바쁨", C_.amber, clamp((load - 0.7) / 0.1));
  }
}

scene({
  id: "s18",
  len: 330,
  ...T("s18", A),
  draw(g, p) {
    const { m } = g;
    const rd = Engine.reduce;
    const L = lay(g);
    const { lb, sv } = L;
    const b1 = p >= A[1];
    const b2 = p >= A[2];
    // 장면 시간: 박자 2 = 0 → 1, 박자 3 = 1 → 2
    const s = b2 ? 1 + seg(p, A[2] + 0.02, 0.97) : b1 ? seg(p, A[1] + 0.02, A[2] - 0.03) : 0;
    // 박자 1: 한 대 → 네 대, 그다음 로드 밸런서가 선다
    const cl = seg(p, 0.02, 0.2);
    const lbk = E.reveal(seg(p, 0.215, 0.29));
    const lk = E.inOut(seg(p, 0.25, 0.31));
    const load = b1 ? loadAt(s) : [L0[0], 0, 0, 0];
    const deadK = b2 ? E.stamp(seg(s, SD, SD + 0.06)) : 0;
    const cutK = b2 ? seg(s, SD + 0.05, SD + 0.24) : 0;

    // ── 시선 자리 ──
    const pin0 = m ? [sv[0].x + sv[0].w / 2, sv[0].y + sv[0].h + 4] : [sv[0].x + sv[0].w / 2, sv[0].y];
    g.mark("many", ...pin0);
    g.mark("lb", lb.x, lb.y - lb.h / 2);
    g.mark("down", ...pin0);

    // ── 길: 로드 밸런서 → 서버 네 대 ──
    if (lk > 0) {
      for (let i = 0; i < N; i++) {
        if (i === DEAD && cutK > 0) continue;
        const dim = i === DEAD && deadK > 0.5;
        D.poly(g, lanePts(L, i), lk, { color: dim ? C_.bad : C_.router, w: m ? 1.4 : 1.8, alpha: 0.5 });
      }
      // 죽은 서버 쪽 길: 가운데가 끊어지고 뒤쪽 반은 떨어져 사라진다. 로드 밸런서 쪽에는 짧은 빨간 토막과 ✕만 남는다.
      if (cutK > 0) {
        const ck = E.out(cutK);
        const stubEnd = lerp(0.5, 0.2, ck);
        D.poly(g, lanePts(L, DEAD, 0, stubEnd, 14), 1, { color: C_.bad, w: m ? 1.6 : 2, alpha: 0.85, glow: 8 });
        if (ck < 0.999) {
          const tail = lanePts(L, DEAD, lerp(0.5, 0.62, ck), 1, 16).map(([x, y], j) => [x, y + ck * ck * (m ? 40 : 70) * (0.3 + j / 16)]);
          D.poly(g, tail, 1, { color: C_.bad, w: m ? 1.6 : 2, alpha: 0.85 * (1 - ck) });
        }
        const [xx, xy] = laneAt(L, DEAD, stubEnd + 0.04);
        const xr = (m ? 6 : 8) * clamp(ck * 2);
        D.line(g, xx - xr, xy - xr, xx + xr, xy + xr, { color: C_.bad, w: 2.5, glow: 10 });
        D.line(g, xx - xr, xy + xr, xx + xr, xy - xr, { color: C_.bad, w: 2.5, glow: 10 });
      }
    }

    // ── 서버: 처음엔 한 대(맨 위). 갈라진 서버가 그 자리에서 미끄러져 나와 제자리로 간다 ──
    const glowOf = (i) => {
      if (!b1 || rd) return 0;
      let gl = 0;
      for (const d of SIM.disp) {
        if (d.to !== i) continue;
        const u = s - (d.t + TT);
        if (u >= 0 && u < 0.07) gl = Math.max(gl, 1 - u / 0.07);
      }
      return gl;
    };
    for (let i = N - 1; i >= 0; i--) {
      const r = sv[i];
      if (i === 0) {
        server(g, L, r, load[0], { dead: deadK, glow: glowOf(0) });
        continue;
      }
      const ki = E.out(clamp(cl * 1.55 - (i - 1) * 0.27));
      if (ki <= 0.001) continue;
      const pos = { ...r, x: lerp(sv[0].x, r.x, ki), y: lerp(sv[0].y, r.y, ki) };
      // 미끄러지는 동안 지나온 자리에 옅은 잔상
      if (!rd && ki < 0.999) {
        for (let j = 1; j <= 3; j++) {
          const kj = clamp(ki - j * 0.09);
          D.rect(g, lerp(sv[0].x, r.x, kj), lerp(sv[0].y, r.y, kj), r.w, r.h, { stroke: C_.server, sw: 1, r: 12, alpha: 0.12 * (1 - j / 4) });
        }
      }
      server(g, L, pos, load[i], { alpha: clamp(ki * 2.5), glow: glowOf(i), tags: ki > 0.98 });
    }

    // ── 로드 밸런서: 보라 문. 안의 바늘이 다음 주문이 갈 서버를 가리킨다 ──
    if (lbk > 0) {
      const dy = (1 - lbk) * (m ? 14 : 24);
      const x0 = lb.x - lb.w / 2;
      const y0 = lb.y - lb.h / 2 + dy;
      D.rect(g, x0, y0, lb.w, lb.h, { color: "rgba(196,155,255,0.08)", stroke: C_.router, sw: 2, r: m ? 16 : 24, alpha: lbk, glow: 18 });
      D.text(g, "로드 밸런서", lb.x, y0 - (m ? 10 : 16), { px: m ? 14 : 20, w: 800, color: C_.router, align: "center", alpha: lbk });
      // 바늘
      const ang = (i) => {
        const [tx, ty] = inP(L, sv[i]);
        return Math.atan2(ty - lb.y, tx - lb.x);
      };
      const base = m ? Math.PI / 2 : 0;
      let a = base;
      if (b1) {
        const up = SIM.disp.findIndex((d) => d.t > s);
        const prev = up < 0 ? SIM.disp.length - 1 : up - 1;
        const aPrev = prev >= 0 ? ang(SIM.disp[prev].to) : base;
        a = up < 0 ? aPrev : lerp(aPrev, ang(SIM.disp[up].to), E.inOut(seg(s, SIM.disp[up].t - 0.04, SIM.disp[up].t - 0.005)));
      }
      const nl = m ? 22 : 42;
      D.line(g, lb.x, lb.y + dy, lb.x + Math.cos(a) * nl, lb.y + dy + Math.sin(a) * nl, { color: C_.router, w: m ? 3 : 4, alpha: lbk, glow: 12 });
      D.dot(g, lb.x, lb.y + dy, m ? 5 : 7, { color: C_.router, alpha: lbk, glow: 12 });
    }

    // ── 줄 선 주문: 작은 알약이 줄 맨 앞에 오면 주문 한 줄로 펼쳐지고, 하나씩 로드 밸런서로 빨려 들어간다 ──
    const RW = m ? 0 : rowW(g, 0.62);
    const ph = m ? 16 : 22;
    const pw = m ? 40 : 34;
    const front = m ? lb.x - lb.w / 2 - 34 : lb.x - lb.w / 2 - 24 - RW / 2;
    const backX = (u) => (m ? front - (u - 0.7) * 30 : front - RW / 2 - 20 - (u - 1.7) * (pw + 12) - pw / 2);
    for (let k = SIM.disp.length - 1; k >= 0; k--) {
      const u = (SIM.disp[k].t - s) / DT;
      if (u < 0 || u > 9) continue;
      if (m) {
        if (u > 0.7) {
          const x = backX(u);
          if (x - pw / 2 < g.G.x - 2) continue;
          pill(g, x, lb.y, pw, ph, u < 1.7 ? 1 : 0.55);
        } else {
          const e = E.inOut(1 - u / 0.7);
          pill(g, lerp(front, lb.x, e), lb.y, lerp(pw, 10, e), ph * (1 - 0.4 * e), 1 - e * 0.7);
        }
        continue;
      }
      if (u > 1.7) {
        // 뒤에 선 주문: 작은 알약
        const x = backX(u);
        if (x - pw / 2 < g.G.x - 2) continue;
        pill(g, x, lb.y, pw, ph, 0.6);
      } else if (u > 0.7) {
        // 맨 앞으로 오며 주문 한 줄로 펼쳐진다
        const e = E.inOut(1.7 - u);
        const x0 = backX(1.7);
        const w = lerp(pw, RW, e);
        const x = lerp(x0, front, e);
        if (e < 0.85) pill(g, x, lb.y, w, ph, 0.6 + 0.4 * e);
        if (e > 0.6) W.row(g, x, lb.y, { s: 0.62, alpha: (e - 0.6) / 0.4, glow: 14 });
      } else {
        // 빨려 들어가기: 맨 앞 줄이 문 안으로 줄어들며 사라진다
        const e = E.inOut(1 - u / 0.7);
        const x = lerp(front, lb.x, e);
        if (e < 0.3) W.row(g, x, lb.y, { s: 0.62, alpha: 1 - e / 0.3, glow: 14 });
        pill(g, x, lb.y, lerp(RW, 16, e), ph * (1 - 0.4 * e), clamp(e / 0.3) * (1 - e * 0.7));
      }
    }

    // ── 날아가는 주문(패킷) ──
    if (b1 && !rd) {
      for (const d of SIM.disp) {
        const f = (s - d.t) / TT;
        if (f < 0 || f > 1) continue;
        const tail = lanePts(L, d.to, Math.max(0, f - 0.32), f, 10);
        D.poly(g, tail, 1, { color: C_.row, w: m ? 2 : 3, alpha: 0.55, glow: 10 });
        const [x, y] = laneAt(L, d.to, f);
        W.packet(g, x, y, { w: m ? 20 : 28, glow: 16 });
      }
    }
  },
});
