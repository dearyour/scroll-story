/* s07 라우터 — 라우터 한 대를 크게 들여다봐요. 조각이 들어오면 라우터는 몸통은 보지 않고 머리표의 받는 주소만 훑어 읽고,
   가운데 바늘을 갈림길 하나로 돌려 툭 넘겨요(203.0.113.10 → 오른쪽, 198.51.100.7 → 아래쪽).
   다음 박자에 인터넷 전체 지도가 화면 밖까지 그물처럼 피어났다가 어둠에 먹히고, 라우터 옆 세 줄짜리 길 안내표만 남아 빛나요.
   마지막에 카메라가 물러나며 그 라우터는 노트북과 서버 사이에 늘어선 열두 대 중 하나가 되고, 조각이 한 대씩 갈아타며 끝까지 가요. */
const TO = "203.0.113.10";
const HOME = "198.51.100.7";
const NR = 12; // 늘어선 라우터 수(10번 넘게)
const MAP = (() => {
  const r = rng(707);
  return Array.from({ length: 420 }, () => [r(), r(), r()]);
})();

/** 기준 배치. 세계 좌표(Z = 1)는 물러난 뒤의 줄, 큰 화면은 그 줄의 라우터 j를 Z0배로 키운 것. */
function lay(g) {
  const { G, m } = g;
  if (m) {
    const rowY = (r) => G.y + (0.56 + 0.13 * r) * G.h;
    const colX = (k) => G.x + (0.14 + 0.24 * k) * G.w;
    const P = [];
    for (let i = 0; i < NR; i++) {
      const r = Math.floor(i / 4);
      const k = r % 2 === 0 ? i % 4 : 3 - (i % 4);
      P.push([colX(k), rowY(r)]);
    }
    return {
      m,
      P,
      j: 1,
      Z0: 3,
      C: [G.x + 0.56 * G.w, G.y + 0.36 * G.h],
      rw: 40,
      rh: 26,
      stub: [24, 14],
      lap: [colX(0), G.y + 0.455 * G.h],
      srv: [colX(3), G.y + 0.935 * G.h],
      tab: { cx: G.x + G.w / 2, y: G.y + 0.52 * G.h, w: 236, h: 104 },
      tagPx: 13,
      many: [G.x + G.w - 4, G.y + 0.49 * G.h, "right"],
    };
  }
  const Yc = G.y + 0.6 * G.h;
  const sp = 0.06 * G.w;
  const P = [];
  for (let i = 0; i < NR; i++) P.push([G.x + 0.19 * G.w + i * sp, Yc]);
  return {
    m,
    P,
    j: 3,
    Z0: 5,
    C: [G.x + 0.34 * G.w, G.y + 0.48 * G.h],
    rw: 44,
    rh: 28,
    stub: [34, 14],
    lap: [G.x + 0.06 * G.w, Yc],
    srv: [G.x + 0.94 * G.w, Yc],
    tab: { cx: G.x + 0.76 * G.w, y: G.y + 0.6 * G.h, w: 300, h: 128 },
    tagPx: 17,
  };
}

/** 머리표(받는 주소). (x, y) = 상자 가운데. */
function tag(g, L, x, y, addr, o = {}) {
  const a = o.alpha ?? 1;
  D.font(g, L.tagPx, 700, MONO);
  const w = g.ctx.measureText(addr).width + (L.m ? 14 : 20);
  const h = L.m ? 24 : 30;
  const col = addr === TO ? C_.server : C_.router;
  D.rect(g, x - w / 2, y - h / 2, w, h, {
    color: "rgba(8,8,10,0.94)",
    stroke: o.hot ? C_.ink : col,
    sw: o.hot ? 2.2 : 1.5,
    r: 7,
    alpha: a,
    glow: o.hot ? 22 : 8,
  });
  D.text(g, addr, x, y + L.tagPx * 0.36, {
    px: L.tagPx,
    w: 700,
    fam: "mono",
    color: col,
    align: "center",
    alpha: a,
  });
  D.text(g, "받는 주소", x, y - h / 2 - 6, {
    px: L.m ? 13 : 15,
    w: 800,
    color: C_.ink2,
    align: "center",
    alpha: a,
    stroke: 4,
  });
  return w;
}
/** 라우터 한 대. 큰 화면에서는 가운데 바늘(다음에 넘길 쪽)이 보인다. */
function rglyph(g, x, y, w, h, o = {}) {
  const a = o.alpha ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, {
    color: "rgba(8,8,10,0.94)",
    stroke: C_.router,
    sw: o.sw ?? 1.6,
    r: Math.min(16, h * 0.2),
    alpha: a,
    glow: o.glow ?? 0,
  });
  if (o.dial > 0.01) {
    const R = h * 0.3;
    D.dot(g, x, y, R, { fill: false, ring: C_.router, ringW: 1.5, alpha: a * o.dial * 0.6 });
    const ang = o.ang ?? 0;
    D.arrow(
      g,
      x - Math.cos(ang) * R * 0.3,
      y - Math.sin(ang) * R * 0.3,
      x + Math.cos(ang) * R * 1.05,
      y + Math.sin(ang) * R * 1.05,
      { color: C_.ink, w: 3, head: 12, alpha: a * o.dial, glow: 10 },
    );
    D.dot(g, x, y, 4, { color: C_.ink, alpha: a * o.dial });
  } else {
    D.dot(g, x, y, Math.max(2, h * 0.12), { color: C_.router, alpha: a, glow: o.glow ? 10 : 0 });
  }
}

scene({
  id: "s07",
  len: 320,
  ...T("s07", [0, 0.33, 0.66], [null, 0.34, null]),
  draw(g, p) {
    const L = lay(g);
    const { m, P, j } = L;
    const G = g.G;
    const [cx, cy] = L.C;

    // ── 박자별 진행 ──
    const t1 = seg(p, 0.03, 0.31);
    const bloom = seg(p, 0.355, 0.43); // 전체 지도가 피어난다
    const dark = seg(p, 0.43, 0.49); // 어둠이 덮는다
    const rowsK = seg(p, 0.5, 0.63); // 안내표 줄이 하나씩 빛난다
    const zoom = E.inOut(seg(p, 0.685, 0.78)); // 물러나기
    const trip = seg(p, 0.79, 0.95); // 열두 대 갈아타기
    const ten = seg(p, 0.945, 0.985);

    // ── 카메라: 세계(물러난 뒤 줄) → 화면 ──
    const Z = L.Z0 ** (1 - zoom);
    const Q = [lerp(cx, P[j][0], zoom), lerp(cy, P[j][1], zoom)];
    const cam = (w) => [Q[0] + (w[0] - P[j][0]) * Z, Q[1] + (w[1] - P[j][1]) * Z];
    const [bx, by] = cam(P[j]);
    const bw = L.rw * Z;
    const bh = L.rh * Z;
    const up = cam([P[j][0] + L.stub[0], P[j][1] - L.stub[1]]);
    const dn = cam([P[j][0] + L.stub[0], P[j][1] + L.stub[1]]);
    const near = 1 - seg(zoom, 0, 0.35); // 큰 화면 전용 장식

    // 시선 자리: 큰 라우터 윗변(글은 그 위 빈 띠에), 길 안내표 가운데
    const top0 = cy - (L.rh * L.Z0) / 2;
    g.mark("router", cx, top0);
    g.mark("table", L.tab.cx, L.tab.y + L.tab.h / 2);
    g.mark("trace", cx, top0);

    // ── 박자 2: 인터넷 전체 지도(화면 밖까지) ──
    if (bloom > 0 && dark < 1 && p < 0.66) {
      const Rmax = Math.hypot(g.W, g.H);
      const front = E.out(bloom) * Rmax;
      const shut = (1 - E.inOut(dark)) * Rmax;
      const pts = MAP.map(([u, v, w]) => [lerp(-40, g.W + 40, u), lerp(-40, g.H + 40, v), w]);
      const keep = (q) => {
        const d = Math.hypot(q[0] - cx, q[1] - cy);
        return d > (m ? 110 : 170) && d < front && d < shut;
      };
      const c = g.ctx;
      const lit = (q) => {
        // 피어나는 앞머리 근처는 밝게 번쩍이고, 지나가면 옅게 남는다
        const d = Math.hypot(q[0] - cx, q[1] - cy);
        return 0.32 + 0.68 * clamp(1 - Math.abs(front - d) / 90) * (dark > 0 ? 0 : 1);
      };
      c.save();
      c.strokeStyle = C_.ink;
      c.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        if (!keep(a)) continue;
        // 이웃 둘과 잇는다(정해 둔 짝만 봐서 가볍게)
        for (let k = 1; k <= 2; k++) {
          const b = pts[(i + k * 37) % pts.length];
          if (!keep(b) || Math.hypot(a[0] - b[0], a[1] - b[1]) > (m ? 150 : 260)) continue;
          c.globalAlpha = 0.34 * Math.min(lit(a), lit(b)) * 1.6;
          c.beginPath();
          c.moveTo(a[0], a[1]);
          c.lineTo(b[0], b[1]);
          c.stroke();
        }
      }
      c.fillStyle = C_.ink;
      for (const q of pts) {
        if (!keep(q)) continue;
        const l = lit(q);
        c.globalAlpha = Math.min(1, 0.55 * l * 1.6);
        const r = 1.4 + 1.8 * l;
        c.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);
      }
      c.restore();
      const la = Math.min(seg(bloom, 0.3, 0.8), 1 - seg(dark, 0, 0.5));
      if (la > 0)
        D.text(
          g,
          "인터넷 전체 지도",
          m ? G.x + G.w - 4 : G.x + G.w - 6,
          m ? G.y + G.h - 8 : G.y + 22,
          { px: m ? 16 : 20, w: 900, color: C_.ink2, align: "right", alpha: la, stroke: 5 },
        );
    }

    // ── 길: 큰 화면에서는 들어오는 길 · 세 갈래(오른쪽 · 위쪽 · 아래쪽). 물러나면 줄의 이음선이 된다 ──
    const rowA = (i) => (p >= 0.33 ? seg(rowsK, i * 0.3, i * 0.3 + 0.35) : 0);
    const exitHot = { right: rowA(0), down: rowA(1), up: rowA(2) };
    const roadW = (hot) => (m ? 3 : 4) + 2 * hot;
    // 큰 화면의 긴 길(화면 끝까지), 물러나며 사라진다
    if (near > 0.01) {
      D.line(g, G.x - 30, by, bx, by, { color: C_.router, w: roadW(0), alpha: 0.55 * near });
      D.line(g, bx, by, g.W + 30, by, {
        color: C_.router,
        w: roadW(exitHot.right),
        alpha: (0.55 + 0.45 * exitHot.right) * near,
        glow: exitHot.right * 16,
      });
    }
    // 줄: 이음선 · 곁가지(옅게) · 라우터
    const chainA = seg(zoom, 0.25, 0.8);
    const lapS = cam(L.lap);
    const srvS = cam(L.srv);
    if (chainA > 0) {
      const links = [lapS, ...P.map(cam), srvS];
      for (let i = 1; i < links.length; i++)
        D.line(g, links[i - 1][0], links[i - 1][1], links[i][0], links[i][1], {
          color: C_.router,
          w: 2,
          alpha: 0.5 * chainA,
        });
    }
    for (let i = 0; i < NR; i++) {
      const w = P[i];
      const self = i === j;
      const a = self ? 1 : chainA;
      if (a <= 0.01) continue;
      const u = cam([w[0] + L.stub[0], w[1] - L.stub[1]]);
      const d = cam([w[0] + L.stub[0], w[1] + L.stub[1]]);
      const s0 = cam(w);
      const hotU = self ? exitHot.up : 0;
      const hotD = self ? exitHot.down : 0;
      D.line(g, s0[0], s0[1], u[0], u[1], {
        color: C_.router,
        w: self ? lerp(1.6, roadW(hotU), near) : 1.6,
        alpha: (self ? lerp(0.3, 0.55 + 0.45 * hotU, near) : 0.3) * a,
        glow: hotU * 14 * near,
      });
      D.line(g, s0[0], s0[1], d[0], d[1], {
        color: C_.router,
        w: self ? lerp(1.6, roadW(hotD), near) : 1.6,
        alpha: (self ? lerp(0.3, 0.55 + 0.45 * hotD, near) : 0.3) * a,
        glow: hotD * 14 * near,
      });
    }
    // 길 이름(큰 화면에서만)
    if (near > 0.01) {
      const lp = { px: m ? 15 : 17, w: 800, color: C_.router, stroke: 5 };
      D.text(g, "오른쪽", G.x + G.w - 4, by + (m ? 24 : -12), {
        ...lp,
        align: "right",
        alpha: (0.7 + 0.3 * exitHot.right) * near,
      });
      D.text(g, "위쪽", up[0] + 10, up[1] + 2, { ...lp, alpha: (0.7 + 0.3 * exitHot.up) * near });
      D.text(g, "아래쪽", dn[0] + 10, dn[1] + 12, {
        ...lp,
        alpha: (0.7 + 0.3 * exitHot.down) * near,
      });
    }

    // ── 박자 1: 조각 두 개가 차례로 들어와 머리표만 읽히고 갈림길로 ──
    // 바늘: 처음엔 들어온 쪽을 향해 쉬고, 읽은 뒤 나갈 쪽으로 돈다
    const angR = 0;
    const angD = Math.atan2(dn[1] - by, dn[0] - bx);
    // 조각 A는 라우터 문 앞에서 기다리다 머리표를 읽히고 지나간다. 조각 B는 왼쪽에서 들어와 같은 일을 한다.
    const r1 = seg(t1, 0.04, 0.24);
    const r2 = seg(t1, 0.62, 0.78);
    let ang = lerp(Math.PI, angR, E.inOut(seg(r1, 0.45, 1)));
    ang = lerp(ang, angD, E.inOut(seg(r2, 0.45, 1)));
    if (p >= 0.33) ang = angD;
    // 동작 줄이기: 박자 1의 완성 그림은 「203.0.113.10 조각이 오른쪽 길에 놓이고 바늘도 오른쪽」
    if (Engine.reduce && p < 0.33) ang = angR;
    D.font(g, L.tagPx, 700, MONO);
    const th = (g.ctx.measureText(TO).width + (m ? 14 : 20)) / 2;
    const door = bx - bw / 2 - th - (m ? 6 : 12);
    const PK = [
      { addr: TO, t0: 0, tIn: 0, tRead: 0.24, tOut: 0.48, exit: [g.W + 40, by] },
      { addr: HOME, t0: 0.48, tIn: 0.62, tRead: 0.78, tOut: 0.97, exit: dn },
    ];
    const pkS = m ? 1.15 : 1.6;
    if (Engine.reduce && p < 0.33) {
      const x = bx + bw / 2 + (m ? 62 : 170);
      D.rect(g, x - 27 * pkS, by - 11 * pkS, 54 * pkS, 22 * pkS, { color: "rgba(8,8,10,0.94)", r: 5 });
      W.packet(g, x, by, { s: pkS, head: C_.ink, glow: 10 });
      tag(g, L, x, by - (m ? 34 : 44), TO, {});
    } else if (p < 0.33) {
      PK.forEach((K, i) => {
        if (t1 > K.tOut + 0.01) return;
        if (i === 1 && t1 < K.t0) return;
        let x = door;
        let y = by;
        let a = 1;
        if (t1 < K.tIn) x = lerp(G.x - 40, door, E.out(seg(t1, K.t0, K.tIn)));
        else if (t1 >= K.tRead) {
          const e = seg(t1, K.tRead, K.tOut);
          if (e < 0.4) x = lerp(door, bx, E.inOut(e / 0.4));
          else {
            const f = E.inOut((e - 0.4) / 0.6);
            x = lerp(bx, K.exit[0], f);
            y = lerp(by, K.exit[1], f);
          }
          a = 1 - seg(t1, K.tOut - 0.04, K.tOut);
        }
        if (i === 1) a *= Math.min(1, seg(t1, K.t0, K.t0 + 0.03) * 1);
        // 라우터 안을 지나는 동안은 가려진다
        const inside = 1 - clamp((Math.abs(x - bx) - bw * 0.3) / (bw * 0.35));
        const va = a * (1 - inside);
        if (va <= 0.01) return;
        const ty = y - (m ? 34 : 44);
        const read = seg(t1, K.tIn, K.tRead);
        const hot = read > 0.04 && read < 0.96;
        D.rect(g, x - 27 * pkS, y - 11 * pkS, 54 * pkS, 22 * pkS, {
          color: "rgba(8,8,10,0.94)",
          r: 5,
          alpha: va,
        });
        // 읽는 동안 몸통은 어둡게(읽지 않는다), 머리표만 밝다
        W.packet(g, x, y, { s: pkS, head: C_.ink, glow: 10, alpha: va * (hot ? 0.4 : 1) });
        tag(g, L, x, ty, K.addr, { alpha: va, hot });
        if (hot) {
          // 라우터 벽에서 머리표로 이어진 선, 머리표 위를 왼쪽 → 오른쪽으로 훑는 읽기 막대
          const hh = m ? 13 : 16;
          const sa = Math.sin(Math.PI * read);
          D.line(g, x + th + 2, ty, bx - bw / 2, ty + (m ? 10 : 14), {
            color: C_.router,
            w: 2,
            alpha: sa,
            glow: 12,
          });
          const sxb = lerp(x - th + 4, x + th - 4, E.inOut(seg(read, 0.1, 0.8)));
          D.rect(g, x - th, ty - hh, sxb - (x - th), hh * 2, {
            color: "rgba(196,155,255,0.22)",
            r: 6,
            alpha: sa,
          });
          D.line(g, sxb, ty - hh - 5, sxb, ty + hh + 5, {
            color: C_.ink,
            w: 2.5,
            alpha: sa,
            glow: 16,
          });
        }
      });
    }

    // ── 라우터 본체(큰 화면 → 줄 하나) ──
    const busy = p < 0.33 ? Math.max(Math.sin(Math.PI * r1), Math.sin(Math.PI * r2)) : 0;
    for (let i = 0; i < NR; i++) {
      const self = i === j;
      const a = self ? 1 : chainA;
      if (a <= 0.01) continue;
      const [x, y] = cam(P[i]);
      const passed = trip * (NR + 1) >= i + 1;
      const here = Math.abs(trip * (NR + 1) - (i + 1)) < 0.5 && trip > 0 && trip < 1;
      rglyph(g, x, y, L.rw * Z, L.rh * Z, {
        alpha: a,
        dial: self ? near : 0,
        ang,
        glow: here ? 22 : passed ? 8 : self ? 10 + 18 * busy : 0,
        sw: self ? lerp(1.6, 2.2, near) : 1.6,
      });
    }
    if (near > 0.01)
      D.text(g, "라우터", bx, by + bh / 2 + (m ? 22 : 30), {
        px: m ? 16 : 20,
        w: 900,
        color: C_.router,
        align: "center",
        alpha: near,
        stroke: 5,
      });

    // ── 박자 2: 길 안내표 ──
    if (near > 0.01) {
      const T0 = L.tab;
      const x0 = T0.cx - T0.w / 2;
      const a = near;
      const tabGlow = p >= 0.33 ? 6 + 18 * seg(rowsK, 0, 0.3) : 4;
      D.rect(g, x0, T0.y, T0.w, T0.h, {
        color: "rgba(8,8,10,0.95)",
        stroke: C_.router,
        sw: 1.6,
        r: 12,
        alpha: a,
        glow: tabGlow,
      });
      D.text(g, "길 안내표", x0 + (m ? 12 : 16), T0.y + (m ? 22 : 27), {
        px: m ? 15 : 17,
        w: 900,
        color: C_.router,
        alpha: a,
      });
      const rows = [
        [TO.replace(/\.10$/, ".x"), "오른쪽", C_.server],
        [HOME.replace(/\.7$/, ".x"), "아래쪽", C_.router],
        ["그 밖", "위쪽", C_.ink2],
      ];
      const px = m ? 14 : 16;
      const lh = m ? 22 : 27;
      rows.forEach(([k, v, col], i) => {
        const y = T0.y + (m ? 46 : 56) + i * lh;
        const hot = rowA(i);
        if (hot > 0)
          D.rect(g, x0 + 6, y - lh + 7, T0.w - 12, lh - 2, {
            color: "rgba(196,155,255,0.18)",
            r: 6,
            alpha: a * hot,
            glow: 8,
          });
        D.text(g, k, x0 + (m ? 12 : 16), y, {
          px,
          w: 700,
          fam: i < 2 ? "mono" : undefined,
          color: col,
          alpha: a * (0.75 + 0.25 * hot),
        });
        D.text(g, `→ ${v}`, x0 + T0.w - (m ? 12 : 16), y, {
          px,
          w: 800,
          color: hot > 0.5 ? C_.ink : C_.ink2,
          align: "right",
          alpha: a * (0.75 + 0.25 * hot),
        });
      });
    }

    // ── 박자 3: 노트북 · 서버, 열두 대를 갈아타는 조각, 10번 넘게 ──
    if (chainA > 0) {
      const a = chainA;
      const lw = m ? 46 : 56;
      const lh2 = m ? 30 : 36;
      D.rect(g, lapS[0] - lw / 2, lapS[1] - lh2 / 2, lw, lh2, {
        color: "rgba(8,8,10,0.94)",
        stroke: C_.client,
        sw: 1.5,
        r: 8,
        alpha: a,
      });
      D.rect(g, srvS[0] - lw / 2, srvS[1] - lh2 / 2, lw, lh2, {
        color: "rgba(8,8,10,0.94)",
        stroke: C_.server,
        sw: 1.5,
        r: 8,
        alpha: a,
        glow: trip >= 1 ? 20 : 0,
      });
      if (m) {
        D.text(g, "노트북", lapS[0] + lw / 2 + 8, lapS[1] + 5, {
          px: 15,
          w: 800,
          color: C_.client,
          alpha: a,
        });
        D.text(g, "서버", srvS[0] - lw / 2 - 8, srvS[1] - 2, {
          px: 15,
          w: 800,
          color: C_.server,
          align: "right",
          alpha: a,
        });
        D.text(g, TO, srvS[0] - lw / 2 - 8, srvS[1] + 16, {
          px: 13,
          w: 700,
          fam: "mono",
          color: C_.ink2,
          align: "right",
          alpha: a,
        });
      } else {
        D.text(g, "노트북", lapS[0], lapS[1] + lh2 / 2 + 22, {
          px: 16,
          w: 800,
          color: C_.client,
          align: "center",
          alpha: a,
        });
        D.text(g, "서버", srvS[0], srvS[1] + lh2 / 2 + 22, {
          px: 16,
          w: 800,
          color: C_.server,
          align: "center",
          alpha: a,
        });
        D.text(g, TO, srvS[0], srvS[1] + lh2 / 2 + 44, {
          px: 15,
          w: 700,
          fam: "mono",
          color: C_.ink2,
          align: "center",
          alpha: a,
        });
      }
      // 지나간 라우터마다 눈금이 하나씩 찍힌다
      if (trip > 0) {
        const pts = [lapS, ...P.map(cam), srvS];
        const kk = trip * (NR + 1);
        const seg0 = Math.min(NR, Math.floor(kk));
        const f = kk - seg0;
        const head = [
          lerp(pts[seg0][0], pts[seg0 + 1][0], E.inOut(clamp(f / 0.75))),
          lerp(pts[seg0][1], pts[seg0 + 1][1], E.inOut(clamp(f / 0.75))),
        ];
        D.poly(g, [...pts.slice(0, seg0 + 1), head], 1, {
          color: C_.row,
          w: m ? 2.4 : 3,
          alpha: 0.9,
          glow: 14,
        });
        if (trip < 1) {
          const ps = m ? 0.9 : 1.1;
          D.rect(g, head[0] - 27 * ps, head[1] - 11 * ps, 54 * ps, 22 * ps, {
            color: "rgba(8,8,10,0.94)",
            r: 5,
          });
          W.packet(g, head[0], head[1], { s: ps, head: C_.ink, glow: 16 });
        }
        for (let i = 0; i < NR; i++) {
          if (kk < i + 1) break;
          const [x, y] = cam(P[i]);
          const ty = y + (m ? -22 : 30);
          D.line(g, x, ty - 6, x, ty + 6, { color: C_.amber, w: 2.5, glow: 10 });
        }
      }
      if (ten > 0) {
        const st = E.stamp(ten);
        if (m) {
          const [mx, my, al] = L.many;
          D.text(g, "10번 넘게", mx, my, {
            px: 22 * (0.7 + 0.3 * st),
            w: 900,
            color: C_.amber,
            align: al,
            alpha: Math.min(1, ten * 2),
            stroke: 5,
          });
        } else {
          const x0 = cam(P[0])[0];
          const x1 = cam(P[NR - 1])[0];
          const yb = cam(P[0])[1] + 48;
          D.line(g, x0 - 10, yb, x1 + 10, yb, { color: C_.amber, w: 2, alpha: ten });
          D.line(g, x0 - 10, yb - 8, x0 - 10, yb, { color: C_.amber, w: 2, alpha: ten });
          D.line(g, x1 + 10, yb - 8, x1 + 10, yb, { color: C_.amber, w: 2, alpha: ten });
          D.text(g, "10번 넘게", (x0 + x1) / 2, yb + 36, {
            px: 28 * (0.7 + 0.3 * st),
            w: 900,
            color: C_.amber,
            align: "center",
            alpha: Math.min(1, ten * 2),
            stroke: 5,
          });
        }
      }
    }
  },
});
