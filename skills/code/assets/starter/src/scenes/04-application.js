/* s04 CafeApplication — 왼쪽에 com.example.cafe 패키지 트리, 가운데에 CafeApplication.java 카드.
   첫 박자: main 줄에서 전선이 내려와 전원 스위치가 켜지고(딸깍), 전선 끝 「서버」 상자에 불이 들어와요. 옆에서 기다리던 요청 알약도 밝아져요.
   둘째 박자: @SpringBootApplication 알약이 줄에서 떠올라 셋(@Configuration · @EnableAutoConfiguration · @ComponentScan)으로
   갈라지며 오른쪽에 쌓여요. 각각 글 속 말(설정 읽기 · 서버 켜기 · 부품 찾기)이 붙어요.
   셋째 박자: @ComponentScan 알약에서 탐조등 빛이 나와 트리 줄을 위에서 아래로 훑고, @가 붙은 클래스가 하나씩 켜져요. */

const LINES04_D = ["@SpringBootApplication", "public class CafeApplication {", "  public static void main(String[] args) {", "    SpringApplication.run(", "        CafeApplication.class, args);", "  }", "}"];
const LINES04_M = ["@SpringBootApplication", "public class CafeApplication {", "  public static void main(", "      String[] args) {", "    SpringApplication.run(", "        CafeApplication.class, args);", "  }", "}"];
const ANNOS04 = [
  ["@Configuration", "설정 읽기"],
  ["@EnableAutoConfiguration", "서버 켜기"],
  ["@ComponentScan", "부품 찾기"],
];
const TREE04_D = [
  { d: 0, name: "com.example.cafe", dir: true, layer: "root" },
  { d: 1, name: "CafeApplication.java", layer: "root" },
  { d: 1, name: "config/", dir: true, layer: "config" },
  { d: 2, name: "SecurityConfig.java", layer: "config" },
  { d: 1, name: "controller/", dir: true, layer: "controller" },
  { d: 2, name: "OrderController.java", layer: "controller" },
  { d: 1, name: "service/", dir: true, layer: "service" },
  { d: 2, name: "OrderService.java", layer: "service" },
  { d: 1, name: "domain/", dir: true, layer: "domain" },
  { d: 2, name: "Order.java", layer: "domain" },
  { d: 1, name: "repository/", dir: true, layer: "repository" },
  { d: 2, name: "OrderRepository.java", layer: "repository" },
  { d: 1, name: "event/", dir: true, layer: "event" },
  { d: 2, name: "OrderCreatedListener.java", layer: "event" },
  { d: 1, name: "global/", dir: true, layer: "global" },
  { d: 2, name: "GlobalExceptionHandler.java", layer: "global" },
];
const TREE04_M = TREE04_D.slice(0, 14);
/* @가 붙은 클래스(켜지는 줄) */
const LIT04 = new Set(["SecurityConfig.java", "OrderController.java", "OrderService.java", "OrderCreatedListener.java", "GlobalExceptionHandler.java"]);

function lay04(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      card: { x: G.x, y: G.y + 117, px: 13, pad: 12, lines: LINES04_M, mainLine: 2 },
      tree: { x: G.x, y: G.y + 357, rowH: 21, px: 13, indent: 14, items: TREE04_M },
      pills: { x: 132, y0: G.y + 367, gap: 50, px: 13.5, labX: 252 },
      pill: { x: 175, y: G.y + 650, s: 0.8 },
    };
  }
  return {
    m,
    tree: { x: G.x, y: G.y + 136, rowH: 22, px: 13, indent: 18, items: TREE04_D },
    card: { x: G.x + 302, y: G.y + 136, px: 15, pad: 16, lines: LINES04_D, mainLine: 2 },
    sw: { x: G.x + 362, y: G.y + 406 },
    srv: { x: G.x + 582, y: G.y + 446, w: 200, h: 76 },
    pills: { x: G.x + 855, y0: G.y + 176, gap: 70, px: 16 },
    pill: { x: G.x + 842, y: G.y + 446, s: 0.9 },
  };
}

/** 전원 스위치(토글). (x, y) = 가운데. k 0→1 켜짐. */
function switch04(g, x, y, k, a = 1, dim = false) {
  const w = g.m ? 40 : 48;
  const h = g.m ? 22 : 26;
  const on = C_.ok;
  const col = k > 0.5 ? on : C_.ink3;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: k > 0.5 ? tint(on, 0.25) : "rgba(243,239,228,0.06)", stroke: col, sw: 1.5, r: h / 2, alpha: a, glow: k > 0.5 && !dim ? 14 : 0 });
  const kx = lerp(x - w / 2 + h / 2, x + w / 2 - h / 2, E.out(k));
  D.dot(g, kx, y, h / 2 - 4, { color: k > 0.5 ? on : C_.ink2, alpha: a });
}

/** 탐조등 빛: (sx, sy)에서 (tx, ty) 둘레로 퍼지는 빛 삼각형. */
function beam04(g, sx, sy, tx, ty, half, a) {
  const c = g.ctx;
  c.save();
  c.globalAlpha *= a;
  const gr = c.createLinearGradient(sx, sy, tx, ty);
  gr.addColorStop(0, "rgba(255,194,74,0.02)");
  gr.addColorStop(1, "rgba(255,194,74,0.22)");
  c.fillStyle = gr;
  c.beginPath();
  c.moveTo(sx, sy);
  c.lineTo(tx, ty - half);
  c.lineTo(tx, ty + half);
  c.closePath();
  c.fill();
  c.restore();
}

scene({
  id: "s04",
  len: 330,
  ...T("s04", [0, 0.33, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay04(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.4) * 0.5 + 0.5;
    const wk = seg(p, 0.03, 0.14); // 전선이 내려감
    const sk = E.stamp(seg(p, 0.15, 0.2)); // 스위치 딸깍
    const ok = seg(p, 0.2, 0.3); // 서버에 불
    const uk = E.inOut(seg(p, 0.35, 0.44)); // 알약이 떠오름
    const fk = seg(p, 0.44, 0.62); // 셋으로 갈라짐
    const dimK = p >= 0.66 ? 1 : 0; // 셋째 박자 경계에서 바로(동작 줄이기는 박자 2의 완성 상태를 0.659에서 그리므로 그 전에 흐려지면 안 됨): 카드 · 알약은 뒤로
    const bk = seg(p, 0.68, 0.94); // 탐조등 훑기
    const col = C_.root;
    const c = g.ctx;

    D.grid(g, 0.45);

    // ── 트리(데스크톱은 늘, 모바일은 셋째 박자에 알약 자리로 들어옴) ──
    const treeA = m ? dimK : 1;
    const items = L.tree.items;
    const litIdx = items.map((it, i) => (LIT04.has(it.name) ? i : -1)).filter((i) => i >= 0);
    // 탐조등이 지난 줄
    const rowAt = bk * (items.length + 0.5);
    const litNow = bk > 0 ? new Set(items.filter((it, i) => LIT04.has(it.name) && rowAt >= i + 0.5).map((it) => it.name)) : new Set();
    const hi = p >= 0.66 ? ["com.example.cafe", "CafeApplication.java", ...litNow] : ["com.example.cafe", "CafeApplication.java"];
    let tree = null;
    if (treeA > 0) {
      tree = W.tree(g, L.tree.x, L.tree.y, { items, hi, dim: 0.42, rowH: L.tree.rowH, px: L.tree.px, indent: L.tree.indent, alpha: treeA });
      // 켜진 줄의 @ 배지
      items.forEach((it, i) => {
        if (!LIT04.has(it.name)) return;
        const k = E.stamp(clamp((rowAt - (i + 0.5)) * 2.5));
        if (k <= 0) return;
        const r = tree.rows[it.name];
        D.text(g, "@", r.x + r.w + 10, r.y + r.h / 2 + 5, { px: (m ? 14 : 16) * (0.6 + 0.4 * k), w: 900, fam: "mono", color: r.c, glow: 12, align: "center", alpha: treeA });
      });
    }

    // ── 코드 카드 ──
    const backA = lerp(1, 0.07, dimK); // 0.07: 읽기 구간 스포트라이트(어두운 덮개)가 알파를 올리므로, 글 밑에 남는 요소는 거의 지워야 잉크로 안 잡힘
    const cardHi = p >= 0.33 ? [0] : [L.card.mainLine];
    const card = W.code(g, L.card.x, L.card.y, L.card.lines, { title: "CafeApplication.java", color: col, px: L.card.px, pad: L.card.pad, hi: cardHi, dim: 0.5, alpha: backA });
    const mainL = card.lines[L.card.mainLine];
    const annoL = card.lines[0];

    // ── 첫 박자: main 줄 → 전선 → 스위치 → 서버 ──
    const wire = C_.ok;
    if (m) {
      // 모바일: main 줄 끝에 스위치, 카드 제목 줄 오른쪽에 「서버」 등
      const swx = mainL.x + mainL.w + 34;
      const swy = mainL.cy;
      const lampX = card.x + card.w - 16;
      const lampY = card.y + L.card.px + 2;
      if (wk > 0) D.poly(g, [[swx + 22, swy], [card.x + card.w - 6, swy], [card.x + card.w - 6, lampY]], wk, { color: wire, w: 1.4, alpha: 0.6 * backA, dash: [3, 4] });
      switch04(g, swx, swy, sk, backA, dimK > 0);
      D.dot(g, lampX, lampY, 5, { color: ok > 0 ? wire : C_.ink3, glow: dimK > 0 ? 0 : 14 * ok, alpha: backA });
      D.text(g, "서버", lampX - 10, lampY + 5, { px: 13, w: 800, color: ok > 0 ? wire : C_.ink3, align: "right", alpha: backA });
    } else {
      const x0 = card.x + 6;
      const y0 = mainL.cy;
      const S = L.sw;
      const R = L.srv;
      const pts = [
        [x0, y0],
        [x0, S.y],
        [S.x - 30, S.y],
      ];
      if (wk > 0) D.poly(g, pts, wk, { color: wire, w: 1.6, alpha: 0.75, dash: [3, 4] });
      switch04(g, S.x, S.y, sk);
      const pts2 = [
        [S.x + 30, S.y],
        [R.x - R.w / 2 - 40, S.y],
        [R.x - R.w / 2 - 40, R.y],
        [R.x - R.w / 2, R.y],
      ];
      if (sk > 0.5) D.poly(g, pts2, E.out(seg(ok, 0, 0.5)), { color: wire, w: 1.6, alpha: 0.75 });
      const lit = seg(ok, 0.4, 1);
      W.box(g, R.x - R.w / 2, R.y - R.h / 2, R.w, R.h, "서버", lit > 0 ? wire : C_.ink3, { glow: 24 * lit, fill: tint(wire, 0.1 * lit), px: 16 });
      D.dot(g, R.x + R.w / 2 - 20, R.y, 6, { color: lit > 0 ? wire : C_.ink3, glow: 16 * lit + 8 * pulse * lit });
      D.text(g, lit > 0 ? "켜짐" : "꺼짐", R.x + R.w / 2 - 32, R.y + 5, { px: 14, w: 700, color: lit > 0 ? wire : C_.ink3, align: "right" });
      // 요청 알약: 서버가 켜지면 밝아짐
      W.req(g, L.pill.x, L.pill.y, { s: L.pill.s, alpha: 0.35 + 0.65 * lit, glow: 10 + 12 * pulse * lit });
      D.text(g, "프론트에서", L.pill.x, L.pill.y - 30, { px: 14, w: 700, color: C_.ink3, align: "center", alpha: 0.5 + 0.5 * lit });
    }
    if (m && dimK < 1) {
      W.req(g, L.pill.x, L.pill.y, { s: L.pill.s, text: REQ.menu, alpha: (0.35 + 0.65 * seg(ok, 0.4, 1)) * (1 - dimK), glow: 10 });
    }

    // ── 둘째 박자: @SpringBootApplication 알약이 떠올라 셋으로 ──
    c.save();
    D.font(g, L.card.px, 800, MONO);
    const annoW = c.measureText("@SpringBootApplication").width;
    c.restore();
    const ax0 = annoL.x + annoW / 2;
    const ay0 = annoL.cy;
    const P = L.pills;
    const target = (i) => [P.x, P.y0 + i * P.gap];
    if (uk > 0 && fk < 1) {
      const [tx, ty] = target(1);
      const x = lerp(ax0, tx, uk);
      const y = lerp(ay0, ty, uk) - Math.sin(uk * Math.PI) * (m ? 16 : 40);
      W.anno(g, "@SpringBootApplication", x, y, col, { px: P.px, alpha: (1 - seg(fk, 0.5, 1)) * (uk > 0.02 ? 1 : 0), glow: 16 });
    }
    ANNOS04.forEach(([name, word], i) => {
      const k = E.out(clamp(fk * 2.2 - (i === 1 ? 0 : 0.6)));
      if (k <= 0) return;
      const [tx, ty] = target(i);
      const [mx, my] = target(1);
      const x = lerp(mx, tx, k);
      const y = lerp(my, ty, k);
      const scanOn = p >= 0.66 && i === 2;
      const a = (p >= 0.66 ? (scanOn ? 1 : 0.2) : k) * (m ? 1 - dimK : 1); // 모바일은 트리가 그 자리로 들어옴
      const pc = scanOn ? C_.amber : col;
      if (a > 0.01) W.anno(g, name, x, y, pc, { px: P.px, alpha: a, glow: scanOn ? 14 + 10 * pulse : p >= 0.66 ? 0 : 8 });
      if (m) D.text(g, word, P.labX, y + 5, { px: 13, w: 700, color: C_.ink2, alpha: a * seg(k, 0.6, 1) });
      else D.text(g, word, x, y + (P.px + 14) / 2 + 17, { px: 13, w: 700, color: C_.ink2, align: "center", alpha: a * seg(k, 0.6, 1) });
    });

    // ── 셋째 박자: 탐조등이 트리를 훑음 ──
    if (bk > 0 && tree) {
      const row = Math.min(items.length - 1, Math.floor(rowAt));
      const rr = tree.rows[items[row].name];
      const ty = rr.y + rr.h / 2;
      const tx = m ? L.tree.x + 150 : rr.x + rr.w + 30;
      const [sx, sy] = m ? [annoL.x + annoW + 20, annoL.cy + 10] : target(2);
      const sxx = m ? sx : sx - 120;
      if (rowAt < items.length + 0.5) beam04(g, sxx, sy, m ? tx : rr.x - 10, ty, L.tree.rowH * 1.1, 1);
      // 빛이 닿은 줄은 바 하나로 밝힘
      D.rect(g, rr.x - 6, rr.y + 2, (m ? 240 : 300) - rr.x + L.tree.x, rr.h - 4, { color: tint(C_.amber, 0.14), r: 4 });
    }

    /* 시선 자리 */
    g.mark("main", mainL.x + (m ? 60 : 70), mainL.cy);
    g.mark("anno", ax0, ay0);
    g.mark("scan", L.tree.x + (m ? 70 : 80), L.tree.y + L.tree.rowH / 2);
  },
});
