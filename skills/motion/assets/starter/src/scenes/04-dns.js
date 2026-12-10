/* s04 DNS — 노트북 위 주문 한 줄이 order.example.com이라는 이름표를 달고 있어요. 길을 나서려다 튕겨 나오고,
   이름표 아래 번호 칸에 「?」가 찍혀요(길은 번호만 알아들어요). 노랑 DNS 서버가 떠오르고, 이름을 실은 질문 조각이 날아가
   203.0.113.10을 실은 답 조각이 돌아와 노트북 쪽 메모(TTL 300초 시계)에 꽂혀요.
   마지막에 시계가 한 칸 돌고, 메모의 번호가 이름표로 내려와 붙고, 주문 한 줄은 DNS를 들르지 않고 곧장 서버로 가요. */
const NAME4 = "order.example.com";
const ADDR4 = "203.0.113.10";

function lay04(g) {
  const { G, m } = g;
  const cx = G.x + G.w / 2;
  if (m) {
    const LP = [G.x + G.w * 0.2, G.y + G.h * 0.81];
    return {
      m,
      LP,
      ls: 0.36,
      SV: [G.x + G.w * 0.8, LP[1]],
      sv: [92, 58],
      pill: [cx, G.y + G.h * 0.695],
      tag: [cx, G.y + G.h * 0.62],
      tagWH: [196, 54],
      DN: [G.x + G.w * 0.75, G.y + G.h * 0.465],
      dn: [96, 60],
      memo: { x: G.x + 2, y: G.y + G.h * 0.465 - 56, w: 170, h: 112 },
      roadY: LP[1],
    };
  }
  const LP = [G.x + G.w * 0.14, G.y + G.h * 0.81];
  const pill = [LP[0], LP[1] - 98];
  return {
    m,
    LP,
    ls: 0.6,
    SV: [G.x + G.w * 0.86, LP[1]],
    sv: [190, 116],
    pill,
    tag: [LP[0], pill[1] - 66],
    tagWH: [258, 68],
    DN: [G.x + G.w * 0.7, G.y + G.h * 0.17],
    dn: [200, 112],
    memo: { x: G.x + 4, y: G.y + G.h * 0.13, w: 346, h: 124 },
    roadY: LP[1],
  };
}
/** 노트북(화면 가운데 (cx, cy), 크기 s). */
function laptop04(g, cx, cy, s) {
  const w = 330 * s;
  const h = 206 * s;
  D.rect(g, cx - w / 2, cy - h / 2, w, h, { color: "rgba(243,239,228,0.03)", stroke: C_.client, sw: 1.8, r: 8, alpha: 1 });
  const by = cy + h / 2 + 3;
  const c = g.ctx;
  c.save();
  c.strokeStyle = C_.client;
  c.lineWidth = 1.6;
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(cx - w / 2 - 4, by);
  c.lineTo(cx + w / 2 + 4, by);
  c.lineTo(cx + w / 2 + 34 * s, by + 18 * s);
  c.lineTo(cx - w / 2 - 34 * s, by + 18 * s);
  c.closePath();
  c.fillStyle = "rgba(243,239,228,0.05)";
  c.fill();
  c.stroke();
  c.restore();
  return { w, h, bottom: by + 18 * s };
}
const qb4 = (a, c, b, t) => {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
};
const curve4 = (a, c, b, t1 = 1, n = 28) => Array.from({ length: n + 1 }, (_, i) => qb4(a, c, b, (i / n) * t1));

scene({
  id: "s04",
  len: 330,
  ...T("s04", [0, 0.33, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay04(g);
    const bump = seg(p, 0.04, 0.12); // 길을 나서려다 튕긴다
    const qk = E.stamp(seg(p, 0.12, 0.18)); // 번호 칸에 「?」
    const dk = E.out(seg(p, 0.19, 0.29)); // DNS 서버가 떠오른다
    const ask = E.inOut(seg(p, 0.36, 0.46)); // 질문 조각 → DNS
    const hit = seg(p, 0.46, 0.5); // DNS가 찾는다
    const ans = E.inOut(seg(p, 0.5, 0.6)); // 답 조각 → 메모
    const mk = E.out(seg(p, 0.585, 0.63)); // 메모가 생긴다
    const tick = E.inOut(seg(p, 0.69, 0.77)); // 시계가 돈다(저장해 둔 시간이 흐른다)
    const copy = E.inOut(seg(p, 0.77, 0.83)); // 메모 번호 → 이름표
    const go = E.inOut(seg(p, 0.83, 0.95)); // 곧장 서버로
    const arr = E.stamp(seg(p, 0.945, 0.975)); // 도착

    /* 길: 노트북 → 서버 */
    const lap = laptop04(g, L.LP[0], L.LP[1], L.ls);
    const rx0 = L.LP[0] + lap.w / 2 + (m ? 10 : 20);
    const rx1 = L.SV[0] - L.sv[0] / 2 - (m ? 8 : 16);
    D.line(g, rx0, L.roadY, rx1, L.roadY, { color: C_.router, w: m ? 2 : 3, alpha: 0.55, dash: [6, 7] });
    D.text(g, "노트북", L.LP[0], lap.bottom + (m ? 20 : 24), { px: m ? 15 : 17, w: 800, color: C_.client, align: "center" });
    W.host(g, L.SV[0], L.SV[1], "API", C_.server, { w: L.sv[0], h: L.sv[1], glow: 6 + 22 * clamp(arr) });
    if (arr > 0.01) D.text(g, ADDR4, L.SV[0], L.SV[1] + L.sv[1] / 2 + (m ? 40 : 46), { px: m ? 14 : 17, w: 800, fam: "mono", color: C_.server, align: "center", alpha: clamp(arr * 1.5) });

    /* DNS 서버(노랑) */
    const dA = dk * (1 - 0.6 * seg(p, 0.83, 0.9));
    const dy = L.DN[1] + (1 - dk) * 30;
    if (dA > 0.01) W.host(g, L.DN[0], dy, "DNS 서버", C_.dns, { w: L.dn[0], h: L.dn[1], alpha: dA, glow: 8 + 26 * (hit > 0 && ans < 1 ? 1 - Math.abs(hit * 2 - 1) * 0.3 : 0) });

    /* 메모: 받은 답(이름 → 번호) + TTL 시계 */
    const M = L.memo;
    const mA = mk;
    const memoFlash = copy > 0 && copy < 1 ? 1 - Math.abs(copy * 2 - 1) : 0;
    if (mA > 0.01) {
      D.rect(g, M.x, M.y, M.w, M.h, { color: "rgba(255,209,102,0.05)", stroke: C_.dns, sw: 1.5, r: 12, alpha: mA, glow: 8 + 20 * memoFlash });
      const px = m ? 12 : 18;
      D.text(g, "저장한 답", M.x + px, M.y + (m ? 22 : 26), { px: m ? 14 : 15, w: 800, color: C_.dns, alpha: mA });
      D.text(g, NAME4, M.x + px, M.y + (m ? 52 : 62), { px: m ? 13 : 18, w: 700, fam: "mono", color: C_.ink2, alpha: mA });
      D.text(g, ADDR4, M.x + px, M.y + (m ? 76 : 96), { px: m ? 15 : 22, w: 800, fam: "mono", color: C_.server, alpha: mA, glow: 6 });
      // TTL 시계: 바늘이 돌수록 남은 시간(고리)이 줄어든다
      const cr = m ? 13 : 26;
      const ccx = m ? M.x + M.w - cr - 10 : M.x + M.w - cr - 24;
      const ccy = m ? M.y + 19 : M.y + 46;
      D.dot(g, ccx, ccy, cr, { fill: false, ring: C_.line2, ringW: m ? 3 : 4, alpha: mA });
      const used = tick * 0.14;
      const c = g.ctx;
      c.save();
      c.globalAlpha *= mA;
      c.strokeStyle = C_.dns;
      c.lineWidth = m ? 3 : 4;
      c.shadowColor = C_.dns;
      c.shadowBlur = 8;
      c.beginPath();
      c.arc(ccx, ccy, cr, -Math.PI / 2 + used * Math.PI * 2, Math.PI * 1.5);
      c.stroke();
      c.restore();
      const ha = -Math.PI / 2 + used * Math.PI * 2;
      D.line(g, ccx, ccy, ccx + Math.cos(ha) * cr * 0.7, ccy + Math.sin(ha) * cr * 0.7, { color: C_.ink, w: 2, alpha: mA });
      D.dot(g, ccx, ccy, 2.5, { color: C_.ink, alpha: mA });
      if (m) D.text(g, "TTL 300초", M.x + 12, M.y + M.h - 12, { px: 14, w: 800, color: C_.dns, alpha: mA });
      else {
        D.text(g, "TTL 300초", ccx, ccy + cr + 26, { px: 16, w: 800, color: C_.dns, align: "center", alpha: mA });
      }
    }

    /* 주문 한 줄 + 이름표(이름 · 번호 칸) */
    const bx = Math.sin(bump * Math.PI) * (m ? 26 : 44) - (bump > 0.5 && bump < 1 ? Math.sin(bump * Math.PI * 6) * 4 * (1 - bump) : 0);
    const gx = lerp(0, L.SV[0] - (m ? 10 : 0) - clamp(L.pill[0], G.x + (m ? 130 : 152), G.x + G.w - (m ? 130 : 152)), go);
    const lift = Math.sin(go * Math.PI) * (m ? 12 : 22);
    const half = m ? 130 : 152;
    const px0 = clamp(L.pill[0], G.x + half, G.x + G.w - half);
    const PX = px0 + bx + gx;
    const PY = L.pill[1] - lift + (go > 0 ? (L.roadY - (m ? 50 : 70) - L.pill[1]) * E.inOut(seg(go, 0, 0.3)) + (m ? 44 : 62) * E.inOut(seg(go, 0.72, 1)) : 0);
    const shrink = lerp(1, 0.45, E.inOut(seg(go, 0.7, 1)));
    const goneA = 1 - seg(go, 0.86, 1);
    W.row(g, PX, PY, { s: (m ? 0.95 : 1) * shrink, glow: 18, alpha: goneA });
    const [tw, th] = L.tagWH;
    const TX = PX + (L.tag[0] - L.pill[0]);
    const TY = PY - (L.pill[1] - L.tag[1]) * shrink;
    const ts = shrink;
    D.rect(g, TX - (tw * ts) / 2, TY - (th * ts) / 2, tw * ts, th * ts, { color: "rgba(243,239,228,0.05)", stroke: C_.ink2, sw: 1.4, r: 10, glow: 6, alpha: goneA });
    D.line(g, TX, TY + (th * ts) / 2, PX, PY - (m ? 14 : 17) * ts, { color: C_.ink2, alpha: 0.6 * goneA });
    D.text(g, NAME4, TX, TY - (m ? 7 : 10) * ts, { px: (m ? 15 : 20) * ts, w: 800, fam: "mono", color: C_.client, align: "center", base: "middle", alpha: goneA });
    const numY = TY + (m ? 13 : 17) * ts;
    if (copy < 1 && qk > 0.01) D.text(g, "?", TX, numY, { px: (m ? 18 : 24) * (0.7 + 0.3 * clamp(qk)) * ts, w: 900, fam: "mono", color: C_.amber, align: "center", base: "middle", alpha: clamp(qk * 1.5) * (1 - copy) });
    if (copy > 0) {
      const sx = M.x + (m ? 12 : 18) + (m ? 50 : 74);
      const sy = M.y + (m ? 71 : 89);
      D.text(g, ADDR4, lerp(sx, TX, copy), lerp(sy, numY, copy), { px: lerp(m ? 15 : 20, (m ? 15 : 20) * ts, copy), w: 800, fam: "mono", color: C_.server, align: "center", base: "middle", glow: 8, stroke: 4, alpha: goneA });
    }

    /* 질문 조각(이름) → DNS, 답 조각(번호) → 메모 */
    // 질문 길은 처음 이름표 자리에서 출발한다(주문 한 줄이 떠나도 길은 제자리)
    const tagTop = [px0 + (L.tag[0] - L.pill[0]) + (m ? 40 : 90), L.tag[1] - th / 2];
    const dnsIn = [L.DN[0] - L.dn[0] / 2, L.DN[1] + (m ? 8 : 10)];
    const dnsOut = [L.DN[0] - L.dn[0] / 2, L.DN[1] - (m ? 4 : 8)];
    const memoIn = [M.x + M.w, M.y + M.h * 0.45];
    const c1 = m ? [L.DN[0] - 30, tagTop[1] - 10] : [tagTop[0] + 260, tagTop[1] - 40];
    const c2 = m ? [(dnsOut[0] + memoIn[0]) / 2, dnsOut[1] - 26] : [(dnsOut[0] + memoIn[0]) / 2, dnsOut[1] - 30];
    const trailA = p >= 0.66 ? 0.25 : 0.7;
    if (ask > 0) {
      D.poly(g, curve4(tagTop, c1, dnsIn, ask), 1, { color: C_.dns, w: 1.6, dash: [4, 6], alpha: trailA });
      if (ask < 1) {
        const [x, y] = qb4(tagTop, c1, dnsIn, ask);
        W.packet(g, x, y, { w: m ? 160 : 150, label: NAME4, s: m ? 0.9 : 1.05, glow: 14 });
      }
    }
    if (ans > 0) {
      D.poly(g, curve4(dnsOut, c2, memoIn, ans), 1, { color: C_.dns, w: 1.6, dash: [4, 6], alpha: trailA });
      if (ans < 1) {
        const [x, y] = qb4(dnsOut, c2, memoIn, ans);
        W.packet(g, x, y, { w: m ? 120 : 116, label: ADDR4, s: m ? 0.9 : 1.05, glow: 14 });
      }
    }

    /* 시선 자리 */
    g.mark("name", m ? TX : TX + tw / 2 + 4, m ? TY - th / 2 - 4 : TY);
    if (m) g.mark("ask", L.DN[0], L.DN[1] - L.dn[1] / 2 - 6);
    else g.mark("ask", L.DN[0], L.DN[1] + L.dn[1] / 2 + 34);
    if (m) g.mark("cache", M.x + M.w * 0.45, M.y - 4);
    else g.mark("cache", M.x + M.w + 4, M.y + M.h + 4);
  },
});
