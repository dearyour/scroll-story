/* s02 build.gradle — 왼쪽 작은 트리에서 build.gradle만 밝고, 가운데 코드 카드에 dependencies 줄이 타자로 찍혀요.
   찍힌 뒤 글 속 낱말(web · jpa · kafka)이 코드 줄 안에서 밑줄로 켜져요.
   둘째 박자: spring-boot-starter-web 줄에서 상자 하나가 떠올라 오른쪽으로 날아가고, 그 상자 밑에서
   spring-webmvc · tomcat · jackson 상자가 줄줄이 딸려 나와 매달려요(묶음이 통째로 따라옴).
   셋째 박자: 그중 tomcat 상자가 커지며 문(8080) 달린 작은 웹 서버가 되고, 아래에서 주문 요청 알약이 문 앞까지 올라와 두드려요. */

const LINES02_D = [
  "dependencies {",
  "  implementation 'spring-boot-starter-web'",
  "  implementation 'spring-boot-starter-data-jpa'",
  "  implementation 'spring-boot-starter-validation'",
  "  implementation 'spring-kafka'",
  "  runtimeOnly 'postgresql'",
  "}",
];
const LINES02_M = [
  "dependencies {",
  "  'spring-boot-starter-web'",
  "  'spring-boot-starter-data-jpa'",
  "  'spring-boot-starter-validation'",
  "  'spring-kafka'",
  "  'postgresql'",
  "}",
];
const WORDS02 = [
  [1, "web"],
  [2, "jpa"],
  [4, "kafka"],
];
const BUNDLE02 = ["spring-webmvc", "tomcat", "jackson"];
const TREE02_D = [
  { d: 0, name: "cafe-api/", dir: true, layer: "root" },
  { d: 1, name: "build.gradle", layer: "root" },
  { d: 1, name: "compose.yaml", layer: "test" },
  { d: 1, name: "src/main/resources/", dir: true, layer: "resources" },
  { d: 2, name: "application.yml", layer: "root" },
  { d: 1, name: "src/main/java/…/cafe/", dir: true, layer: "root" },
  { d: 2, name: "CafeApplication.java", layer: "root" },
];
const TREE02_M = TREE02_D.slice(0, 2);

function lay02(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      tree: { x: G.x, y: G.y + 12, rowH: 22, px: 13, indent: 14, items: TREE02_M },
      card: { x: G.x, y: G.y + 187, px: 13, pad: 12, lines: LINES02_M },
      bundle: { x: 160, y: G.y + 407, w: 214, h: 34 },
      kids: { x: 160, y0: G.y + 452, gap: 40, w: 160, h: 30 },
      srv: { x: 160, y: G.y + 502, w: 250, h: 100 },
      pill: { x0: 160, y0: G.y + 600, s: 0.8 },
    };
  }
  return {
    m,
    tree: { x: G.x, y: G.y + 188, rowH: 24, px: 13, indent: 18, items: TREE02_D },
    card: { x: G.x + 242, y: G.y + 180, px: 15, pad: 16, lines: LINES02_D },
    bundle: { x: G.x + 857, y: G.y + 226, w: 244, h: 40 },
    kids: { x: G.x + 857, y0: G.y + 288, gap: 46, w: 180, h: 34 },
    srv: { x: G.x + 857, y: G.y + 336, w: 240, h: 160 },
    pill: { x0: G.x + 857, y0: G.y + 586, s: 0.9 },
  };
}

/** 묶음 상자(이름이 가운데). (x, y) = 가운데. */
function box02(g, s, x, y, w, h, col, o = {}) {
  const a = o.alpha ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, {
    color: o.fill ?? tint(col, 0.12),
    stroke: col,
    sw: 1.5,
    r: 8,
    alpha: a,
    glow: o.glow ?? 0,
  });
  D.text(g, s, x, y + (o.px ?? (g.m ? 13 : 15)) * 0.36, {
    px: o.px ?? (g.m ? 13 : 15),
    w: 800,
    fam: "mono",
    color: o.text ?? col,
    align: "center",
    alpha: a,
  });
}

scene({
  id: "s02",
  len: 330,
  ...T("s02", [0, 0.33, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay02(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.4) * 0.5 + 0.5;
    const tk = seg(p, 0.02, 0.17); // 코드 타자
    const wk = seg(p, 0.19, 0.3); // 낱말 밑줄
    const lk = E.inOut(seg(p, 0.35, 0.46)); // 상자가 떠올라 오른쪽으로
    const ck = seg(p, 0.47, 0.63); // 묶음이 줄줄이
    const dimK = p >= 0.66 ? 1 : 0; // 셋째 박자 경계에서 바로(동작 줄이기는 박자 2의 완성 상태를 0.659에서 그리므로 그 전에 흐려지면 안 됨): 카드 · 트리 · 묶음 상자는 뒤로, 다른 상자는 사라짐(셋째 박자 글 자리)
    const sk = E.out(seg(p, 0.68, 0.8)); // tomcat이 서버로
        const pk = E.inOut(seg(p, 0.84, 0.95)); // 요청 알약이 문 앞으로
    const kk = E.stamp(seg(p, 0.95, 0.99)); // 두드림
    const col = C_.root;

    D.grid(g, 0.45);

    // ── 트리 · 코드 카드(셋째 박자에는 뒤로) ──
    const backA = lerp(1, 0.07, dimK); // 0.07: 읽기 구간 스포트라이트(어두운 덮개)가 알파를 올리므로, 글 밑에 남는 요소는 거의 지워야 잉크로 안 잡힘
    W.tree(g, L.tree.x, L.tree.y, {
      items: L.tree.items,
      hi: ["build.gradle"],
      rowH: L.tree.rowH,
      px: L.tree.px,
      indent: L.tree.indent,
      alpha: backA,
    });
    const hi =
      p >= 0.33 ? [1] : wk > 0 ? WORDS02.filter((_, i) => wk * 3 > i).map(([i]) => i) : null;
    const card = W.code(g, L.card.x, L.card.y, L.card.lines, {
      title: "build.gradle",
      color: col,
      px: L.card.px,
      pad: L.card.pad,
      k: tk,
      hi,
      dim: 0.5,
      alpha: backA,
    });

    // 낱말 밑줄: web · jpa · kafka
    const c = g.ctx;
    if (wk > 0 && p < 0.33) {
      WORDS02.forEach(([li, word], i) => {
        const k = E.out(clamp(wk * 3 - i));
        if (k <= 0) return;
        const line = L.card.lines[li];
        const idx = line.indexOf(word);
        c.save();
        D.font(g, L.card.px, 600, MONO);
        const x0 = card.lines[li].x + c.measureText(line.slice(0, idx)).width;
        const ww = c.measureText(word).width;
        c.restore();
        const yy = card.lines[li].cy + L.card.px * 0.75;
        D.line(g, x0, yy, x0 + ww * k, yy, { color: C_.amber, w: 2.5, glow: 10 });
        D.text(g, word, x0, card.lines[li].cy + L.card.px * 0.36, {
          px: L.card.px,
          w: 800,
          fam: "mono",
          color: C_.amber,
          alpha: k,
        });
      });
    }

    // ── 둘째 박자: web 스타터 상자가 줄에서 떠올라 오른쪽으로, 묶음이 줄줄이 ──
    const line1 = L.card.lines[1];
    const idx1 = line1.indexOf("spring-boot-starter-web");
    c.save();
    D.font(g, L.card.px, 600, MONO);
    const sx =
      card.lines[1].x +
      c.measureText(line1.slice(0, idx1)).width +
      c.measureText("spring-boot-starter-web").width / 2;
    c.restore();
    const sy = card.lines[1].cy;
    const bundleA = lerp(1, m ? 0.07 : 0.2, dimK); // 묶음 상자는 흐리게 남고(모바일은 글 밑이라 거의 지움)
    const kidA = 1 - dimK; // 다른 상자는 사라짐(서버가 그 자리를 씀)
    if (lk > 0) {
      const bx = m ? lerp(sx, L.bundle.x, lk) : lerp(sx, L.bundle.x, lk);
      const by = m
        ? lerp(sy, L.bundle.y, lk)
        : lerp(sy, L.bundle.y, lk) - Math.sin(lk * Math.PI) * 30;
      const bw = lerp(L.bundle.w * 0.9, L.bundle.w, lk);
      box02(g, "spring-boot-starter-web", bx, by, bw, L.bundle.h, col, {
        alpha: bundleA,
        glow: dimK > 0 ? 0 : lk < 1 ? 14 : 4,
        px: m ? 12.5 : 14,
        fill: "rgba(12,12,15,0.9)",
      });
    }
    const kid = (i) => ({ x: L.kids.x, y: L.kids.y0 + i * L.kids.gap });
    BUNDLE02.forEach((name, i) => {
      const k = E.out(clamp(ck * 3.4 - i * 1.1));
      if (k <= 0) return;
      const { x, y } = kid(i);
      const isTomcat = name === "tomcat";
      const yy = lerp(L.bundle.y + L.bundle.h / 2, y, k);
      // 매단 줄
      const prevY = i === 0 ? L.bundle.y + L.bundle.h / 2 : kid(i - 1).y + L.kids.h / 2;
      const a = isTomcat ? 1 - sk : kidA;
      if (a > 0.01) {
        D.line(g, x, prevY, x, yy - L.kids.h / 2, {
          color: col,
          w: 1.2,
          alpha: 0.7 * a * k,
          dash: [3, 4],
        });
        box02(g, name, x, yy, L.kids.w, L.kids.h, isTomcat ? C_.ctrl : col, {
          alpha: a * k,
          px: m ? 13 : 14,
          glow: isTomcat && p >= 0.66 ? 12 : 0,
        });
      }
    });

    // ── 셋째 박자: tomcat 상자가 커져 문(8080) 달린 웹 서버가 됨 ──
    const tomcatY = kid(1).y;
    if (sk > 0) {
      const w = lerp(L.kids.w, L.srv.w, sk);
      const h = lerp(L.kids.h, L.srv.h, sk);
      const cx = L.srv.x;
      const cy = lerp(tomcatY, L.srv.y, sk);
      const sc = C_.ctrl;
      D.rect(g, cx - w / 2, cy - h / 2, w, h, {
        color: tint(sc, 0.08),
        stroke: sc,
        sw: 1.8,
        r: 12,
        glow: 10 + 16 * kk,
      });
      const la = seg(sk, 0.6, 1);
      D.text(g, "tomcat", cx - w / 2 + 14, cy - h / 2 + (m ? 22 : 26), {
        px: m ? 14 : 16,
        w: 800,
        fam: "mono",
        color: sc,
        alpha: la,
      });
      D.text(g, "웹 서버", cx + w / 2 - 12, cy - h / 2 + (m ? 22 : 26), {
        px: m ? 13 : 15,
        w: 700,
        color: C_.ink2,
        align: "right",
        alpha: la,
      });
      // 문: 아래 벽 가운데, 포트 번호 8080
      const dw = m ? 54 : 64;
      const dh = m ? 30 : 38;
      const dx = cx;
      const dy = cy + h / 2;
      D.rect(g, dx - dw / 2, dy - dh, dw, dh, {
        color: tint(C_.row, 0.1 + 0.3 * kk),
        stroke: C_.row,
        sw: 1.6,
        r: 5,
        alpha: la,
        glow: 8 + 20 * kk,
      });
      D.text(g, "8080", dx, dy - dh / 2 + 5, {
        px: m ? 13 : 15,
        w: 800,
        fam: "mono",
        color: C_.row,
        align: "center",
        alpha: la,
      });
      D.text(g, "문", dx + dw / 2 + 8, dy - dh / 2 + 5, {
        px: m ? 13 : 14,
        w: 700,
        color: C_.ink2,
        alpha: la,
      });
      // 요청 알약이 아래에서 문 앞으로
      if (p >= 0.66) {
        const py0 = L.pill.y0;
        const py1 = dy + (m ? 20 : 26);
        const ry = lerp(py0, py1, pk) - kk * 4;
        W.req(g, L.pill.x0, ry, {
          s: L.pill.s,
          text: m ? REQ.menu : undefined,
          glow: 14 + 10 * pulse + 20 * kk,
        });
        if (pk < 1)
          D.text(g, "프론트에서", L.pill.x0, py0 + (m ? 24 : 30), {
            px: m ? 12.5 : 14,
            w: 700,
            color: C_.ink3,
            align: "center",
            alpha: 1 - pk,
          });
      }
    }

    /* 시선 자리 */
    g.mark("file", card.x + (m ? 40 : 56), card.y + L.card.px);
    g.mark("bundle", sx, sy);
    g.mark("tomcat", L.srv.x - L.srv.w / 2, L.srv.y);
  },
});
