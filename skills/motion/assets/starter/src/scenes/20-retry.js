/* s20 타임아웃과 재시도 — 위 줄은 노트북, 아래 줄은 서버, 시간은 오른쪽으로 흐른다.
   주문 한 줄이 패킷이 되어 서버로 내려가다 사라지고, 노트북의 기다림 막대가 빨간 타임아웃 벽까지 자라다 벽에 닿는 순간 끊긴다.
   화면이 줌아웃되면 실패 → 1초 쉬고 다시 → 실패 → 2초 → 다시 … 간격 괄호가 1 : 2 : 4로 아코디언처럼 벌어진다.
   세 번째 주문은 서버에 닿아 「고유 번호」 장부에 order-7f3a가 적히지만 답이 길에서 사라진다. 4초 뒤 네 번째 주문이 도착하면
   장부의 같은 번호와 맞부딪쳐 「중복」으로 걸러지고, 서버는 저장해 둔 답만 돌려준다. 장부에는 끝까지 한 줄뿐이다. */
const A = [0, 0.3, 0.68];
const TR = 0.35; // 노트북 → 서버 가는 시간(장면 단위)
const TO = 1; // 기다리는 한도
const TRY = [
  { t: 0, kind: "lost" },
  { t: 2, kind: "lost" },
  { t: 5, kind: "reply-lost" },
  { t: 10, kind: "dup" },
];
const GAPS = [
  { a: 1, b: 2, label: "1초" },
  { a: 3, b: 5, label: "2초" },
  { a: 6, b: 10, label: "4초" },
];
const ID = "order-7f3a";
const T_END = 11.05;

function lay(g) {
  const { G, m } = g;
  if (m) {
    const xa = G.x + 4;
    const xb = G.x + G.w - 4;
    const yS = G.y + G.h * 0.6;
    return { m, xa, xb, yL: G.y + G.h * 0.36, yS, led: { x: xb - 196, y: yS + 24, w: 196, h: 70 } };
  }
  const xa = G.x + 112;
  const xb = G.x + G.w - 16;
  const yS = G.y + G.h * 0.78;
  return { m, xa, xb, yL: G.y + G.h * 0.42, yS, led: { x: xb - 280, y: yS + 28, w: 280, h: 96 } };
}

/** 장면 진행률 → 장면 시간(now)과 확대 정도(zk). */
function clock(p) {
  if (p < A[1]) return { now: 1.12 * seg(p, 0.02, A[1] - 0.03), zk: 0 };
  if (p < A[2]) return { now: 1.12 + (10.08 - 1.12) * seg(p, A[1] + 0.08, A[2] - 0.03), zk: E.inOut(seg(p, A[1] + 0.02, A[1] + 0.075)) };
  return { now: 10.08 + (T_END - 10.08) * seg(p, A[2] + 0.02, 0.97), zk: 1 };
}

function cross(g, x, y, r, color, a = 1) {
  D.line(g, x - r, y - r, x + r, y + r, { color, w: 3, alpha: a, glow: 10 });
  D.line(g, x - r, y + r, x + r, y - r, { color, w: 3, alpha: a, glow: 10 });
}

scene({
  id: "s20",
  len: 360,
  ...T("s20", A),
  draw(g, p) {
    const { m } = g;
    const rd = Engine.reduce;
    const L = lay(g);
    const { xa, xb, yL, yS, led } = L;
    const { now, zk } = clock(p);
    const o0 = m ? 56 : 30; // 시간 0 자리(모바일은 줄 이름 옆을 비운다)
    const Z0 = (xb - xa - o0 - 30) / 1.25;
    const Z1 = (xb - xa - o0 - 10) / T_END;
    const Z = lerp(Z0, Z1, zk);
    const x = (t) => xa + o0 + t * Z;
    const dim = "#44424a"; // 밝기 70 아래

    // ── 두 줄: 노트북 · 서버 ──
    D.line(g, xa, yL, xb, yL, { color: dim, w: 2 });
    D.line(g, xa, yS, xb, yS, { color: dim, w: 2 });
    if (m) {
      D.text(g, "노트북", xa, yL - 12, { px: 13, w: 800, color: C_.client });
      D.text(g, "서버", xa, yS - 12, { px: 13, w: 800, color: C_.server });
    } else {
      D.text(g, "노트북", xa - 16, yL + 6, { px: 18, w: 800, color: C_.client, align: "right" });
      D.text(g, "서버", xa - 16, yS + 6, { px: 18, w: 800, color: C_.server, align: "right" });
      D.text(g, "시간 →", xb, yS + 30, { px: 15, w: 700, color: C_.ink3, align: "right", alpha: 1 - zk * 0 });
    }

    // ── 고유 번호 장부(서버가 처리한 주문 번호) ──
    const wrote = seg(now, 5.38, 5.55);
    const ledK = zk;
    if (ledK > 0.01) {
      D.rect(g, led.x, led.y, led.w, led.h, { color: "rgba(95,227,176,0.04)", stroke: C_.server, sw: 1.3, r: 12, alpha: ledK });
      D.text(g, "고유 번호", led.x + 14, led.y + (m ? 20 : 26), { px: m ? 13 : 15, w: 800, color: C_.ink3, alpha: ledK });
    }
    const rowY = led.y + (m ? 50 : 66);
    const hit = seg(now, 10.5, 10.58);
    if (wrote > 0) {
      const glow = hit > 0 && hit < 1 ? 1 - hit : 0;
      D.rect(g, led.x + 10, rowY - (m ? 15 : 19), led.w - 20, m ? 24 : 30, { color: `rgba(95,227,176,${0.06 + 0.2 * glow})`, stroke: C_.server, sw: 1 + glow * 2, r: 7, alpha: wrote, glow: 6 + glow * 22 });
      D.text(g, ID, led.x + 20, rowY + (m ? 2 : 3), { px: m ? 14 : 17, w: 800, fam: "mono", color: C_.ink, alpha: wrote });
      D.text(g, "처리", led.x + led.w - 20, rowY + (m ? 2 : 3), { px: m ? 13 : 16, w: 800, color: C_.server, align: "right", alpha: wrote });
    }

    // ── 1초 · 2초 · 4초: 쉬는 간격 괄호 ──
    const by = yL + (m ? 24 : 30);
    GAPS.forEach((gp) => {
      if (now <= gp.a) return;
      const e = Math.min(now, gp.b);
      const x0 = x(gp.a);
      const x1 = x(e);
      const col = C_.amber;
      D.line(g, x0, by, x1, by, { color: col, w: 2 });
      D.line(g, x0, by - 6, x0, by + 6, { color: col, w: 2 });
      if (now >= gp.b) {
        D.line(g, x1, by - 6, x1, by + 6, { color: col, w: 2 });
        const st = E.stamp(seg(now, gp.b, gp.b + 0.18));
        D.text(g, gp.label, (x0 + x1) / 2, by + (m ? 22 : 30), { px: (m ? 15 : 22) * (0.75 + 0.25 * st), w: 900, color: col, align: "center", alpha: clamp(st * 1.5) });
      } else if (!rd) D.dot(g, x1, by, m ? 3 : 4, { color: col, glow: 10 });
    });

    // ── 시도마다: 기다림 막대 · 타임아웃 벽 · 패킷 · 답 ──
    TRY.forEach((tr, i) => {
      if (now < tr.t) return;
      const x0 = x(tr.t);
      // 보내는 점
      D.dot(g, x0, yL, m ? 4 : 5, { color: C_.row, glow: 10 });
      // 기다림 막대 + 벽(네 번째는 벽 전에 답이 온다)
      const wall = tr.t + TO;
      const waitEnd = tr.kind === "dup" ? Math.min(now, 10.95) : Math.min(now, wall);
      const bh = m ? 10 : 16;
      const snapped = tr.kind !== "dup" && now >= wall;
      const zoomed = 1 - zk; // 박자 1(확대 화면)에서만 굵고 크게
      const bh2 = lerp(m ? 6 : 9, bh, zoomed);
      D.rect(g, x0, yL - bh2 / 2, Math.max(0, x(waitEnd) - x0), bh2, { color: snapped ? "rgba(255,90,110,0.24)" : "rgba(200,194,176,0.30)", r: bh2 / 2 });
      if (!snapped && waitEnd < (tr.kind === "dup" ? 10.95 : wall) && !rd) {
        // 초시계: 막대 머리 위에서 바늘이 돈다
        const cx = x(waitEnd);
        const r = lerp(m ? 7 : 10, m ? 13 : 20, zoomed);
        const cy = yL - r - (m ? 10 : 14);
        D.dot(g, cx, cy, r, { color: "rgba(12,12,14,0.9)", ring: C_.ink2, ringW: 1.8 });
        const frac = clamp((now - tr.t) / TO);
        const c = g.ctx;
        c.save();
        c.fillStyle = "rgba(255,90,110,0.35)";
        c.beginPath();
        c.moveTo(cx, cy);
        c.arc(cx, cy, r - 3, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
        c.closePath();
        c.fill();
        c.restore();
        const a = now * Math.PI * 4 - Math.PI / 2;
        D.line(g, cx, cy, cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8, { color: C_.ink, w: 1.8 });
      }
      if (tr.kind !== "dup") {
        const xw = x(wall);
        const first = i === 0;
        D.line(g, xw, yL - (m ? 30 : 46), xw, yL + (m ? 14 : 20), { color: C_.bad, w: first ? 2.5 : 1.8, dash: [5, 4], alpha: first ? 1 : 0.8, glow: first ? 8 : 0 });
        if (first) D.text(g, "타임아웃", xw, yL - (m ? 36 : 54), { px: (m ? 14 : 20) * (1 - 0.15 * zk), w: 900, color: C_.bad, align: "center" });
        if (snapped) {
          const k = E.stamp(seg(now, wall, wall + 0.1));
          cross(g, xw, yL, (m ? 6 : 9) * k * lerp(1, 1.5, 1 - zk), C_.bad);
          const ring = seg(now, wall, wall + 0.1);
          if (!rd && ring > 0 && ring < 1) D.dot(g, xw, yL, (m ? 34 : 60) * E.out(ring) * (1 - zk * 0.6), { fill: false, ring: C_.bad, ringW: 2, alpha: 1 - ring });
          if (!m && i > 0) D.text(g, "실패", xw, yL - 54, { px: 15, w: 800, color: C_.bad, align: "center", alpha: clamp(k) });
        }
      }
      // 패킷: 노트북 → 서버
      const f = clamp((now - tr.t) / TR);
      const stop = tr.kind === "lost" ? 0.5 : 1;
      const fk = Math.min(f, stop);
      const pA = [x0, yL];
      const pB = [x(tr.t + TR), yS];
      const hx = lerp(pA[0], pB[0], fk);
      const hy = lerp(pA[1], pB[1], fk);
      D.line(g, pA[0], pA[1], hx, hy, { color: C_.row, w: m ? 1.8 : 2.4, alpha: f >= stop ? 0.5 : 0.95, glow: f >= stop ? 0 : 10 });
      if (f < stop && !rd) W.packet(g, hx, hy, { w: m ? 26 : 104, label: m ? undefined : ID, glow: 16, alpha: i === 0 ? seg(now, 0.015, 0.05) : 1 });
      if (tr.kind === "lost" && f >= 0.5) {
        const k = E.stamp(seg(now, tr.t + TR * 0.5, tr.t + TR * 0.5 + 0.08));
        cross(g, hx, hy, (m ? 6 : 8) * k, "#c86a78", 0.9);
      }
      if (f >= 1) D.dot(g, pB[0], pB[1], m ? 4 : 5, { color: C_.row, glow: 10 });
      // 서버에 닿은 번호가 장부로 들어간다(세 번째: 적힘, 네 번째: 같은 번호와 맞부딪침)
      if (tr.kind === "reply-lost" || tr.kind === "dup") {
        const t0 = tr.t + TR + 0.03;
        const fly = seg(now, t0, t0 + 0.12);
        if (fly > 0 && (tr.kind === "dup" || fly < 1) && !(tr.kind === "dup" && seg(now, 10.62, 10.76) >= 1)) {
          const e = E.inOut(fly);
          const tx = lerp(pB[0], led.x + (m ? 60 : 78), e);
          const ty = lerp(pB[1], tr.kind === "dup" ? rowY - (m ? 30 : 40) : rowY - 6, e);
          const bump = tr.kind === "dup" ? E.stamp(seg(now, 10.5, 10.56)) : 0;
          const fall = tr.kind === "dup" ? seg(now, 10.6, 10.76) : 0;
          W.packet(g, tx + bump * 4 * Math.sin(now * 90) * (1 - fall), ty + fall * (m ? 16 : 24), { w: m ? 92 : 104, label: ID, glow: 14, alpha: 1 - fall, color: tr.kind === "dup" && now >= 10.5 ? C_.bad : C_.row });
        }
        if (tr.kind === "dup") {
          const k = E.stamp(seg(now, 10.5, 10.6));
          if (k > 0) {
            // 같은 번호를 잇는 선 → 「중복」
            D.line(g, led.x + (m ? 60 : 78), rowY - (m ? 22 : 28), led.x + (m ? 60 : 78), rowY - (m ? 16 : 20), { color: C_.bad, w: 2, alpha: clamp(k) });
            D.text(g, "중복", led.x + led.w - (m ? 12 : 16), rowY - (m ? 30 : 38), { px: (m ? 15 : 20) * (0.75 + 0.25 * k), w: 900, color: C_.bad, align: "right", alpha: clamp(k * 1.5), stroke: 5 });
          }
        }
      }
      // 답: 서버 → 노트북(세 번째는 길에서 사라지고, 네 번째는 도착한다)
      if (tr.kind === "reply-lost" || tr.kind === "dup") {
        const rt0 = tr.kind === "dup" ? 10.6 : tr.t + TR + 0.12;
        const rf = clamp((now - rt0) / TR);
        if (rf > 0) {
          const rStop = tr.kind === "reply-lost" ? 0.5 : 1;
          const rk = Math.min(rf, rStop);
          const rA = [x(rt0), yS];
          const rB = [x(rt0 + TR), yL];
          const rx = lerp(rA[0], rB[0], rk);
          const ry = lerp(rA[1], rB[1], rk);
          D.line(g, rA[0], rA[1], rx, ry, { color: C_.server, w: m ? 1.8 : 2.4, alpha: rf >= rStop ? 0.55 : 0.95, glow: rf >= rStop ? 0 : 10 });
          if (rf < rStop && !rd) D.dot(g, rx, ry, m ? 5 : 6, { color: C_.server, glow: 16 });
          if (tr.kind === "reply-lost" && rf >= 0.5) cross(g, rx, ry, (m ? 6 : 8) * E.stamp(seg(now, rt0 + TR * 0.5, rt0 + TR * 0.5 + 0.08)), "#c86a78", 0.9);
          if (tr.kind === "dup" && rf >= 1) {
            const k = E.stamp(seg(now, rt0 + TR, rt0 + TR + 0.08));
            const cx = rB[0];
            const r = (m ? 9 : 13) * k;
            D.dot(g, cx, yL, r + 4, { fill: false, ring: C_.server, ringW: 2, glow: 12, alpha: clamp(k) });
            const c = g.ctx;
            c.save();
            c.strokeStyle = C_.server;
            c.lineWidth = m ? 2.5 : 3;
            c.globalAlpha *= clamp(k);
            c.beginPath();
            c.moveTo(cx - r * 0.5, yL);
            c.lineTo(cx - r * 0.1, yL + r * 0.4);
            c.lineTo(cx + r * 0.55, yL - r * 0.4);
            c.stroke();
            c.restore();
          }
        }
      }
    });

    // ── 주인공: 주문 한 줄. 처음엔 노트북 줄 위에 있다가 패킷이 되어 떠나고, 끝에 답을 받고 다시 선다 ──
    const RW = (() => {
      const ss = (m ? 0.82 : 1) * (m ? 0.8 : 0.85);
      const c = g.ctx;
      c.save();
      D.font(g, 15 * ss, 700, MONO);
      const tw = c.measureText(`${ROW.date}  ${ROW.menu}  ${ROW.won}`).width;
      c.restore();
      return tw + 34 * ss;
    })();
    const rowS = m ? 0.8 : 0.85;
    const rowY0 = yL - (m ? 58 : 66);
    const leave = seg(now, 0, 0.06);
    if (leave < 1) W.row(g, x(0) - 10 + RW / 2, rowY0, { s: rowS, alpha: 1 - leave });
    const tagK = seg(now, 10.98, 11.04);
    if (tagK > 0) {
      const rx = Math.min(x(10.95) + 30, xb) - RW / 2;
      W.row(g, rx, rowY0 + (1 - E.out(tagK)) * 10, { s: rowS, alpha: tagK, glow: 20 });
    }

    // ── 시선 자리 ──
    g.mark("wait", x(0) - 10 + RW / 2, rowY0);
    g.mark("retry", x(1), yL - (m ? 30 : 46));
    g.mark("twice", m ? led.x : led.x, m ? led.y + led.h : led.y);
  },
});
