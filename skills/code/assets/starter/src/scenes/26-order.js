/* s26 읽는 순서 — s01의 트리 · 서류철 · 요청 알약을 다시 불러요.
   트리 오른쪽에 번호 1→7이 도장처럼 찍히며 읽는 길이 그려져요(build.gradle → application.yml → CafeApplication.java → controller/ → service/ → repository/ → domain/).
   번호가 찍힐 때마다 오른쪽 「읽는 순서」 칸에 그 폴더 서류철이 한 장씩 쌓여요(s01에서 층을 쌓던 그림, 이번엔 읽는 순서로).
   6 repository/ → 7 domain/은 트리에서 한 줄 위라 길에 작은 갈고리가 생겨요.
   마지막 박자에 s01의 요청 알약이 그 길을 번호 순서 그대로 타고 내려가요. 지나는 번호는 주황으로 켜지고, 오른쪽 서류철도 같이 켜지고, 끝에서 DB 통에 닿아요. */
const A26 = [0, 0.33, 0.66];
const STA26 = [
  "build.gradle",
  "application.yml",
  "CafeApplication.java",
  "controller/",
  "service/",
  "repository/",
  "domain/",
];
const ST26 = [0, 0.11, 0.18, 0.27, 0.4, 0.47, 0.54]; // 번호 i가 찍히기 시작하는 때(0은 처음부터)
const TREE26 = TREE.filter(
  (t) =>
    t.d <= 2 &&
    !/^(compose\.yaml|db\/migration|global\/|src\/test|OrderControllerTest)/.test(t.name),
).map((t) => ({ ...t, name: t.name.replace("/com/example/cafe/", "/…/cafe/") }));
const CARD26 = STA26.map((name) => {
  const ly = LAYERS.find((l) => l.name === name);
  return { name, c: ly ? ly.c : C_.root };
});

function lay26(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      bx: G.x + 222,
      blocks: [
        { y: G.y + 150, items: TREE26.slice(0, 6) },
        { y: G.y + 437, items: TREE26.slice(6) },
      ],
      tree: { x: G.x, rowH: 22, px: 13, indent: 14 },
      col: null,
      db: { x: G.x + 252, y: G.y + 628, w: 56, h: 46 },
      end: [G.x + 128, G.y + 628],
      start: [G.x + 60, G.y + 90],
    };
  }
  const ox = G.x + Math.max(0, (G.w - 998) / 2);
  const oy = G.y;
  const dbY = oy + Math.min(520, G.h - 70);
  return {
    m,
    bx: ox + 232,
    blocks: [{ y: oy + 150, items: TREE26 }],
    tree: { x: ox, rowH: 26, px: 14, indent: 18 },
    col: { x: ox + 810, w: 186, h: 46, gap: 8, y0: oy + 150 },
    db: { x: ox + 400, y: dbY, w: 96, h: 76 },
    end: [ox + 400, dbY - 66],
    start: [ox + 60, oy + 100],
  };
}

/** 번호 도장. k = 찍힘(0..1, E.stamp 값), lit = 알약이 지나간 뒤(주황), flash = 지나는 순간. */
function badge26(g, n, x, y, k, lit, flash) {
  if (k <= 0) return;
  const r = (g.m ? 10 : 11) * Math.max(0.01, k) * (1 + 0.35 * flash);
  const col = lit ? C_.row : C_.amber;
  D.dot(g, x, y, r, {
    color: lit ? tint(C_.row, 0.35) : tint(C_.amber, 0.18),
    ring: col,
    ringW: 1.6,
    glow: 10 + 24 * flash,
    alpha: clamp(k),
  });
  D.text(g, `${n}`, x, y + (g.m ? 4.5 : 5), {
    px: g.m ? 13 : 14,
    w: 900,
    fam: "mono",
    color: lit ? C_.ink : C_.amber,
    align: "center",
    alpha: clamp(k),
  });
}

/** 점 배열 위에서 길이 d만큼 간 점. */
function along26(pts, d) {
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= l) {
      const f = l ? d / l : 0;
      return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)];
    }
    d -= l;
  }
  return pts[pts.length - 1];
}
function len26(pts) {
  let s = 0;
  for (let i = 1; i < pts.length; i++)
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return s;
}

scene({
  id: "s26",
  len: 340,
  ...T("s26", A26),
  draw(g, p) {
    const { G, m } = g;
    const L = lay26(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.2) * 0.5 + 0.5;
    D.grid(g, 0.45);

    // ── 찍힌 번호 ──
    const stampK = (i) => (i === 0 ? 1 : E.stamp(seg(p, ST26[i], ST26[i] + 0.04)));
    const n = STA26.filter((_, i) => p >= ST26[i]).length;
    const hi = STA26.slice(0, Math.max(1, n));

    // ── 트리(s01과 같은 도구) ──
    const rows = {};
    for (const b of L.blocks) {
      const t = W.tree(g, L.tree.x, b.y, {
        items: b.items,
        rowH: L.tree.rowH,
        px: L.tree.px,
        indent: L.tree.indent,
        hi,
        dim: 0.42,
      });
      Object.assign(rows, t.rows);
    }
    const cy = (name) => rows[name].y + rows[name].h / 2;
    const bp = STA26.map((nm) => [L.bx, cy(nm)]);
    const hook = m ? 30 : 30;

    // ── 길: 번호 사이를 잇는 선. 6 → 7은 한 줄 위라 갈고리 ──
    const segs = [];
    for (let i = 1; i < STA26.length; i++) {
      const pts =
        i === 6
          ? [bp[5], [L.bx + hook, bp[5][1]], [L.bx + hook, bp[6][1]], bp[6]]
          : [bp[i - 1], bp[i]];
      segs.push(pts);
    }
    // 알약이 타는 전체 길: 출발 → 1 → … → 7 → DB 앞
    // 요청은 4 controller/부터 지난다(1~3은 켜질 때 읽는 뿌리). 출발점에서 4번 옆으로 들어온다.
    const start4 = [bp[3][0] - (m ? 70 : 120), bp[3][1]];
    const ride = [
      start4,
      bp[3],
      bp[4],
      bp[5],
      [L.bx + hook, bp[5][1]],
      [L.bx + hook, bp[6][1]],
      bp[6],
      L.end,
    ];
    const total = len26(ride);
    const stD = STA26.map((_, i) => (i < 3 ? Number.POSITIVE_INFINITY : len26(ride.slice(0, (i === 6 ? 6 : i - 2) + 1))));

    const b3 = p >= A26[2];
    const rk = b3 ? E.inOut(seg(p, 0.69, 0.91)) : 0;
    const headD = rk * total;
    const bk = b3 ? E.stamp(seg(p, 0.92, 0.96)) : 0;

    segs.forEach((pts, j) => {
      const i = j + 1;
      const k = seg(p, ST26[i] - 0.03, ST26[i]);
      if (k <= 0) return;
      D.poly(g, pts, k, { color: C_.ink2, w: 1.4, dash: [4, 5], alpha: 0.7 });
    });
    // 출발 → 1, 7 → DB 길(박자 3에서 드러남)
    const ek = b3 ? E.reveal(seg(p, 0.67, 0.71)) : 0;
    if (ek > 0) {
      D.poly(g, [start4, bp[3]], ek, { color: C_.ink2, w: 1.4, dash: [4, 5], alpha: 0.5 });
      D.poly(g, [bp[6], L.end], ek, { color: C_.ink2, w: 1.4, dash: [4, 5], alpha: 0.5 });
    }
    // 알약이 지나간 만큼 주황으로
    if (rk > 0) D.poly(g, ride, rk, { color: C_.row, w: m ? 2.6 : 3, glow: 14, alpha: 0.9 });

    // ── 번호 도장 ──
    STA26.forEach((nm, i) => {
      const lit = rk > 0 && headD >= stD[i];
      const flash = lit ? clamp(1 - (headD - stD[i]) / 70) : 0;
      badge26(g, i + 1, bp[i][0], bp[i][1], stampK(i), lit, flash);
    });

    // ── 읽는 순서 칸(데스크톱): 서류철이 번호 순서로 쌓여요 ──
    if (L.col) {
      const C = L.col;
      D.text(g, "읽는 순서", C.x, C.y0 - 14, { px: 13, w: 700, color: C_.ink3 });
      CARD26.forEach((cd, i) => {
        const a = i === 0 ? 1 : E.out(seg(p, ST26[i] + 0.02, ST26[i] + 0.06));
        if (a <= 0) return;
        const lit = rk > 0 && headD >= stD[i] ? 1 : 0;
        const flash = lit ? clamp(1 - (headD - stD[i]) / 70) : 0;
        const y = C.y0 + i * (C.h + C.gap) - (1 - a) * 14;
        W.folder(g, C.x, y, C.w, C.h, cd.name, cd.c, {
          alpha: a * (0.72 + 0.28 * lit),
          glow: flash > 0 ? 22 * flash : lit ? 8 : 0,
          px: 14,
          fill: tint(cd.c, 0.06 + 0.16 * lit),
        });
      });
    }

    // ── DB 통(박자 3) ──
    if (ek > 0) {
      W.db(g, L.db.x, L.db.y, m ? "" : "DB", {
        w: L.db.w,
        h: L.db.h,
        alpha: ek,
        glow: 10 + 26 * bk,
        color: C_.db,
      });
      if (m)
        D.text(g, "DB", L.db.x - L.db.w / 2 - 10, L.db.y + 5, {
          px: 14,
          w: 800,
          color: C_.db,
          align: "right",
          alpha: ek,
        });
    }

    // ── 요청 알약: 출발 자리에서 기다리다가 길을 번호 순서대로 타고 내려가요 ──
    if (b3) {
      const [hx, hy] = rk > 0 ? along26(ride, headD) : start4;
      const half = W.reqHalf(g, m ? 0.8 : 0.85, REQ.menu);
      const rx = clamp(hx, G.x + half, G.x + G.w - half);
      W.req(g, rx, hy, {
        s: m ? 0.8 : 0.85,
        text: REQ.menu,
        glow: 18 + 14 * pulse + 20 * bk,
        color: bk > 0 ? C_.db : C_.row,
      });
    }

    /* 시선 자리 */
    g.mark("first", L.bx, cy("build.gradle"));
    g.mark("then", L.bx, cy("controller/"));
    g.mark("trail", L.bx, m ? cy("controller/") : cy("build.gradle"));
  },
});
