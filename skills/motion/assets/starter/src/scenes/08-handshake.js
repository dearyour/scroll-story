/* s08 TCP 악수 — 노트북 줄과 서버 줄 사이 시간축(데스크톱은 왼쪽 → 오른쪽, 모바일은 위 → 아래)에 SYN → SYN-ACK → ACK 화살이
   사선으로 그어지고, 두 줄 사이에 「연결」 띠가 깔리면 흐리게 기다리던 주문 한 줄에 불이 켜져요. 「왕복 한 번」 괄호가 찍힌 뒤,
   서버가 바짝 다가오면 세 화살이 머리카락 한 올로 접혀 「0.5ms」, 멀리 떨어지면 사선이 길게 누워 「대륙 왕복 150ms」. */

/** 시간축 배치. P(t, d): t = 시간(데스크톱은 오른쪽, 모바일은 아래), d = 노트북에서 떨어진 거리(서버 줄 = gap). */
function geo08(g, p) {
  const { G, m } = g;
  const kn = E.inOut(seg(p, 0.6, 0.71)); // 박자 3: 서버가 바짝 다가옴(0.5ms)
  const kf = E.inOut(seg(p, 0.8, 0.93)); // 박자 3: 서버가 멀리(150ms)
  const mix = (a, b, c) => lerp(lerp(a, b, kn), c, kf);
  if (m) {
    const xL = G.x + 52;
    const y0 = G.y + 272;
    const gap = mix(150, 86, G.w - 98);
    const leg = mix(44, 2, 88);
    return { m, kn, kf, gap, leg, xL, y0, P: (t, d) => [xL + d, y0 + t], tEnd: 3 * leg + 58, hostY: G.y + 38 };
  }
  const x0 = G.x + 150;
  const yL = G.y + G.h * 0.42;
  const avail = G.x + G.w - 20 - x0;
  const gap = mix(170, 70, Math.min(280, G.y + G.h - 62 - yL));
  const leg = mix(avail * 0.155, 2, avail * 0.235);
  return { m, kn, kf, gap, leg, x0, yL, avail, P: (t, d) => [x0 + t, yL + d], tEnd: avail, hostX: G.x + 50 };
}

/** 화살 위 짧은 이름표(SYN · SYN-ACK · ACK). */
function chip08(g, s, x, y, color, a) {
  if (a <= 0.01) return;
  const px = g.m ? 13 : 15;
  D.font(g, px, 800, MONO);
  const w = g.ctx.measureText(s).width + (g.m ? 14 : 18);
  const h = g.m ? 22 : 26;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: "rgba(8,8,10,0.94)", stroke: color, sw: 1.4, r: h / 2, alpha: a });
  D.text(g, s, x, y + px * 0.36, { px, w: 800, fam: "mono", color, align: "center", alpha: a });
}

/** 신호 하나: A → B로 k만큼 그어지고, 머리 점이 앞장선다. 다 그어지면 화살촉. */
function msg08(g, A, B, k, color, label, la) {
  if (k <= 0) return;
  const w = g.m ? 2.2 : 2.6;
  if (k < 1) {
    const x = lerp(A[0], B[0], k);
    const y = lerp(A[1], B[1], k);
    D.line(g, A[0], A[1], x, y, { color, w, glow: 12 });
    D.dot(g, x, y, g.m ? 5 : 6.5, { color, glow: 22 });
  } else D.arrow(g, A[0], A[1], B[0], B[1], { color, w, head: g.m ? 10 : 13, glow: 10 });
  chip08(g, label, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, color, clamp((k - 0.42) / 0.2) * la);
}

scene({
  id: "s08",
  len: 340,
  ...T("s08", [0, 0.27, 0.58]),
  draw(g, p) {
    const { G, m } = g;
    const L = geo08(g, p);
    const { P, gap, leg } = L;
    const kSyn = E.inOut(seg(p, 0.03, 0.24));
    const kSA = E.inOut(seg(p, 0.29, 0.37));
    const kAck = E.inOut(seg(p, 0.38, 0.46));
    const kBand = E.out(seg(p, 0.47, 0.51));
    const kRow = seg(p, 0.49, 0.525);
    const kBr = E.reveal(seg(p, 0.525, 0.555));
    const nearA = E.stamp(seg(p, 0.69, 0.73)) * (1 - seg(p, 0.8, 0.84));
    const farA = seg(p, 0.92, 0.96);
    const labA = clamp((leg - 14) / 30); // 화살이 접히면 이름표를 숨긴다

    // ── 시간축 두 줄(옅게) ──
    const T0 = m ? -110 : -52;
    const T1 = m ? G.y + G.h - 6 - L.y0 : L.tEnd + 12;
    D.line(g, ...P(T0, 0), ...P(T1, 0), { color: C_.line2, w: 1.5 });
    D.line(g, ...P(T0, gap), ...P(T1, gap), { color: "rgba(95,227,176,0.26)", w: 1.5 });
    if (m) {
      D.text(g, "시간", L.xL - 10, L.y0 + 34, { px: 13, w: 700, color: C_.ink3, align: "right" });
      D.arrow(g, L.xL - 24, L.y0 + 44, L.xL - 24, L.y0 + 74, { color: C_.ink3, w: 1.2, head: 7 });
    } else D.text(g, "시간 →", L.x0 + L.avail + 10, L.yL - 12, { px: 14, w: 700, color: C_.ink3, align: "right" });

    // ── 연결 띠: 노트북 쪽은 SYN-ACK를 받은 때부터, 서버 쪽은 ACK를 받은 때부터 ──
    if (kBand > 0) {
      const te = lerp(3 * leg, L.tEnd, kBand);
      const poly = [P(2 * leg, 0), P(Math.max(2 * leg, te), 0), P(te, gap), P(3 * leg, gap)];
      const c = g.ctx;
      c.save();
      c.globalAlpha *= kBand;
      c.beginPath();
      poly.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fillStyle = "rgba(95,227,176,0.09)";
      c.fill();
      c.restore();
      D.line(g, ...P(2 * leg, 0), ...P(te, 0), { color: C_.server, w: 2, alpha: 0.5 * kBand });
      D.line(g, ...P(3 * leg, gap), ...P(te, gap), { color: C_.server, w: 2, alpha: 0.5 * kBand });
    }
    const tc = (2.5 * leg + L.tEnd) / 2;
    if (kBand > 0) {
      const [lx, ly] = m ? P(tc, gap / 2) : P(tc, gap * 0.3 - 2);
      D.text(g, "연결", lx, ly + 6, { px: m ? 15 : 18, w: 900, color: C_.server, align: "center", alpha: kBand, glow: 10 });
    }

    // ── 컴퓨터 두 대 ──
    if (m) {
      W.host(g, L.xL, L.hostY, "노트북", C_.client, { w: 80, h: 50 });
      W.host(g, L.xL + gap, L.hostY, "서버", C_.server, { w: 80, h: 50 });
    } else {
      W.host(g, L.hostX, L.yL, null, C_.client, { w: 96, h: 54 });
      W.host(g, L.hostX, L.yL + gap, null, C_.server, { w: 96, h: 54 });
      D.text(g, "노트북", L.hostX + 56, L.yL - 12, { px: 16, w: 800, color: C_.client });
      D.text(g, "서버", L.hostX + 56, L.yL + gap + 26, { px: 16, w: 800, color: C_.server });
    }

    // ── 왕복 한 번 괄호(SYN을 보낸 때 → SYN-ACK를 받은 때) ──
    const br = m ? 16 : 18;
    const e = (br * leg) / gap + 8;
    const brA = kBr * clamp((2 * leg - 2 * e - 8) / 30);
    if (brA > 0.01) {
      const c = { color: C_.amber, w: 2, alpha: brA, glow: 8 };
      D.line(g, ...P(e, br), ...P(e + (2 * leg - 2 * e) * E.out(kBr), br), c);
      D.line(g, ...P(e, br), ...P(e, br - 9), c);
      if (kBr > 0.98) D.line(g, ...P(2 * leg - e, br), ...P(2 * leg - e, br - 9), c);
      const lab = m ? P(leg, br + 9) : P(leg, br + 24);
      D.text(g, "왕복 한 번", lab[0], lab[1] + (m ? 5 : 0), { px: m ? 14 : 16, w: 800, color: C_.amber, align: m ? "left" : "center", alpha: brA });
      if (farA > 0) {
        const st = E.stamp(farA);
        const f = m ? P(leg, br + 9) : P(leg, br + 60);
        D.text(g, "대륙 왕복 150ms", f[0], f[1] + (m ? 28 : 0), { px: (m ? 17 : 27) * (0.75 + 0.25 * st), w: 900, color: C_.amber, align: m ? "left" : "center", alpha: farA, stroke: 5 });
      }
    }

    // ── SYN → SYN-ACK → ACK ──
    msg08(g, P(0, 0), P(leg, gap), kSyn, C_.client, "SYN", labA);
    msg08(g, P(leg, gap), P(2 * leg, 0), kSA, C_.server, "SYN-ACK", labA);
    msg08(g, P(2 * leg, 0), P(3 * leg, gap), kAck, C_.client, "ACK", labA);
    D.dot(g, ...P(0, 0), m ? 4 : 5, { color: C_.client, glow: 10 });

    // 가까울 때: 세 화살이 한 올로 접힌다
    if (nearA > 0.01) {
      const st = E.stamp(seg(p, 0.69, 0.73));
      if (m) {
        D.text(g, "같은 데이터센터", L.xL + gap + 14, L.y0 + 2, { px: 13, w: 700, color: C_.ink2, alpha: nearA });
        D.text(g, "0.5ms", L.xL + gap + 14, L.y0 + 24, { px: 20 * (0.75 + 0.25 * st), w: 900, color: C_.amber, alpha: nearA, glow: 10 });
      } else {
        const [nx, ny] = P(22, gap / 2);
        D.text(g, "같은 데이터센터", nx, ny - 6, { px: 15, w: 700, color: C_.ink2, alpha: nearA });
        D.text(g, "0.5ms", nx, ny + 22, { px: 26 * (0.75 + 0.25 * st), w: 900, color: C_.amber, alpha: nearA, glow: 10 });
      }
    }

    // ── 주문 한 줄: 연결이 생길 때까지 흐리게 기다리다가 띠 안에서 켜진다 ──
    const lit = E.out(kRow);
    const [rx, ry] = m ? [G.x + G.w / 2, L.y0 + L.tEnd + 30] : P(tc, gap * 0.62);
    W.row(g, rx, ry, { s: m ? 1 : 0.92, alpha: 0.26 + 0.74 * lit, glow: 20 * lit });

    g.mark("syn", ...P(0, 0));
    g.mark("synack", ...P(leg, gap));
    g.mark("cost", ...P(leg, br));
  },
});
