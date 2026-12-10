/* s10 UDP — 위는 TCP 시간축: 악수 · 번호 붙은 조각 · 확인 · 다시 보낸 화살로 빽빽해요. 아래 UDP 시간축에서는 「지금」 선이 지나가며
   조각 다섯 개가 나란한 사선으로만 쏘아지고, 3번은 빨간 연기로 사라진 채 끝나요(다시 보내지 않음). UDP가 「끝」난 때에 TCP는 아직 악수 중이에요.
   TCP가 걷히면 그 자리에 영상 통화 · 게임 · DNS 질문 세 줄기가 빠르게 흘러요. 마지막에 영상 통화 줄에서 사람 얼굴 한 프레임이
   날아가다 조각 세 개를 잃고도 그대로 도착해, 빠진 칸이 뚫린 채로 화면에 앉아요. */

const UDP_SEND10 = [0, 0.16, 0.32, 0.48, 0.64]; // 조각 1 ~ 5를 보내는 때(시간 단위 = 편도 한 번)
const UDP_END10 = 1.64;
const TCP_END10 = 6.9;
/** TCP 시간축 화살: [보낸 때, 받는 때, 방향(0 = 노트북 → 서버), 종류, 사라짐] */
const TCP10 = [
  [0, 1, 0, "hs"],
  [1, 2, 1, "hs"],
  [2, 3, 0, "hs"],
  ...[0, 1, 2, 3, 4].map((i) => [2.05 + i * 0.16, 3.05 + i * 0.16, 0, "data", i === 2]),
  ...[0, 1, 3, 4].map((i) => [3.05 + i * 0.16, 4.05 + i * 0.16, 1, "ack"]),
  [4.9, 5.9, 0, "re"],
  [5.9, 6.9, 1, "ack"],
];
/** 영상 한 프레임(10 × 6 칸): 0 배경, 1 얼굴, 2 몸. 사라지는 칸 세 개. */
const FACE10 = ["0000110000", "0001111000", "0001111000", "0000110000", "0022222200", "0222222220"];
const LOSE10 = [
  [2, 4, 0.32],
  [4, 7, 0.52],
  [1, 5, 0.68],
];

function lay10(g) {
  const { G, m } = g;
  if (m) {
    const x0 = G.x + 58;
    const avail = G.x + G.w - 8 - x0;
    const yT1 = G.y + 52;
    const yU1 = G.y + 340;
    return { m, x0, avail, D: avail / 7.1, yT1, yT2: yT1 + 64, yU1, yU2: yU1 + 120, rails: [G.y + 40, G.y + 92, G.y + 150], tile: 19 };
  }
  const x0 = G.x + 160;
  const avail = G.x + G.w - 24 - x0;
  const yT1 = G.y + 62;
  const yU2 = G.y + G.h - 54;
  return { m, x0, avail, D: avail / 7.1, yT1, yT2: yT1 + 96, yU1: yU2 - 120, yU2, rails: [G.y + 40, G.y + 96, G.y + 152], tile: 23 };
}

function puff10(g, x, y, k, big = 1) {
  if (k <= 0 || k >= 1) return;
  const kk = E.out(k);
  for (let i = 0; i < 12; i++) {
    const h = hash(i * 613 + 7);
    const a = ((h % 1000) / 1000) * Math.PI * 2;
    const sp = (0.5 + ((h >> 10) % 100) / 200) * (g.m ? 22 : 36) * big;
    D.dot(g, x + Math.cos(a) * sp * kk, y + Math.sin(a) * sp * kk - kk * 10, (2.5 + kk * (g.m ? 6 : 9)) * big, { color: C_.bad, alpha: (1 - k) * 0.55, glow: 12 });
  }
  if (k < 0.35) D.dot(g, x, y, (g.m ? 10 : 15) * (1 + k * 2), { fill: false, ring: C_.bad, ringW: 2, alpha: 1 - k / 0.35 });
}

/** 시간축 하나(노트북 줄 · 서버 줄 + 이름표). */
function lanes10(g, L, y1, y2, tag, a) {
  if (a <= 0.01) return;
  const { m, x0, avail } = L;
  D.line(g, x0 - (m ? 4 : 70), y1, x0 + avail + 8, y1, { color: C_.line2, w: 1.4, alpha: a });
  D.line(g, x0 - (m ? 4 : 70), y2, x0 + avail + 8, y2, { color: "rgba(95,227,176,0.26)", w: 1.4, alpha: a });
  if (m) {
    D.text(g, "노트북", x0 - 7, y1 + 5, { px: 13, w: 800, color: C_.client, align: "right", alpha: a });
    D.text(g, "서버", x0 - 7, y2 + 5, { px: 13, w: 800, color: C_.server, align: "right", alpha: a });
    D.text(g, tag, g.G.x, y1 - 12, { px: 16, w: 900, color: C_.ink, alpha: a });
  } else {
    const hx = g.G.x + 44;
    W.host(g, hx, y1, null, C_.client, { w: 80, h: 40, alpha: a });
    W.host(g, hx, y2, null, C_.server, { w: 80, h: 40, alpha: a });
    D.text(g, "노트북", hx + 48, y1 - 10, { px: 15, w: 800, color: C_.client, alpha: a });
    D.text(g, "서버", hx + 48, y2 + 24, { px: 15, w: 800, color: C_.server, alpha: a });
    D.text(g, tag, hx + 48, (y1 + y2) / 2 + 9, { px: 24, w: 900, color: C_.ink, alpha: a });
  }
}

/** 시간축 위 화살 한 개. k = 그어진 비율. */
function arrow10(g, A, B, k, color, a, w) {
  if (k <= 0 || a <= 0.01) return;
  if (k >= 1) D.arrow(g, A[0], A[1], B[0], B[1], { color, w, head: g.m ? 7 : 10, alpha: a, glow: 6 });
  else {
    const x = lerp(A[0], B[0], k);
    const y = lerp(A[1], B[1], k);
    D.line(g, A[0], A[1], x, y, { color, w, alpha: a, glow: 8 });
    D.dot(g, x, y, g.m ? 3.5 : 5, { color, alpha: a, glow: 16 });
  }
}

/** 영상 한 프레임. (x, y) = 왼쪽 위. gone(j) = 사라진 칸이면 0 → 1(사라짐 진행). */
function frame10(g, x, y, ts, a, holes) {
  const c = { 0: "rgba(122,168,255,0.16)", 1: C_.amber, 2: C_.ram };
  FACE10.forEach((row, r) =>
    [...row].forEach((v, k) => {
      const hole = holes(r, k);
      const tx = x + k * ts;
      const ty = y + r * ts;
      if (hole >= 1) {
        D.rect(g, tx + 1.5, ty + 1.5, ts - 3, ts - 3, { color: "rgba(4,4,5,0.95)", stroke: C_.bad, sw: 1.4, r: 3, dash: [3, 3], alpha: a });
        return;
      }
      D.rect(g, tx + 1.5, ty + 1.5, ts - 3, ts - 3, { color: c[v], r: 3, alpha: a * (v === "0" ? 1 : 0.85) * (1 - hole) });
    }),
  );
}

scene({
  id: "s10",
  len: 330,
  ...T("s10", [0, 0.33, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay10(g);
    const { x0, D: Dt } = L;
    const PT = (t, d) => [x0 + t * Dt, d ? L.yT2 : L.yT1];
    const PU = (t, d) => [x0 + t * Dt, d ? L.yU2 : L.yU1];
    // 박자 1: UDP 「지금」 선이 지나간다 → 끝 표시
    const tau = 1.85 * seg(p, 0.03, 0.22);
    const kEnd = E.stamp(seg(p, 0.22, 0.27));
    // 박자 2: TCP가 걷히고 세 줄기가 흐른다
    const tcpA = 1 - E.inOut(seg(p, 0.35, 0.43));
    const kRail = E.reveal(seg(p, 0.42, 0.5));
    const flow = p * 26; // 스크롤에 묶인 흐름(읽는 동안에는 멈춘다)
    // 박자 3: 다른 두 줄은 옅어지고 영상 한 프레임이 날아간다
    const dimOther = 1 - 0.85 * E.inOut(seg(p, 0.67, 0.72));
    const kFly = E.inOut(seg(p, 0.71, 0.92));
    const kDock = E.stamp(seg(p, 0.92, 0.96));

    // ── TCP 시간축(빽빽): 읽는 동안 이미 다 그려져 있다 ──
    if (tcpA > 0.01) {
      lanes10(g, L, L.yT1, L.yT2, "TCP", tcpA);
      for (const [t1, t2, dir, kind, lost] of TCP10) {
        const A = PT(t1, dir);
        const B = PT(t2, 1 - dir);
        const col = kind === "data" || kind === "re" ? C_.row : dir ? C_.server : C_.client;
        if (lost) {
          const mid = [lerp(A[0], B[0], 0.5), lerp(A[1], B[1], 0.5)];
          D.line(g, A[0], A[1], mid[0], mid[1], { color: C_.row, w: m ? 1.4 : 1.8, alpha: tcpA * 0.85 });
          D.text(g, "×", mid[0] + (m ? 4 : 6), mid[1] + (m ? 5 : 7), { px: m ? 14 : 18, w: 900, color: C_.bad, alpha: tcpA });
        } else arrow10(g, A, B, 1, col, tcpA * 0.85, m ? 1.4 : 1.8);
      }
      const lab = (s, t, below, color = C_.ink2) => {
        const [x, y] = PT(t, below);
        D.text(g, s, x, below ? y + (m ? 17 : 22) : y - (m ? 8 : 11), { px: m ? 13 : 15, w: 800, color, align: "center", alpha: tcpA });
      };
      lab("악수", 1, 0);
      lab("번호", 3.37, 1, C_.row);
      lab("확인", 4.35, 0, C_.server);
      lab("다시", 5.9, 1, C_.row);
      // UDP가 끝난 때(점선)와 TCP가 끝난 때
      const [ux] = PT(UDP_END10, 0);
      const [tx] = PT(TCP_END10, 0);
      D.line(g, ux, L.yT1 - 6, ux, L.yT2 + 6, { color: C_.amber, w: 1.6, dash: [4, 5], alpha: tcpA * kEnd });
      D.line(g, tx, L.yT1 - 6, tx, L.yT2 + 6, { color: C_.amber, w: 1.6, alpha: tcpA });
      D.text(g, "끝", tx - 6, L.yT1 - (m ? 8 : 11), { px: m ? 13 : 15, w: 900, color: C_.amber, align: "right", alpha: tcpA });
    }

    // ── UDP 시간축: 연결 없이 조각만 나란히 ──
    lanes10(g, L, L.yU1, L.yU2, "UDP", 1);
    UDP_SEND10.forEach((t1, i) => {
      const A = PU(t1, 0);
      const B = PU(t1 + 1, 1);
      const k = clamp(tau - t1);
      if (i === 2) {
        arrow10(g, A, B, Math.min(k, 0.5), C_.row, 1, m ? 1.8 : 2.4);
        const kp = clamp((tau - t1 - 0.5) / 0.6);
        const mid = [lerp(A[0], B[0], 0.5), lerp(A[1], B[1], 0.5)];
        puff10(g, mid[0], mid[1], kp);
        if (k >= 0.5) {
          D.text(g, "×", mid[0] + (m ? 4 : 6), mid[1] + (m ? 5 : 7), { px: m ? 14 : 18, w: 900, color: C_.bad });
          // 도착했어야 할 자리: 빈 고리 + 「사라짐」(다시 오지 않는다)
          const la = E.out(clamp(kp * 2));
          D.dot(g, B[0], B[1], m ? 6 : 8, { fill: false, ring: C_.bad, ringW: 1.6, alpha: la });
          D.text(g, "사라짐", B[0], B[1] + (m ? 22 : 28), { px: m ? 13 : 16, w: 800, color: C_.bad, align: "center", alpha: la });
        }
      } else arrow10(g, A, B, k, C_.row, 1, m ? 1.8 : 2.4);
    });
    // 지금 선
    if (tau > 0 && tau < 1.84) {
      const [nx] = PU(tau, 0);
      D.line(g, nx, L.yU1 - 10, nx, L.yU2 + 10, { color: C_.ink, w: 1, alpha: 0.5 });
    }
    // UDP 끝
    if (kEnd > 0) {
      const [ux] = PU(UDP_END10, 0);
      D.line(g, ux, L.yU1 - 10, ux, L.yU2 + 8, { color: C_.amber, w: 2, alpha: Math.min(1, kEnd), glow: 10 });
      D.text(g, "끝", ux + 7, L.yU1 - (m ? 6 : 8), { px: (m ? 14 : 17) * (0.8 + 0.2 * kEnd), w: 900, color: C_.amber, alpha: Math.min(1, kEnd) });
    }

    // ── 세 줄기: 게임 · DNS 질문 · 영상 통화 ──
    if (kRail > 0) {
      const names = ["게임", "DNS 질문", "영상 통화"];
      const x1 = x0 + L.avail;
      L.rails.forEach((ry, i) => {
        const a = kRail * (i < 2 ? dimOther : 1);
        const re = lerp(x0, x1, kRail);
        D.line(g, x0, ry, re, ry, { color: i === 1 ? C_.dns : C_.row, w: i === 2 ? 2.4 : 1.4, alpha: (i === 2 ? 0.8 : 0.45) * a });
        if (kRail > 0.98) D.arrow(g, x1 - 14, ry, x1 + 4, ry, { color: i === 1 ? C_.dns : C_.row, w: 1.4, head: 9, alpha: 0.6 * a });
        if (m) D.text(g, names[i], G.x, ry - 9, { px: 13, w: 800, color: i === 1 ? C_.dns : C_.ink, alpha: a });
        else D.text(g, names[i], x0 - 16, ry + 6, { px: 17, w: 800, color: i === 1 ? C_.dns : C_.ink, align: "right", alpha: a });
      });
      const span = L.avail - 20;
      const sA = kRail * seg(p, 0.44, 0.5);
      // 게임: 작은 조각이 촘촘하고 빠르게
      for (let j = 0; j < (m ? 9 : 16); j++) {
        const u = (flow * 1.9 + j / (m ? 9 : 16)) % 1;
        D.rect(g, x0 + u * span - 5, L.rails[0] - 5, 10, 10, { color: C_.row, r: 2, alpha: sA * dimOther * 0.9, glow: 8 });
      }
      // DNS 질문: 이름을 묻고 주소가 돌아온다
      {
        const u = (flow * 0.55) % 1;
        const q = u < 0.5;
        const k = q ? u / 0.5 : 1 - (u - 0.5) / 0.5;
        const txt = q ? "order.example.com" : "203.0.113.10";
        const fpx = m ? 13 : 15;
        D.font(g, fpx, 800, MONO);
        const w = g.ctx.measureText(txt).width + 18;
        const x = x0 + w / 2 + E.inOut(k) * (span - w);
        D.rect(g, x - w / 2, L.rails[1] - 12, w, 24, { color: "rgba(30,24,8,0.95)", stroke: C_.dns, sw: 1.3, r: 12, alpha: sA * dimOther });
        D.text(g, txt, x, L.rails[1] + fpx * 0.36, { px: fpx, w: 800, fam: "mono", color: C_.dns, align: "center", alpha: sA * dimOther });
      }
      // 영상 통화: 네모 조각이 끊임없이(프레임이 날아가면 걷힌다)
      const vA = sA * (1 - seg(p, 0.67, 0.71));
      for (let j = 0; j < (m ? 6 : 10); j++) {
        const u = (flow * 1.2 + j / (m ? 6 : 10)) % 1;
        D.rect(g, x0 + u * span - 8, L.rails[2] - 8, 16, 16, { color: "rgba(255,194,74,0.25)", stroke: C_.amber, sw: 1, r: 3, alpha: vA });
      }
    }

    // ── 영상 한 프레임: 조각 몇 개를 잃고도 그대로 도착한다 ──
    const ts = L.tile;
    const FW = 10 * ts;
    const FH = 6 * ts;
    const ry = L.rails[2];
    const fx = lerp(x0 + 4, x0 + L.avail - FW - 6, kFly);
    const fy = ry - 10 - FH;
    if (p >= 0.66) {
      // 도착 자리
      D.rect(g, x0 + L.avail - FW - 12, fy - 6, FW + 12, FH + 12, { stroke: C_.line2, sw: 1.2, r: 8, dash: [4, 5] });
      const holes = (r, k) => {
        const j = LOSE10.findIndex(([rr, kk]) => rr === r && kk === k);
        return j < 0 ? 0 : clamp((kFly - LOSE10[j][2]) / 0.06);
      };
      frame10(g, fx, fy, ts, 1, holes);
      for (const [r, k, f] of LOSE10) {
        const kp = clamp((kFly - f) / 0.2);
        // 사라지는 칸은 빨간 연기로 뒤에 남는다(그 자리의 길 위)
        if (kp > 0 && kp < 1) puff10(g, lerp(x0 + 4, x0 + L.avail - FW - 6, f) + k * ts + ts / 2, fy + r * ts + ts / 2, kp, 0.7);
      }
      if (kDock > 0) {
        const [r, k] = LOSE10[0];
        const hx = fx + k * ts;
        const hy = fy + r * ts + ts / 2;
        D.line(g, hx - 6, hy, hx - (m ? 30 : 46), hy, { color: C_.bad, w: 1.4, alpha: Math.min(1, kDock) });
        D.text(g, "빠진 조각", hx - (m ? 34 : 52), hy + 5, { px: (m ? 14 : 17) * (0.8 + 0.2 * kDock), w: 900, color: C_.bad, align: "right", alpha: Math.min(1, kDock), stroke: 4 });
      }
    }

    g.mark("udp", ...PU(0, 0));
    g.mark("fast", PU(UDP_END10, 0)[0], L.yU1 - 10);
    g.mark("lose", x0 + 4 + FW / 2, ry);
  },
});
