/* s07 필터 · 위쪽에 필터 줄: 프론트에서 온 주문 요청 알약이 CORS · 인증 · 인가 세 문을 차례로 지나 오른쪽 controller/ 서류철 앞에 서요.
   지나는 문은 보라(config/)로 밝아져요. 두 번째 박자에 오른쪽 아래 SecurityConfig 카드가 뜨고 `.permitAll()` 줄에서 「누구나」 표가,
   `.anyRequest().authenticated()` 줄에서 「로그인」 표가 떠올라 인증 문 안에 차례로 꽂혀요(낱말이 문 안의 규칙이 돼요).
   세 번째 박자에 `List.of("https://cafe.example")` 줄이 밝고 그 주소가 CORS 문 위로 날아가 허용 목록 표가 돼요.
   그 표가 빨간 줄로 지워지면(프론트 주소가 빠지면) 프론트에서 온 새 요청 알약이 CORS 문에서 빨갛게 튕겨 되돌아가요. */

const SEC07_D = ["@Configuration", "public class SecurityConfig {", "  .authorizeHttpRequests(auth -> auth", '    .requestMatchers("/menus/**")', "      .permitAll()", "    .anyRequest().authenticated());", "  config.setAllowedOrigins(", '    List.of("https://cafe.example"));'];
const SEC07_M = ["@Configuration", "public class SecurityConfig {", "  .authorizeHttpRequests(", '    .requestMatchers("/menus/**")', "      .permitAll()", "    .anyRequest().authenticated()", "  config.setAllowedOrigins(", '  List.of("https://cafe.example")'];
const GATES07 = ["CORS", "인증", "인가"];
const ORIGIN07 = "https://cafe.example";

function lay07(g) {
  const { G, m } = g;
  if (m) {
    const gw = 56;
    const gh = 100;
    const gy = G.y + 137;
    const gx0 = G.x + 126;
    const gates = GATES07.map((n, i) => ({ n, x: gx0 + i * (gw + 8), y: gy, w: gw, h: gh, cx: gx0 + i * (gw + 8) + gw / 2, cy: gy + gh / 2 }));
    return {
      m,
      gates,
      py: gy + gh / 2,
      front: { x: G.x + 60, y: gy + gh + 20 },
      pill: { x0: G.x + 60, x1: G.x + G.w - 55, s: 0.75, text: REQ.menu },
      ctrl: { x: G.x + 150, y: gy + gh + 12, w: G.w - 150, h: 40 },
      land: { x: G.x + G.w - 57, y: gy + gh + 32 },
      card: { x: G.x, y: gy + gh + 80, px: 13, w: G.w },
      allow: { x: gx0 + gw / 2, y: gy - 20 },
    };
  }
  const gw = 96;
  const gh = 140;
  const gy = G.y + 90;
  const gx0 = G.x + 230;
  const gates = GATES07.map((n, i) => ({ n, x: gx0 + i * 136, y: gy, w: gw, h: gh, cx: gx0 + i * 136 + gw / 2, cy: gy + gh / 2 }));
  const ctrl = { x: G.x + G.w - 150, y: gy + gh / 2 - 28, w: 150, h: 56 };
  return {
    m,
    gates,
    py: gy + gh / 2,
    front: { x: G.x + 120, y: gy + gh / 2 - 44 },
    pill: { x0: G.x + 120, x1: ctrl.x - 10, s: 0.9, text: undefined },
    ctrl,
    land: null,
    card: { x: G.x + G.w - 365, y: G.y + 320, px: 15, w: 365 },
    allow: { x: gx0 + gw / 2, y: gy - 28 },
  };
}

/** 문 하나. lit 0..1 요청이 지나며 밝아진 정도. slots = 문 안에 꽂힌 표 [{s, k}]. */
function gate07(g, gt, lit, o = {}) {
  const col = C_.config;
  D.rect(g, gt.x, gt.y, gt.w, gt.h, { color: tint(col, 0.05 + 0.2 * lit), stroke: col, sw: 1.6, r: 10, glow: o.glow ?? 14 * lit, alpha: o.alpha ?? 1 });
  D.text(g, gt.n, gt.cx, gt.y + (g.m ? 20 : 24), { px: g.m ? 13 : 15, w: 800, color: col, align: "center", alpha: o.alpha ?? 1 });
}

/** 둥근 표(누구나 · 로그인 · 허용 주소). (x, y) = 가운데. */
function chip07(g, s, x, y, col, o = {}) {
  const px = o.px ?? (g.m ? 13 : 14);
  g.ctx.save();
  D.font(g, px, 800, o.mono ? MONO : SANS);
  const w = g.ctx.measureText(s).width + (o.padX ?? (g.m ? 7 : 12)) * 2;
  g.ctx.restore();
  const h = px + (g.m ? 10 : 12);
  const a = o.alpha ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: o.fill ?? tint(col, 0.18), stroke: col, sw: 1.5, r: h / 2, alpha: a, glow: o.glow ?? 10 });
  D.text(g, s, x, y + px * 0.36, { px, w: 800, fam: o.mono ? "mono" : undefined, color: o.text ?? col, align: "center", alpha: a });
  return { w, h };
}

/** 표가 (x0,y0)에서 (x1,y1)로 살짝 떠올라 날아간다. */
function fly07(x0, y0, x1, y1, k) {
  const t = E.inOut(k);
  return [lerp(x0, x1, t), lerp(y0, y1, t) - Math.sin(Math.PI * t) * 36];
}

scene({
  id: "s07",
  len: 340,
  ...T("s07", [0, 0.33, 0.66]),
  draw(g, p) {
    const { m } = g;
    const L = lay07(g);
    const SEC = m ? SEC07_M : SEC07_D;
    const cpx = L.card.px;

    // ── 시간표 ──
    const mk = E.inOut(seg(p, 0.02, 0.22)); // 알약이 문 셋을 지남
    const m2 = E.inOut(seg(p, 0.22, 0.3)); // (모바일) 서류철로 내려감
    const ck = E.reveal(seg(p, 0.25, 0.32)); // 카드(첫 박자 끝에 미리 떠서 둘째 박자 시작에 보인다)
    const h4 = seg(p, 0.42, 0.46);
    const c1 = seg(p, 0.46, 0.55); // 「누구나」 → 인증 문
    const h5 = seg(p, 0.55, 0.58);
    const c2 = seg(p, 0.58, 0.65); // 「로그인」 → 인증 문
    const h7 = seg(p, 0.67, 0.71);
    const a1 = seg(p, 0.71, 0.8); // 주소 → CORS 문 위
    const sk = seg(p, 0.82, 0.86); // 지워짐
    const b1 = E.inOut(seg(p, 0.87, 0.93)); // 새 요청이 CORS 문으로
    const b2 = E.inOut(seg(p, 0.93, 0.99)); // 튕겨 되돌아감
    const dim3 = seg(p, 0.67, 0.71); // 셋째 박자: 첫 알약은 물러남

    D.grid(g, 0.45);

    // ── 요청 알약 자리(첫 박자) ──
    const half = W.reqHalf(g, L.pill.s, L.pill.text);
    const xEnd = m ? L.pill.x1 : L.pill.x1 - half;
    let px1 = lerp(L.pill.x0, xEnd, mk);
    let py1 = L.py;
    if (m && m2 > 0) {
      px1 = lerp(xEnd, L.land.x, m2);
      py1 = lerp(L.py, L.land.y, m2);
    }

    // ── 문 셋 ──
    L.gates.forEach((gt, i) => {
      const lit = mk > 0 ? clamp((px1 - gt.cx + 30) / 60) : 0;
      gate07(g, gt, lit);
      if (i === 1) {
        // 인증 문 안의 규칙 표
        if (c1 >= 1) chip07(g, "누구나", gt.cx, gt.y + gt.h * 0.5, C_.ok);
        if (c2 >= 1) chip07(g, "로그인", gt.cx, gt.y + gt.h * 0.76, C_.amber);
      }
    });

    // ── controller/ 서류철 ──
    const arrived = m ? m2 >= 1 : mk >= 1;
    W.folder(g, L.ctrl.x, L.ctrl.y, L.ctrl.w, L.ctrl.h, "controller/", C_.ctrl, { glow: arrived && dim3 <= 0 ? 18 : 0, px: m ? 13 : 15, fill: tint(C_.ctrl, arrived ? 0.16 : 0.06) });

    // ── 프론트 ──
    D.text(g, "프론트", L.front.x, L.front.y, { px: m ? 13 : 15, w: 700, color: C_.ink3, align: "center" });

    // ── 첫 알약 ──
    W.req(g, px1, py1, { s: L.pill.s, text: L.pill.text, alpha: 1 - 0.65 * dim3, glow: 16 * (1 - dim3) });

    // ── SecurityConfig 카드(둘째 박자부터) ──
    let hi = null;
    if (p >= 0.67) hi = [7];
    else if (h5 > 0) hi = [4, 5];
    else if (h4 > 0) hi = [4];
    const card = W.code(g, L.card.x, L.card.y, SEC, { title: "config/SecurityConfig.java", color: C_.config, hi, px: cpx, w: L.card.w, alpha: ck });
    const lineEnd = (i) => {
      g.ctx.save();
      D.font(g, cpx, 600, MONO);
      const tw = g.ctx.measureText(SEC[i]).width;
      g.ctx.restore();
      return [card.lines[i].x + tw + 14, card.lines[i].cy];
    };
    const g2 = L.gates[1];
    if (c1 > 0 && c1 < 1) {
      const [x0, y0] = lineEnd(4);
      const [x, y] = fly07(x0, y0, g2.cx, g2.y + g2.h * 0.5, c1);
      chip07(g, "누구나", x, y, C_.ok, { glow: 16 });
    }
    if (c2 > 0 && c2 < 1) {
      const [x0, y0] = lineEnd(5);
      const [x, y] = fly07(x0, y0, g2.cx, g2.y + g2.h * 0.76, c2);
      chip07(g, "로그인", x, y, C_.amber, { glow: 16 });
    }

    // ── 허용 목록 표(셋째 박자) ──
    const g1 = L.gates[0];
    if (a1 > 0) {
      const [x0, y0] = lineEnd(7);
      const [x, y] = a1 < 1 ? fly07(x0, y0, L.allow.x, L.allow.y, a1) : [L.allow.x, L.allow.y];
      const { w, h } = chip07(g, ORIGIN07, x, y, C_.amber, { mono: true, px: m ? 13 : 14, glow: 12 * (1 - sk), alpha: 1 - 0.55 * sk });
      if (sk > 0) D.line(g, x - w / 2 + 4, y, x - w / 2 + 4 + (w - 8) * E.out(sk), y, { color: C_.bad, w: 2.4, glow: 8 });
      void h;
    }
    // 새 요청: 프론트 → CORS 문 → 튕김
    if (b1 > 0) {
      const sx = L.pill.x0;
      const ex = m ? g1.x - 40 : g1.x - half - 8;
      const x = b2 > 0 ? lerp(ex, sx, b2) : lerp(sx, ex, b1);
      const col = b2 > 0 ? C_.bad : C_.row;
      W.req(g, x, L.py, { s: L.pill.s, text: L.pill.text, color: col, glow: 16 });
      if (b1 >= 1) {
        // 문 앞의 ✕
        const cx = g1.x - (m ? 6 : 10);
        const cy = L.py;
        const r = m ? 7 : 9;
        const xa = 1 - 0.7 * b2;
        D.line(g, cx - r, cy - r, cx + r, cy + r, { color: C_.bad, w: 2.6, glow: 10, alpha: xa });
        D.line(g, cx - r, cy + r, cx + r, cy - r, { color: C_.bad, w: 2.6, glow: 10, alpha: xa });
      }
    }

    /* 시선 자리 */
    g.mark("filter", g1.cx, g1.y + g1.h + 4);
    g.mark("security", m ? card.lines[4].x : L.card.x - 8, card.lines[4].cy);
    g.mark("cors", g1.cx, g1.y + g1.h + 4);
  },
});
