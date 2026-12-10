/* s25 테스트와 실행 — 왼쪽 OrderControllerTest 코드 카드. @SpringBootTest 알약이 줄에서 떠올라 오른쪽으로 날아가면 그 자리에서
   서버 상자가 통째로 부풀어 일곱 층(config/ … event/)이 쌓여요. 그다음 post("/orders") 알약이 카드에서 서버로 빨려 들어가고
   201이 isCreated 줄 옆에 찍혀요. 둘째 박자: @Container 줄에서 점이 내려가 아래 도커 상자 안 postgres:16 DB 통을 켜고, 서버와 DB가
   선으로 이어져요. 셋째 박자: 테스트 카드가 물러나고 compose.yaml 카드가 그 자리에 떠요. db · kafka · redis 줄이 차례로 밝을 때마다
   도커 상자 안 DB · 카프카 · Redis 칸이 하나씩 켜져요. */

const CODE25_D = ["@SpringBootTest", "@Testcontainers", "class OrderControllerTest {", "  @Container", "  static PostgreSQLContainer<?> db =", '      new PostgreSQLContainer<>("postgres:16");', "  @Test", "  void create() throws Exception {", '    mvc.perform(post("/orders").content(json))', "       .andExpect(status().isCreated());", "  }", "}"];
const CODE25_M = ["@SpringBootTest", "@Container", "static PostgreSQLContainer<?> db =", "  new PostgreSQLContainer<>(", '    "postgres:16");', "@Test", "void create() throws Exception {", '  mvc.perform(post("/orders"))', "    .andExpect(", "      status().isCreated());"];
const COMPOSE25 = ["services:", "  db:", "    image: postgres:16", "  kafka:", "    image: apache/kafka:3.9.0", "  redis:", "    image: redis:7"];
const LI25_D = { spring: 0, container: 3, perform: 8, created: 9 };
const LI25_M = { spring: 0, container: 1, perform: 7, created: 9 };
const SVC25 = [
  { key: "db", name: "DB", img: "postgres:16", c: C_.db },
  { key: "kafka", name: "카프카", img: "apache/kafka:3.9.0", c: C_.kafka },
  { key: "redis", name: "Redis", img: "redis:7", c: C_.redis },
];

function lay25(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      card: { x: G.x, y: G.y + 387, w: Math.min(304, G.w) },
      srv: { x: G.x + 4, y: G.y + 17, w: G.w - 8, h: 118, rowH: 13 },
      dock: { x: G.x + 4, y: G.y + 145, w: G.w - 8, h: 96 },
      li: LI25_M,
    };
  }
  return {
    m,
    card: { x: G.x, y: G.y + 26, w: 450 },
    srv: { x: G.x + G.w - 440, y: G.y + 226, w: 440, h: 160, rowH: 16 },
    dock: { x: G.x + G.w - 440, y: G.y + 406, w: 440, h: 180 },
    li: LI25_D,
  };
}

/** 서버 상자: 일곱 층이 이름과 색 띠로 쌓인다. k = 부푼 정도(0..1), 가운데에서 커진다. */
function server25(g, S, k, o = {}) {
  if (k <= 0) return;
  const a = o.alpha ?? 1;
  const cx = S.x + S.w / 2;
  const cy = S.y + S.h / 2;
  const w = S.w * k;
  const h = S.h * k;
  const c = g.ctx;
  c.save();
  c.translate(cx, cy);
  c.scale(k, k);
  c.translate(-cx, -cy);
  W.box(g, S.x, S.y, S.w, S.h, "서버", C_.ctrl, { px: g.m ? 13 : 15, alpha: a, glow: o.glow ?? 0 });
  const px = 13;
  const y0 = S.y + (g.m ? 26 : 36);
  const lw = g.m ? 92 : 110;
  LAYERS.forEach((ly, i) => {
    const y = y0 + i * S.rowH + S.rowH / 2;
    D.text(g, ly.name, S.x + 14, y + 4, { px, w: 700, fam: "mono", color: ly.c, alpha: a });
    D.rect(g, S.x + 14 + lw, y - 4, S.w - 28 - lw, 8, { color: tint(ly.c, 0.45), r: 3, alpha: a });
  });
  c.restore();
  void w;
  void h;
}

/** 도커 상자 안 칸 하나. on = 켜진 정도. */
function slot25(g, s, x, y, on, o = {}) {
  const { m } = g;
  const a = o.alpha ?? 1;
  const col = on > 0 ? s.c : C_.ink3;
  const dim = on > 0 ? 1 : 0.45;
  if (m) {
    if (s.key === "db") W.db(g, x, y, "", { w: 26, h: 20, color: col, alpha: a * dim, glow: on > 0 ? 12 * on : 0 });
    else D.rect(g, x - 13, y - 10, 26, 20, { color: on > 0 ? tint(col, 0.2) : undefined, stroke: col, sw: 1.5, r: 5, alpha: a * dim, glow: on > 0 ? 12 * on : 0, dash: on > 0 ? undefined : [3, 3] });
    D.text(g, s.name, x + 24, y + 5, { px: 13, w: 800, color: col, alpha: a * dim });
    D.text(g, s.img, x + 90, y + 5, { px: 13, w: 700, fam: "mono", color: on > 0 ? C_.ink : C_.ink3, alpha: a * dim });
    return;
  }
  if (s.key === "db") W.db(g, x, y, "", { w: 70, h: 56, color: col, alpha: a * dim, glow: on > 0 ? 14 * on : 0 });
  else D.rect(g, x - 35, y - 28, 70, 56, { color: on > 0 ? tint(col, 0.18) : undefined, stroke: col, sw: 1.6, r: 10, alpha: a * dim, glow: on > 0 ? 14 * on : 0, dash: on > 0 ? undefined : [4, 4] });
  D.text(g, s.name, x, y + 52, { px: 15, w: 800, color: col, align: "center", alpha: a * dim });
  D.text(g, s.img, x, y + 72, { px: 13, w: 700, fam: "mono", color: on > 0 ? C_.ink : C_.ink3, align: "center", alpha: a * dim });
}

scene({
  id: "s25",
  len: 340,
  ...T("s25", [0, 0.33, 0.66], [0.32, 0.3, 0.3]),
  draw(g, p) {
    const { m } = g;
    const L = lay25(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.4) * 0.5 + 0.5;
    const px = m ? 13 : 15;
    const beat = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;

    // ── 시간표 ──
    const lift = E.out(seg(p, 0.1, 0.14)); // @SpringBootTest가 줄에서 떠오른다
    const fly = E.inOut(seg(p, 0.17, 0.25)); // 서버 자리로 날아간다
    const grow = E.stamp(seg(p, 0.23, 0.275)); // 서버가 통째로 부푼다
    const req = E.inOut(seg(p, 0.275, 0.305)); // post("/orders")가 서버로
    const st = E.stamp(seg(p, 0.305, 0.325)); // 201
    const dockIn = seg(p, 0.3, 0.33); // 도커 상자(비어 있음)
    const dot = E.inOut(seg(p, 0.45, 0.53)); // @Container 줄에서 점이 도커로
    const dbOn = E.stamp(seg(p, 0.53, 0.58)); // postgres:16이 켜진다
    const link = E.reveal(seg(p, 0.58, 0.64)); // 서버 ↔ DB 선
    const swapOut = seg(p, 0.7, 0.76); // 테스트 카드가 물러난다
    const swapIn = E.out(seg(p, 0.76, 0.82)); // compose.yaml 카드
    const ons = [E.stamp(seg(p, 0.84, 0.88)), E.stamp(seg(p, 0.89, 0.93)), E.stamp(seg(p, 0.94, 0.98))];

    D.grid(g, 0.45);

    // ── 코드 카드: 테스트 → compose.yaml ──
    const lines = m ? CODE25_M : CODE25_D;
    let hi;
    if (beat === 0) hi = req > 0 ? [L.li.perform, L.li.created] : [L.li.spring];
    else if (beat === 1) hi = [L.li.container];
    else hi = null;
    const testA = beat < 2 ? 1 : 1 - swapOut;
    let card = null;
    let lnPin = null;
    if (testA > 0) {
      card = W.code(g, L.card.x, L.card.y, lines, { title: "src/test/OrderControllerTest.java", color: C_.test, hi, dim: 0.42, px, w: L.card.w, alpha: testA });
    }
    let ccard = null;
    if (swapIn > 0) {
      const chi = ons[2] > 0 ? [5, 6] : ons[1] > 0 ? [3, 4] : ons[0] > 0 ? [1, 2] : [0];
      ccard = W.code(g, L.card.x, L.card.y + (1 - swapIn) * 24, COMPOSE25, { title: "compose.yaml", color: C_.test, hi: chi, dim: 0.42, px, w: m ? L.card.w : 300, alpha: swapIn });
    }

    // ── 서버 상자(통째로) ──
    const S = L.srv;
    const svcGlow = (req > 0 && req < 1) || (st > 0 && st < 1) ? 18 : 0;
    server25(g, S, grow, { glow: svcGlow, alpha: beat === 2 ? 0.75 : 1 });

    // @SpringBootTest 알약이 떠올라 서버 자리로 날아간다
    if (card && lift > 0 && grow <= 0) {
      const ln = card.lines[L.li.spring];
      const c = g.ctx;
      c.save();
      D.font(g, px, 800, MONO);
      const tw = c.measureText("@SpringBootTest").width;
      c.restore();
      const x0 = ln.x + tw / 2;
      const y0 = ln.cy - lift * (m ? 24 : 28);
      const x1 = S.x + S.w / 2;
      const y1 = S.y + S.h / 2;
      const x = lerp(x0, x1, fly);
      const y = lerp(y0, y1, fly) - Math.sin(fly * Math.PI) * (m ? 0 : 40);
      W.anno(g, "@SpringBootTest", x, y, C_.test, { px, glow: 14 + 10 * lift, alpha: 1 - seg(fly, 0.9, 1) * 0.3 });
    }
    // post("/orders") 알약이 카드에서 서버로 빨려 들어간다
    if (card && req > 0 && req < 1) {
      const ln = card.lines[L.li.perform];
      const from = m ? [ln.x + ln.w + 10, ln.cy] : [card.x + card.w - 10, ln.cy];
      const to = m ? [S.x + S.w / 2, S.y + S.h] : [S.x, S.y + S.h / 2];
      const x = lerp(from[0], to[0], req);
      const y = lerp(from[1], to[1], req);
      W.req(g, x, y, { s: lerp(0.8, 0.35, req), text: 'post("/orders")', glow: 16, alpha: 1 - seg(req, 0.8, 1) });
    }
    if (card && st > 0) {
      const ln = card.lines[L.li.created];
      W.anno(g, "201", m ? ln.x + ln.w + 30 : card.x + card.w + 36, ln.cy, C_.ok, { px, alpha: Math.min(1, st) * testA, glow: 14 });
    }

    // ── 도커 상자 ──
    if (dockIn > 0) {
      const Dk = L.dock;
      const da = Math.min(1, dockIn * 1.3);
      W.box(g, Dk.x, Dk.y, Dk.w, Dk.h, "도커", C_.test, { px, alpha: da, glow: dbOn > 0 && dbOn < 1 ? 12 : 0 });
      const onOf = (i) => (i === 0 ? Math.max(dbOn, ons[0]) : ons[i]);
      SVC25.forEach((s, i) => {
        if (i > 0 && beat < 2) return; // 카프카 · Redis 칸은 compose.yaml에서
        const show = i === 0 ? 1 : swapIn;
        if (show <= 0) return;
        if (m) slot25(g, s, Dk.x + 30, Dk.y + 34 + i * 25, onOf(i), { alpha: da * show });
        else slot25(g, s, Dk.x + 80 + i * 140, Dk.y + 76, onOf(i), { alpha: da * show });
      });
      // 서버 ↔ DB 선
      if (link > 0) {
        const x0 = m ? Dk.x + 30 : Dk.x + 80;
        const y0 = m ? Dk.y + 34 - 12 : Dk.y + 76 - 28;
        D.poly(g, [[x0, S.y + S.h], [x0, y0]], link, { color: C_.db, w: 1.6, dash: [4, 6], alpha: 0.8 });
      }
      // @Container 줄에서 점이 도커로
      if (card && dot > 0 && dot < 1) {
        const ln = card.lines[L.li.container];
        const pts = m ? [[ln.x + ln.w + 16, ln.cy], [Dk.x + Dk.w - 20, ln.cy], [Dk.x + Dk.w - 20, Dk.y + Dk.h]] : [[card.x + card.w, ln.cy], [card.x + card.w + 32, ln.cy], [card.x + card.w + 32, Dk.y + 76 + 40], [Dk.x + 80 - 40, Dk.y + 76 + 40]];
        const head = D.poly(g, pts, dot, { color: C_.db, w: 1.4, dash: [4, 6], alpha: 0.7 });
        D.dot(g, head[0], head[1], m ? 5 : 7, { color: C_.db, glow: 16 + 8 * pulse });
      }
    }

    /* 시선 자리 */
    const cardRef = card ?? { x: L.card.x, w: L.card.w, lines: [] };
    const pinOf = (ln, cw) => (m ? [ln.x + ln.w, ln.cy] : [L.card.x + cw, ln.cy]);
    const lnS = card?.lines[L.li.spring] ?? { x: L.card.x + 16, w: 120, cy: L.card.y + 60 };
    const lnC = card?.lines[L.li.container] ?? { x: L.card.x + 16, w: 120, cy: L.card.y + 100 };
    const lnY = ccard?.lines[0] ?? { x: L.card.x + 16, w: 80, cy: L.card.y + 60 };
    const [tx, ty] = pinOf(lnS, L.card.w);
    const [cx, cy] = pinOf(lnC, L.card.w);
    const [yx, yy] = pinOf(lnY, m ? L.card.w : 300);
    g.mark("test", tx, ty);
    g.mark("container", cx, cy);
    g.mark("compose", yx, yy);
    void cardRef;
    void lnPin;
  },
});
