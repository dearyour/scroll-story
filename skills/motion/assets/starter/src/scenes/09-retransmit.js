/* s09 잃어버린 조각 — 주문 한 줄이 번호 붙은 조각 1 ~ 5로 갈라져 길을 건너가다가 3번이 빨간 연기로 사라져요.
   받는 쪽 칸에는 도착한 순서대로 1 2 4 5가 앉아요. 받는 쪽이 「받음 1·2·4·5」를 돌려보내면 보낸 쪽 사본에 확인 표시가 켜지고,
   답이 없는 3번만 빨갛게 남았다가 다시 날아와 맨 끝(1 2 4 5 3)에 앉아요. 마지막에 3번이 4 · 5를 건너뛰어 제자리로 들어가고,
   다섯 조각이 다시 주문 한 줄로 붙어 프로그램 칸으로 내려가요. */

const LOST09 = 2; // 사라지는 조각(3번)의 자리
const ORDER09 = [0, 1, 3, 4]; // 처음 도착한 순서(1 2 4 5)

function lay09(g) {
  const { G, m } = g;
  if (m) {
    const cw = 50;
    const lx = (i) => G.x + 98 + i * cw;
    const yA = G.y + 250;
    const yT = G.y + 480;
    return { m, cw, s: 1.15, pw: 40, lx, tx: lx, yA, yT, hostX: G.x + 36, hw: 62, hh: 44, lossY: (yA + yT) / 2 };
  }
  const cw = 76;
  const yM = G.y + G.h * 0.44;
  const sX = G.x + G.w - 56;
  const lx = (i) => G.x + 150 + i * cw;
  const tx = (j) => sX - 128 - (4 - j) * cw;
  // 보낸 쪽 사본은 길 아래 선반에 둔다(길 위는 글 자리).
  return { m, cw, s: 1.5, pw: 42, lx, tx, yM, yLd: yM + 78, lX: G.x + 56, sX };
}

/** 빨간 연기: k 0 → 1로 퍼지며 옅어진다. */
function puff09(g, x, y, k, big = 1) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 14; i++) {
    const h = hash(i * 977 + 13);
    const a = ((h % 1000) / 1000) * Math.PI * 2;
    const sp = (0.5 + ((h >> 10) % 100) / 200) * (g.m ? 30 : 46) * big;
    const kk = E.out(k);
    D.dot(g, x + Math.cos(a) * sp * kk, y + Math.sin(a) * sp * kk - kk * 14, (3 + kk * (g.m ? 7 : 11)) * big, { color: C_.bad, alpha: (1 - k) * 0.55, glow: 14 });
  }
  if (k < 0.35) D.dot(g, x, y, (g.m ? 14 : 20) * (1 + k * 2), { fill: false, ring: C_.bad, ringW: 2.5, alpha: 1 - k / 0.35 });
}

/** 확인 표시(✓)를 선으로 그린다. */
function check09(g, x, y, s, color, a) {
  if (a <= 0.01) return;
  D.poly(g, [[x - 6 * s, y], [x - 1.5 * s, y + 5 * s], [x + 7 * s, y - 6 * s]], 1, { color, w: 2.4, alpha: a, glow: 8 });
}

scene({
  id: "s09",
  len: 340,
  ...T("s09", [0, 0.3, 0.64]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay09(g);
    const ps = { s: L.s, w: L.pw };
    // 박자 1: 한 줄 → 다섯 조각 → 출발(3번은 길에서 사라짐)
    const kSplit = E.inOut(seg(p, 0.025, 0.075));
    const dep = (i) => 0.08 + i * 0.022;
    const fly = (i) => seg(p, dep(i), dep(i) + 0.1);
    const LOSS_F = 0.5; // 3번은 길 가운데에서 사라진다
    // 박자 2: 받음 → 확인 표시 → 답 없음 → 다시 보냄
    const kAck = E.inOut(seg(p, 0.32, 0.43));
    const kChk = seg(p, 0.43, 0.475);
    const kNo = E.stamp(seg(p, 0.465, 0.5));
    const kRe = E.inOut(seg(p, 0.505, 0.61));
    // 박자 3: 3번이 제자리로 → 한 줄로 붙음 → 프로그램으로
    const kSort = E.inOut(seg(p, 0.66, 0.78));
    const kFuse = E.inOut(seg(p, 0.8, 0.86));
    const kProg = E.reveal(seg(p, 0.82, 0.88));
    const kDown = E.inOut(seg(p, 0.87, 0.96));

    // 좌표: 사본(보낸 쪽) · 도착 칸(받는 쪽) · 길
    const ledger = (i) => (m ? [L.lx(i), L.yA] : [L.lx(i), L.yLd]);
    const slot = (j) => (m ? [L.tx(j), L.yT] : [L.tx(j), L.yM]);
    // 조각 하나가 사본 자리에서 도착 칸까지 가는 길: 데스크톱은 길로 내려앉아 오른쪽으로, 모바일은 아래로 떨어진다.
    const route = (from, to, k) => {
      if (m) return [lerp(from[0], to[0], E.inOut(k)), lerp(from[1], to[1], k)];
      if (k < 0.22) {
        const e = E.inOut(k / 0.22);
        return [from[0] + e * 36, lerp(from[1], L.yM, e)];
      }
      return [lerp(from[0] + 36, to[0], E.inOut((k - 0.22) / 0.78)), L.yM];
    };

    // ── 길 ──
    if (m) {
      for (let i = 0; i < 5; i++) D.line(g, L.lx(i), L.yA + 16, L.tx(i), L.yT - 16, { color: C_.line2, w: 1, dash: [3, 7] });
    } else D.line(g, L.lX + 56, L.yM, L.sX - 56, L.yM, { color: C_.router, w: 1.5, alpha: 0.35, dash: [4, 7] });

    // ── 컴퓨터 두 대 ──
    const hostLab = (x, y, name, role, color) => {
      D.text(g, name, x, y, { px: m ? 14 : 16, w: 800, color, align: "center" });
      D.text(g, role, x, y + (m ? 17 : 20), { px: m ? 13 : 14, w: 700, color: C_.ink3, align: "center" });
    };
    if (m) {
      W.host(g, L.hostX, L.yA, null, C_.client, { w: L.hw, h: L.hh });
      W.host(g, L.hostX, L.yT, null, C_.server, { w: L.hw, h: L.hh });
      hostLab(L.hostX, L.yA + 42, "노트북", "보낸 쪽", C_.client);
      hostLab(L.hostX, L.yT + 42, "서버", "받는 쪽", C_.server);
    } else {
      W.host(g, L.lX, L.yM, null, C_.client, { w: 104, h: 58 });
      W.host(g, L.sX, L.yM, null, C_.server, { w: 104, h: 58 });
      hostLab(L.lX, L.yM + 52, "노트북", "보낸 쪽", C_.client);
      hostLab(L.sX, L.yM + 52, "서버", "받는 쪽", C_.server);
    }

    // ── 도착 칸 자리(옅은 점선 다섯 칸) ──
    for (let j = 0; j < 5; j++) {
      const [x, y] = slot(j);
      const w = L.pw * L.s + 8;
      const h = 22 * L.s + 8;
      D.rect(g, x - w / 2, y - h / 2, w, h, { stroke: C_.line2, sw: 1, r: 6, dash: [3, 4], alpha: 1 - kFuse });
    }

    // ── 보낸 쪽 사본: 처음엔 주문 한 줄, 갈라지면 조각 다섯. 떠난 뒤엔 점선 사본으로 남는다 ──
    const cx = (L.lx(0) + L.lx(4)) / 2;
    const cy = ledger(0)[1];
    if (kSplit < 1) W.row(g, cx, cy, { s: m ? 1 : 1.15, alpha: 1 - kSplit, glow: 18 });
    for (let i = 0; i < 5; i++) {
      if (kSplit <= 0) break;
      const [lx, ly] = ledger(i);
      const sent = p >= dep(i);
      const x = lerp(cx, lx, kSplit);
      if (!sent) {
        W.packet(g, x, ly, { ...ps, label: String(i + 1), alpha: kSplit });
        continue;
      }
      // 사본: 받음이 오면 확인(민트), 3번만 답 없음(빨강)
      const ok = i !== LOST09 ? clamp(kChk * 5 - [0, 1, 0, 2, 3][i]) : 0;
      const col = i === LOST09 && kNo > 0 ? C_.bad : ok > 0 ? C_.server : C_.ink3;
      const w = L.pw * L.s;
      const h = 22 * L.s;
      D.rect(g, lx - w / 2, ly - h / 2, w, h, { stroke: col, sw: 1.4, r: 5, dash: ok > 0 || (i === LOST09 && kNo > 0) ? undefined : [3, 3], alpha: 0.9 });
      D.text(g, String(i + 1), lx, ly + 5 * L.s, { px: 12 * L.s, w: 800, fam: "mono", color: col, align: "center" });
      check09(g, lx, ly - h / 2 - (m ? 11 : 16), m ? 0.9 : 1.3, C_.server, ok);
    }
    // 3번: 답 없음
    if (kNo > 0) {
      const [lx, ly] = ledger(LOST09);
      D.text(g, "답 없음", lx, ly + (m ? -20 : 44), { px: (m ? 14 : 16) * (0.8 + 0.2 * kNo), w: 900, color: C_.bad, align: "center", alpha: Math.min(1, kNo * 1.5) * (1 - seg(p, 0.6, 0.64)), stroke: 4 });
    }

    // ── 날아가는 조각 ──
    // 도착한 조각이 칸 안에서 놓일 자리: 처음엔 도착 순서(1 2 4 5 · 3), 박자 3에서 번호 순서로
    const restJ = (i) => (i === LOST09 ? 4 : ORDER09.indexOf(i));
    const sortedPos = (i) => {
      const [ax, ay] = slot(restJ(i));
      if (kSort <= 0) return [ax, ay];
      const [bx, by] = slot(i);
      const x = lerp(ax, bx, kSort);
      // 3번은 4 · 5를 건너뛰어 들어간다(데스크톱은 아래로, 모바일은 위로 둥글게)
      const lift = i === LOST09 ? Math.sin(kSort * Math.PI) * (m ? -34 : 54) : 0;
      return [x, lerp(ay, by, kSort) + lift];
    };
    const tray = [];
    for (let i = 0; i < 5; i++) {
      if (p < dep(i)) continue;
      const k = fly(i);
      if (i === LOST09) {
        // 처음 보낸 3번: 길 가운데에서 사라진다
        if (k < LOSS_F) {
          const [x, y] = route(ledger(i), slot(4), k);
          W.packet(g, x, y, { ...ps, label: "3" });
        } else {
          const [x, y] = route(ledger(i), slot(4), LOSS_F);
          const kp = (k - LOSS_F) / (1 - LOSS_F);
          puff09(g, x, y, kp);
          const la = E.out(clamp(kp * 2)) * (1 - kNo * 0.6);
          D.text(g, "사라짐", m ? x + 26 : x, y + (m ? 5 : -32), { px: m ? 14 : 17, w: 800, color: C_.bad, align: m ? "left" : "center", alpha: la, stroke: 4 });
        }
        continue;
      }
      if (k < 1) {
        const [x, y] = route(ledger(i), slot(restJ(i)), k);
        W.packet(g, x, y, { ...ps, label: String(i + 1) });
      } else tray.push(i);
    }
    // 다시 보낸 3번
    if (kRe > 0) {
      if (kRe < 1) {
        const [x, y] = route(ledger(LOST09), slot(4), kRe);
        W.packet(g, x, y, { ...ps, label: "3", glow: 16 });
        D.text(g, "다시 보냄", x, y - (m ? 20 : 30), { px: m ? 13 : 16, w: 800, color: C_.row, align: "center", alpha: clamp(kRe * 6) * clamp((1 - kRe) * 6), stroke: 4 });
      } else tray.push(LOST09);
    }

    // ── 받음: 받는 쪽이 받은 번호를 돌려보낸다 ──
    if (kAck > 0 && kAck < 1) {
      const txt = "받음 1·2·4·5";
      const from = m ? [(L.tx(0) + L.tx(4)) / 2 + 10, L.yT - 34] : [L.tx(0) - 70, L.yM];
      const to = m ? [(L.lx(0) + L.lx(4)) / 2 + 10, L.yA + 34] : [(L.lx(0) + L.lx(4)) / 2, L.yM];
      const x = lerp(from[0], to[0], kAck);
      const y = lerp(from[1], to[1], kAck);
      const fpx = m ? 13 : 17;
      D.font(g, fpx, 800, MONO);
      const w = g.ctx.measureText(txt).width + 24;
      const h = m ? 24 : 32;
      D.rect(g, x - w / 2, y - h / 2, w, h, { color: "rgba(10,24,20,0.95)", stroke: C_.server, sw: 1.6, r: h / 2, glow: 16 });
      D.text(g, txt, x, y + fpx * 0.36, { px: fpx, w: 800, fam: "mono", color: C_.server, align: "center" });
    }

    // ── 도착 칸의 조각들: 박자 3에서 번호 순서로 → 한 줄로 붙어 프로그램 칸으로 ──
    const rowY = m ? L.yT : lerp(L.yM, L.yM + 150, kDown);
    const rowX = (slot(0)[0] + slot(4)[0]) / 2;
    if (kFuse < 1) {
      tray
        .sort((a, b) => (a === LOST09) - (b === LOST09))
        .forEach((i) => {
          const [x, y] = sortedPos(i);
          const glowI = kSort >= 1 ? 10 + 14 * clamp(seg(p, 0.78, 0.8) * 5 - i) : 8;
          W.packet(g, lerp(x, rowX, kFuse), lerp(y, rowY, kFuse), { ...ps, label: String(i + 1), alpha: 1 - kFuse * 0.9, glow: glowI });
        });
    }
    // 프로그램 칸
    if (kProg > 0) {
      if (m) {
        const bx = L.tx(0) - 32;
        const bw = L.tx(4) + 32 - bx;
        W.box(g, bx, L.yT - 30, bw, 60, null, C_.server, { alpha: kProg, r: 12 });
        D.text(g, "프로그램", bx + 4, L.yT - 40, { px: 14, w: 800, color: C_.server, alpha: kProg });
      } else {
        const bw = slot(4)[0] - slot(0)[0] + 120;
        W.box(g, rowX - bw / 2, L.yM + 104, bw, 84, "프로그램", C_.server, { alpha: kProg, px: 17 });
      }
    }
    if (kFuse > 0) W.row(g, rowX, rowY + (m ? 0 : 6 * kDown), { s: m ? 1 : 1.15, alpha: kFuse, glow: 22 });

    g.mark("lost", cx, cy);
    g.mark("ack", m ? (L.tx(0) + L.tx(4)) / 2 : (slot(0)[0] + slot(4)[0]) / 2, m ? L.yT : L.yM);
    g.mark("order", ...slot(4));
  },
});
