/* s03 application.yml — 트리에서 application.yml만 밝고, 코드 카드에 yml 줄이 타자로 찍혀요.
   찍힌 뒤 글 속 낱말(포트 번호 · DB 주소 · 카프카 주소) 꼬리표가 그 줄 끝에 실로 매달려 붙어요.
   둘째 박자: 카드에서 종이 두 장이 벗겨져 나와 application-dev.yml · application-prod.yml 작은 카드가 되고,
   각자 다른 DB 통(개발용 DB · 운영용 DB)으로 선이 가요. 코드는 한 장 그대로예요.
   셋째 박자: password: ${DB_PASSWORD} 줄이 밝고, 밖의 「환경 변수」 상자에서 자물쇠 달린 값(●●●●)이 날아와 그 자리에 끼워져요. */

const LINES03_D = [
  "server:",
  "  port: 8080",
  "spring:",
  "  datasource:",
  "    url: jdbc:postgresql://localhost:5432/cafe",
  "    username: cafe",
  "    password: ${DB_PASSWORD}",
  "  kafka:",
  "    bootstrap-servers: localhost:9092",
];
const LINES03_M = ["server:", "  port: 8080", "spring:", "  datasource:", "    username: cafe", "    password: ${DB_PASSWORD}", "  kafka:", "    bootstrap-servers: localhost:9092"];
/* 꼬리표: [줄 번호, 글 속 낱말] */
const TAGS03_D = [
  [1, "포트 번호"],
  [4, "DB 주소"],
  [8, "카프카 주소"],
];
const TAGS03_M = [
  [1, "포트 번호"],
  [3, "DB 주소"],
  [6, "카프카 주소"],
];
const SPLIT03 = [
  { file: "application-dev.yml", addr: "localhost:5432/cafe", db: "개발용 DB" },
  { file: "application-prod.yml", addr: "db.internal:5432/cafe", db: "운영용 DB" },
];
const TREE03_D = [
  { d: 0, name: "cafe-api/", dir: true, layer: "root" },
  { d: 1, name: "build.gradle", layer: "root" },
  { d: 1, name: "src/main/resources/", dir: true, layer: "resources" },
  { d: 2, name: "application.yml", layer: "root" },
  { d: 1, name: "src/main/java/…/cafe/", dir: true, layer: "root" },
];
const TREE03_M = [TREE03_D[0], TREE03_D[2], TREE03_D[3]];

function lay03(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      tree: { x: G.x, y: G.y + 12, rowH: 22, px: 13, indent: 14, items: TREE03_M },
      card: { x: G.x, y: G.y + 227, px: 13, pad: 12, lines: LINES03_M, tags: TAGS03_M, pwLine: 5, urlLine: 3 },
      mini: [
        { x: G.x, y: G.y + 477, w: 196, h: 60 },
        { x: G.x, y: G.y + 562, w: 196, h: 60 },
      ],
      dbs: [
        { x: G.x + 252, y: G.y + 500 },
        { x: G.x + 252, y: G.y + 585 },
      ],
      env: { x: 175, y: G.y + 150, w: 250, h: 54 },
    };
  }
  return {
    m,
    tree: { x: G.x, y: G.y + 156, rowH: 24, px: 13, indent: 18, items: TREE03_D },
    card: { x: G.x + 222, y: G.y + 156, px: 15, pad: 16, lines: LINES03_D, tags: TAGS03_D, pwLine: 6, urlLine: 4 },
    mini: [
      { x: G.x + 684, y: G.y + 170, w: 200, h: 66 },
      { x: G.x + 684, y: G.y + 330, w: 200, h: 66 },
    ],
    dbs: [
      { x: G.x + 946, y: G.y + 206 },
      { x: G.x + 946, y: G.y + 366 },
    ],
    env: { x: G.x + 842, y: G.y + 520, w: 250, h: 62 },
  };
}

/** 둥근 꼬리표(한국어 라벨). (x, y) = 가운데. 돌려주는 값: 너비. */
function chip03(g, s, x, y, col, o = {}) {
  const px = o.px ?? (g.m ? 13 : 15);
  const c = g.ctx;
  c.save();
  D.font(g, px, 800, SANS);
  const w = c.measureText(s).width + 26;
  c.restore();
  const h = px + (g.m ? 10 : 12);
  const a = o.alpha ?? 1;
  D.rect(g, x - w / 2, y - h / 2, w, h, { color: o.fill ?? tint(col, 0.16), stroke: col, sw: 1.4, r: h / 2, alpha: a, glow: o.glow ?? 8 });
  if (o.hole) D.dot(g, x - w / 2 + 9, y, 2.5, { color: "#050506", ring: col, ringW: 1.3, alpha: a });
  D.text(g, s, x + (o.hole ? 4 : 0), y + px * 0.36, { px, w: 800, color: o.text ?? col, align: "center", alpha: a });
  return w;
}

/** 자물쇠 하나. (x, y) = 가운데. */
function lock03(g, x, y, s, col, a = 1) {
  const c = g.ctx;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = col;
  c.fillStyle = tint(col, 0.35);
  c.lineWidth = 1.6 * s;
  c.beginPath();
  c.arc(x, y - 2 * s, 4.5 * s, Math.PI, 0);
  c.stroke();
  c.beginPath();
  c.roundRect(x - 6 * s, y - 2 * s, 12 * s, 9 * s, 2 * s);
  c.fill();
  c.stroke();
  c.restore();
}

scene({
  id: "s03",
  len: 330,
  ...T("s03", [0, 0.33, 0.66]),
  draw(g, p) {
    const { m } = g;
    const L = lay03(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.4) * 0.5 + 0.5;
    const tk = seg(p, 0.02, 0.15); // 타자
    const gk = seg(p, 0.17, 0.3); // 꼬리표 셋
    const tagOut = 1 - seg(p, 0.34, 0.4); // 둘째 박자에 꼬리표 물러남
    const dimK = p >= 0.66 ? 1 : 0; // 셋째 박자 경계에서 바로(동작 줄이기는 박자 2의 완성 상태를 0.659에서 그리므로 그 전에 흐려지면 안 됨): 두 장 · DB는 뒤로
    const ek = E.stamp(seg(p, 0.68, 0.74)); // 환경 변수 상자
    const vk = E.inOut(seg(p, 0.76, 0.9)); // 값이 날아감
    const dk = E.stamp(seg(p, 0.9, 0.95)); // 끼워짐
    const col = C_.root;
    const c = g.ctx;

    D.grid(g, 0.45);

    // ── 트리 · 코드 카드 ──
    W.tree(g, L.tree.x, L.tree.y, { items: L.tree.items, hi: ["application.yml"], rowH: L.tree.rowH, px: L.tree.px, indent: L.tree.indent });
    const hi = p >= 0.66 ? [L.card.pwLine] : p >= 0.33 ? [L.card.urlLine] : gk > 0 ? L.card.tags.filter((_, i) => gk * 3 > i).map(([i]) => i) : null;
    const card = W.code(g, L.card.x, L.card.y, L.card.lines, { title: "application.yml", color: col, px: L.card.px, pad: L.card.pad, k: tk, hi, dim: 0.5 });

    // ── 첫 박자: 꼬리표가 줄 끝에 실로 매달려 붙음 ──
    if (gk > 0 && tagOut > 0) {
      L.card.tags.forEach(([li, word], i) => {
        const k = clamp(gk * 3 - i);
        if (k <= 0) return;
        const ln = card.lines[li];
        const ax = ln.x + ln.w + 10;
        const ay = ln.cy;
        const drop = (1 - E.out(seg(k, 0, 0.6))) * -40;
        const a = seg(k, 0, 0.3) * tagOut;
        const tx = m ? ax + 50 : card.x + card.w + 72;
        const ang = k >= 1 || rd ? 0 : -0.35 * Math.exp(-4 * k) * Math.cos(k * 14);
        c.save();
        c.translate(ax, ay);
        c.rotate(ang);
        D.line(g, 0, 0, tx - ax - 30, drop, { color: C_.ink2, w: 1.2, alpha: a });
        D.dot(g, 0, 0, 3, { color: C_.ink2, alpha: a });
        chip03(g, word, tx - ax + 12, drop, C_.amber, { alpha: a, hole: true, fill: tint(C_.amber, 0.14), text: C_.ink });
        c.restore();
      });
    }

    // ── 둘째 박자: 종이 두 장이 벗겨져 나와 dev · prod 작은 카드가 되고, 다른 DB 통으로 ──
    const splitA = lerp(1, 0.07, dimK); // 0.07: 읽기 구간 스포트라이트(어두운 덮개)가 알파를 올리므로, 글 밑에 남는 요소는 거의 지워야 잉크로 안 잡힘
    SPLIT03.forEach((sp, i) => {
      const k = E.inOut(seg(p, 0.35 + i * 0.11, 0.47 + i * 0.11));
      if (k <= 0) return;
      const mi = L.mini[i];
      const x = lerp(card.x, mi.x, k);
      const y = lerp(card.y, mi.y, k);
      const w = lerp(card.w, mi.w, k);
      const h = lerp(card.h, mi.h, k);
      if (k < 1) {
        D.rect(g, x, y, w, h, { color: "rgba(10,10,13,0.7)", stroke: col, sw: 1.5, r: 10, alpha: 0.9, glow: 10 });
        D.text(g, sp.file, x + 14, y + (m ? 20 : 24), { px: m ? 12.5 : 13, w: 700, fam: "mono", color: col, alpha: seg(k, 0.5, 1) });
      } else {
        D.rect(g, mi.x, mi.y, mi.w, mi.h, { color: "rgba(10,10,13,0.86)", stroke: col, sw: 1.5, r: 10, alpha: splitA });
        D.rect(g, mi.x, mi.y + 10, 3, mi.h - 20, { color: col, r: 1.5, alpha: splitA });
        D.text(g, sp.file, mi.x + 14, mi.y + (m ? 22 : 26), { px: m ? 12.5 : 13, w: 700, fam: "mono", color: col, alpha: splitA });
        D.text(g, sp.addr, mi.x + 14, mi.y + mi.h - (m ? 14 : 16), { px: m ? 13 : 14, w: 700, fam: "mono", color: C_.amber, alpha: splitA });
      }
      // DB 통으로 가는 선
      const lk = seg(p, 0.5 + i * 0.06, 0.6 + i * 0.06);
      if (lk > 0) {
        const db = L.dbs[i];
        const x1 = mi.x + mi.w;
        const y1 = mi.y + mi.h / 2;
        const dbw = m ? 56 : 84;
        D.poly(g, [[x1, y1], [db.x - dbw / 2 - 6, db.y]], lk, { color: C_.db, w: 1.6, alpha: 0.8 * splitA, dash: [4, 5] });
        W.db(g, db.x, db.y, sp.db, { w: dbw, h: m ? 46 : 62, color: C_.db, alpha: seg(lk, 0.3, 1) * splitA, glow: lk >= 1 && p < 0.66 ? 12 : 0 });
      }
    });

    // ── 셋째 박자: 환경 변수 상자에서 자물쇠 값이 ${DB_PASSWORD} 자리로 ──
    const pw = card.lines[L.card.pwLine];
    const pwLine = L.card.lines[L.card.pwLine];
    c.save();
    D.font(g, L.card.px, 600, MONO);
    const slotX = pw.x + c.measureText(pwLine.slice(0, pwLine.indexOf("${"))).width;
    const slotW = c.measureText("${DB_PASSWORD}").width;
    c.restore();
    if (ek > 0) {
      const E0 = L.env;
      const ew = E0.w * ek;
      D.rect(g, E0.x - ew / 2, E0.y - E0.h / 2, ew, E0.h, { color: tint(C_.amber, 0.06), stroke: C_.amber, sw: 1.5, r: 12, alpha: ek, dash: [6, 5] });
      D.text(g, "환경 변수", E0.x - E0.w / 2 + 14, E0.y - E0.h / 2 + (m ? 18 : 20), { px: m ? 13 : 14, w: 800, color: C_.amber, alpha: seg(ek, 0.5, 1) });
      D.text(g, "DB_PASSWORD", E0.x - E0.w / 2 + 14, E0.y + E0.h / 2 - (m ? 10 : 12), { px: m ? 13 : 14, w: 700, fam: "mono", color: C_.ink2, alpha: seg(ek, 0.5, 1) });
      // 값(●●●●) + 자물쇠: 상자 오른쪽에서 출발해 줄의 ${DB_PASSWORD} 자리로
      const vx0 = E0.x + E0.w / 2 - (m ? 44 : 52);
      const vy0 = E0.y + 6;
      const vx1 = slotX + slotW / 2;
      const vy1 = pw.cy;
      const vx = lerp(vx0, vx1, vk);
      const vy = lerp(vy0, vy1, vk) - Math.sin(vk * Math.PI) * (m ? 20 : 40);
      const va = seg(ek, 0.6, 1);
      const vw = (m ? 70 : 82) + 6 * dk;
      const vh = (m ? 24 : 28) + 4 * dk;
      if (dk > 0) D.rect(g, slotX - 4, pw.cy - vh / 2, slotW + 8, vh, { color: "rgba(10,10,13,0.95)", r: 6 });
      D.rect(g, vx - vw / 2, vy - vh / 2, vw, vh, { color: tint(C_.amber, 0.18 + 0.12 * dk), stroke: C_.amber, sw: 1.5, r: vh / 2, alpha: va, glow: 10 + 10 * pulse + 16 * dk });
      lock03(g, vx - vw / 2 + 14, vy, m ? 1 : 1.15, C_.amber, va);
      D.text(g, "●●●●", vx + 8, vy + 5, { px: m ? 13 : 14, w: 800, fam: "mono", color: C_.amber, align: "center", alpha: va });
    }

    /* 시선 자리 */
    g.mark("yml", card.x + (m ? 40 : 56), card.y + L.card.px);
    const ul = card.lines[L.card.urlLine];
    g.mark("split", ul.x + (m ? 50 : 60), ul.cy);
    g.mark("env", slotX + slotW / 2, pw.cy);
  },
});
