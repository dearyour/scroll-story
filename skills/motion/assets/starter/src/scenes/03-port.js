/* s03 포트 — 서버 한 대의 벽에 문이 서른두 개 나 있어요. 여러 문이 동시에 여닫히며 조각이 드나들다가(여러 프로그램이 동시에 통신),
   문패 두 개에 443 · 5432가 찍혀요. 443 문이 열리면 웹 서버가, 5432 문이 열리면 PostgreSQL이 문 앞에서 기다려요.
   마지막에 지붕 간판의 주소 203.0.113.10과 문패 443이 밖으로 날아와 203.0.113.10:443 한 쌍으로 붙고,
   그 꼬리표를 단 주문 한 줄이 443 문으로 들어가요. */
const ADDR3 = "203.0.113.10";

function lay03(g) {
  const { G, m } = g;
  if (m) {
    const F = { x0: G.x, x1: G.x + G.w, y0: G.y + G.h * 0.39, y1: G.y + G.h * 0.985 };
    return { m, F, cols: 6, rows: 5, head: 44, web: [1, 1], db: [4, 3], busy: [[0, 0], [2, 0], [5, 1], [0, 3], [2, 4], [5, 4], [1, 3], [3, 1]] };
  }
  const F = { x0: G.x + G.w * 0.35, x1: G.x + G.w * 0.995, y0: G.y + G.h * 0.25, y1: G.y + G.h * 0.99 };
  return { m, F, cols: 9, rows: 4, head: 50, web: [1, 1], db: [5, 2], busy: [[0, 0], [3, 0], [7, 0], [2, 2], [8, 1], [6, 3], [0, 3], [7, 2], [3, 3], [4, 1]] };
}
/** 문 한 칸의 자리: 문 상자 · 문패 상자. */
function door03(L, c, r) {
  const { F, cols, rows, head, m } = L;
  const pad = m ? 10 : 20;
  const cw = (F.x1 - F.x0 - pad * 2) / cols;
  const ch = (F.y1 - F.y0 - head - pad) / rows;
  const w = cw * (m ? 0.56 : 0.5);
  const h = ch * 0.6;
  const x = F.x0 + pad + c * cw + (cw - w) / 2;
  const y = F.y0 + head + r * ch + ch * 0.3;
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, plate: { x: x - 6, y: y - (m ? 20 : 23), w: w + 12, h: m ? 16 : 19 } };
}
/** 문 그리기: open 0..1(문짝이 경첩 쪽으로 좁아지고 안쪽에 프로그램 빛). */
function drawDoor03(g, d, open, col, o = {}) {
  const a = o.alpha ?? 1;
  D.rect(g, d.x, d.y, d.w, d.h, { color: "rgba(243,239,228,0.02)", stroke: o.hot ? col : C_.line2, sw: o.hot ? 1.6 : 1, r: 3, alpha: a, glow: o.hot ? 10 : 0 });
  if (open > 0.01) {
    D.rect(g, d.x + 2, d.y + 2, d.w - 4, d.h - 4, { color: col, r: 2, alpha: a * open * 0.5, glow: 18 * open });
    D.dot(g, d.cx, d.cy - d.h * 0.12, d.w * 0.16, { color: col, alpha: a * open, glow: 12 });
  }
  // 문짝: 왼쪽 경첩, 열리면 좁아진다
  const pw = d.w * (1 - 0.82 * open);
  D.rect(g, d.x, d.y, pw, d.h, { color: "rgba(243,239,228,0.04)", stroke: o.hot ? col : C_.ink3, sw: 1.2, r: 2, alpha: a * (o.hot ? 1 : 0.55) });
  D.dot(g, d.x + pw - Math.max(3, pw * 0.2), d.cy, 1.6, { color: o.hot ? col : C_.ink3, alpha: a * 0.8 });
}

scene({
  id: "s03",
  len: 330,
  ...T("s03", [0, 0.33, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay03(g);
    const { F } = L;
    const u0 = seg(p, 0.03, 0.2); // 여러 문이 동시에 여닫힌다
    const pDb = E.stamp(seg(p, 0.2, 0.245)); // 문패 5432
    const pWeb = E.stamp(seg(p, 0.25, 0.295)); // 문패 443
    const oWeb = E.inOut(seg(p, 0.355, 0.42)); // 443 문이 열린다
    const cWeb = E.out(seg(p, 0.41, 0.47)); // 웹 서버가 문 앞에
    const oDb = E.inOut(seg(p, 0.5, 0.565)); // 5432 문이 열린다
    const cDb = E.out(seg(p, 0.555, 0.62)); // PostgreSQL이 문 앞에
    const k1 = E.inOut(seg(p, 0.685, 0.75)); // 간판 주소가 밖으로
    const k2 = E.inOut(seg(p, 0.75, 0.8)); // 문패 443이 붙는다
    const k3 = E.inOut(seg(p, 0.8, 0.855)); // 주문 한 줄이 와서 꼬리표를 단다
    const k4 = E.inOut(seg(p, 0.86, 0.96)); // 443 문으로 들어간다
    const breathe = Engine.reduce ? 0.5 : 0.5 + 0.5 * Math.sin(g.t * 2.4);

    /* 서버 한 대: 벽 + 지붕 간판(주소) */
    D.rect(g, F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0, { color: "rgba(95,227,176,0.025)", stroke: C_.server, sw: 1.8, r: 16, glow: 8 });
    D.line(g, F.x0 + 1, F.y0 + L.head - 8, F.x1 - 1, F.y0 + L.head - 8, { color: C_.server, alpha: 0.35 });
    const ax = F.x0 + (m ? 14 : 22);
    const ay = F.y0 + (m ? 26 : 30);
    D.text(g, ADDR3, ax, ay + 6, { px: m ? 17 : 21, w: 800, fam: "mono", color: C_.server, glow: 8 });
    if (!m) D.text(g, "컴퓨터 한 대", F.x1 - 22, ay + 6, { px: 17, w: 800, color: C_.server, align: "right", alpha: 0.8 });
    D.font(g, m ? 17 : 21, 800, MONO);
    const addrW = g.ctx.measureText(ADDR3).width;

    /* 문 서른 몇 개 */
    const web = door03(L, ...L.web);
    const db = door03(L, ...L.db);
    const busyCol = [C_.ink2, "#7aa8ff", C_.amber, C_.server, C_.ink2, "#7aa8ff", C_.amber, C_.ink2, C_.server];
    const busyOpen = (i) => {
      const ph = (i * 0.37) % 1;
      const v = Math.sin((u0 * 2.2 + ph) * Math.PI * 2);
      return u0 <= 0 || u0 >= 1 ? 0 : clamp(v * 1.6) * (1 - seg(u0, 0.85, 1));
    };
    for (let r = 0; r < L.rows; r++)
      for (let c = 0; c < L.cols; c++) {
        const d = door03(L, c, r);
        const isWeb = c === L.web[0] && r === L.web[1];
        const isDb = c === L.db[0] && r === L.db[1];
        let open = 0;
        let col = C_.ink2;
        const bi = L.busy.findIndex(([bc, br]) => bc === c && br === r);
        if (bi >= 0) {
          open = busyOpen(bi);
          col = busyCol[bi % busyCol.length];
        }
        if (isWeb) {
          open = Math.max(busyOpen(1), oWeb);
          col = C_.server;
        }
        if (isDb) {
          open = Math.max(busyOpen(4), oDb);
          col = "#7aa8ff";
        }
        const hot = (isWeb && pWeb > 0.5) || (isDb && pDb > 0.5);
        drawDoor03(g, d, open, col, { hot });
        // 문패: 비어 있고, 두 개에만 번호가 찍힌다
        const pl = d.plate;
        D.rect(g, pl.x, pl.y, pl.w, pl.h, { color: "rgba(243,239,228,0.03)", stroke: C_.line2, sw: 1, r: 3 });
        // 여닫힐 때 조각이 문을 드나든다
        if (open > 0.05 && !(isWeb && oWeb > 0) && !(isDb && oDb > 0)) {
          const t = (u0 * 2.2 + (bi * 0.37) % 1) % 1;
          const dir = bi % 2 ? 1 : -1; // 들어오는 조각 · 나가는 조각
          const f = dir > 0 ? 1 - t : t;
          W.packet(g, d.cx - f * d.w * 1.5, d.cy + d.h * 0.05, { s: m ? 0.6 : 0.78, w: 30, alpha: open * (1 - f * 0.6), glow: 14 });
        }
      }
    // 문패 번호(5432 · 443)
    const plateNum = (d, txt, k, col) => {
      if (k <= 0.01) return;
      const pl = d.plate;
      D.rect(g, pl.x, pl.y, pl.w, pl.h, { color: "rgba(10,12,12,0.6)", stroke: col, sw: 1.3, r: 3, alpha: clamp(k * 1.5), glow: 8 });
      D.text(g, txt, pl.x + pl.w / 2, pl.y + pl.h / 2 + 1, { px: (m ? 13 : 15) * (0.8 + 0.2 * clamp(k)), w: 800, fam: "mono", color: col, align: "center", base: "middle", alpha: clamp(k * 1.5) });
    };
    plateNum(db, "5432", pDb, "#7aa8ff");
    plateNum(web, "443", pWeb, C_.server);

    /* 「포트」: 벽 왼쪽 바깥에서 문 줄을 가리킨다 */
    const d00 = door03(L, 0, 0);
    if (!m) {
      const lx = F.x0 - 18;
      D.text(g, "포트", lx, d00.plate.y + 14, { px: 20, w: 800, color: C_.ink, align: "right" });
      D.line(g, lx + 4, d00.plate.y + 8, d00.plate.x - 4, d00.plate.y + 8, { color: C_.ink2, w: 1.2 });
    } else {
      // 모바일: 간판 줄 오른쪽에 「포트」, 아래 문 줄을 가리키는 짧은 꺾쇠
      const lx = F.x1 - 16;
      D.text(g, "포트", lx, ay + 6, { px: 16, w: 800, color: C_.ink, align: "right" });
      D.line(g, lx - 16, ay + 12, lx - 16, d00.plate.y - 4, { color: C_.ink2, w: 1.2 });
    }

    /* 문 앞에서 기다리는 프로그램(문 아래로 꼬리표가 내려온다) */
    const chip = (d, name, col, k, glow) => {
      if (k <= 0.01) return;
      D.font(g, m ? 14 : 16, 800, SANS);
      const tw = g.ctx.measureText(name).width;
      const w = tw + (m ? 20 : 26);
      const h = m ? 28 : 32;
      const x = clamp(d.cx - w / 2, F.x0 + 6, F.x1 - 6 - w);
      const y = d.y + d.h + 8 + (1 - k) * -12;
      D.line(g, d.cx, d.y + d.h, d.cx, y, { color: col, alpha: k, w: 1.4 });
      D.rect(g, x, y, w, h, { color: "rgba(8,10,11,0.72)", stroke: col, sw: 1.5, r: h / 2, alpha: k, glow: 6 + 14 * glow });
      D.text(g, name, x + w / 2, y + h / 2 + 1, { px: m ? 14 : 16, w: 800, color: col, align: "center", base: "middle", alpha: k });
    };
    chip(web, "웹 서버", C_.server, cWeb, cWeb >= 1 ? breathe * 0.6 + k4 * 0.8 : 0);
    chip(db, "PostgreSQL", "#7aa8ff", cDb, cDb >= 1 ? breathe * 0.6 : 0);

    /* 한 쌍: 간판 주소 + 문패 443 → 203.0.113.10:443. 주문 한 줄이 그 꼬리표를 달고 443 문으로 들어간다 */
    const pairY = m ? G.y + G.h * 0.325 : web.cy;
    const pairX = m ? G.x + G.w * 0.5 : G.x + (F.x0 - G.x) * 0.52;
    const pf = m ? 17 : 21;
    D.font(g, pf, 800, MONO);
    const wA = g.ctx.measureText(ADDR3).width;
    const wC = g.ctx.measureText(":").width;
    const wP = g.ctx.measureText("443").width;
    const fw = wA + wC + wP;
    const rowS = m ? 0.95 : 1.05;
    const half = m ? 130 : 152;
    let rx = lerp(G.x - half - 30, pairX, k3);
    let ry = pairY;
    let rs = rowS;
    let ra = k3 > 0 ? 1 : 0;
    if (k4 > 0) {
      rx = lerp(pairX, web.cx, k4);
      ry = lerp(pairY, web.cy, k4) - Math.sin(k4 * Math.PI) * (m ? 30 : 50);
      rs = lerp(rowS, 0.25, E.inOut(seg(k4, 0.55, 1)));
      ra = 1 - seg(k4, 0.85, 1);
    }
    const ts = rs / rowS;
    const TY = (k4 > 0 ? ry : pairY) - (m ? 31 : 38) * ts;
    const TL = (k4 > 0 ? rx : pairX) - (fw * ts) / 2;
    const ta = k4 > 0 ? ra : 1;
    const tagStyle = { w: 800, fam: "mono", color: C_.server, align: "left", base: "middle", alpha: ta, glow: 10, stroke: 5 };
    if (k1 > 0.01) D.text(g, ADDR3, lerp(ax, TL, k1), lerp(ay + 6 - pf * 0.36, TY, k1), { ...tagStyle, px: pf * ts });
    if (k2 > 0.01) {
      const px0 = web.plate.x + web.plate.w / 2 - wP / 2;
      const py0 = web.plate.y + web.plate.h / 2;
      D.text(g, "443", lerp(px0, TL + (wA + wC) * ts, k2), lerp(py0, TY, k2), { ...tagStyle, px: pf * ts });
      D.text(g, ":", TL + wA * ts, TY, { ...tagStyle, px: pf * ts, color: C_.ink, alpha: ta * clamp((k2 - 0.6) / 0.4) });
    }
    if (ra > 0.01) W.row(g, rx, ry, { s: rs, alpha: ra, glow: 18 });
    // 들어간 뒤: 443 문이 한 번 빛난다
    if (k4 >= 1) D.rect(g, web.x - 4, web.y - 4, web.w + 8, web.h + 8, { stroke: C_.row, sw: 2, r: 5, glow: 22 });

    /* 시선 자리 */
    g.mark("port", m ? F.x1 - 32 : F.x0 - 40, m ? ay : d00.plate.y + 8);
    g.mark("web", web.cx, web.plate.y);
    g.mark("pair", ax + addrW / 2, ay - 8);
  },
});
