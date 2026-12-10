/* s04b 어노테이션 — OrderService 코드 카드의 첫 줄 @Service가 카드에서 떨어져 나와 알약이 되고 「어노테이션」 표가 붙어요.
   두 번째 박자: 알약이 오른쪽으로 날아가 뜻 카드(이 클래스를 서비스 빈으로)에 꽂히고, 코드 카드의 클래스가 선반 칸으로 들어가요.
   세 번째 박자: 아래 전원 스위치가 켜지면 탐조등이 코드 카드를 위에서 아래로 훑고, 읽힌 표시에서 연결선이 자라나요.
   네 번째 박자: 오른쪽이 폴더별 어노테이션 지도로 바뀌어요. 폴더 줄마다 그 폴더에서 쓰는 어노테이션 알약이 차례로 켜져요. */

const CODE04B = [
  "@Service",
  "public class OrderService {",
  "  private final OrderRepository orders;",
  "",
  "  public OrderService(OrderRepository orders) {",
  "    this.orders = orders;",
  "  }",
  "}",
];
const MAP04B = [
  ["config/", "config", ["@Configuration", "@Bean"]],
  ["controller/", "controller", ["@RestController", "@PostMapping", "@GetMapping", "@RequestBody", "@Valid"]],
  ["dto/", "dto", ["record", "@NotBlank", "@Min(1)"]],
  ["service/", "service", ["@Service", "@Transactional", "@Cacheable"]],
  ["domain/", "domain", ["@Entity", "@Table", "@Id", "@ManyToOne"]],
  ["repository/", "repository", ["JpaRepository", "@Query"]],
  ["event/", "event", ["@KafkaListener", "@Scheduled"]],
  ["global/", "global", ["@RestControllerAdvice", "@ExceptionHandler"]],
];
const MAP04B_M = MAP04B.map(([n, k, a]) => [n, k, a.slice(0, 2)]);

function lay04b(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      card: { x: G.x, y: G.y + 130, px: 12.5 },
      pill: { x: G.x + G.w * 0.5, y: G.y + 395 },
      mean: { x: G.x, y: G.y + 565, w: G.w, h: 90 },
      sw: { x: G.x + G.w * 0.5, y: G.y + G.h - 30 },
      map: { x: G.x, y: G.y + 380, rowH: 40 },
    };
  }
  return {
    m,
    card: { x: G.x + 20, y: G.y + 140, px: 15 },
    pill: { x: G.x + G.w * 0.7, y: G.y + 130 },
    mean: { x: G.x + G.w * 0.7 - 190, y: G.y + 306, w: 380, h: 112 },
    sw: { x: G.x + G.w * 0.7, y: G.y + G.h - 96 },
    map: { x: G.x + G.w * 0.52, y: G.y + 112, rowH: 56 },
  };
}

/** 선반 칸(빈 보관함). */
function shelf04b(g, x, y, w, h, a, filled) {
  D.rect(g, x, y, w, h, { color: "rgba(243,239,228,0.03)", stroke: C_.ink3, sw: 1.2, r: 8, alpha: a });
  for (let i = 1; i < 3; i++) D.line(g, x + (w / 3) * i, y, x + (w / 3) * i, y + h, { color: C_.line2, alpha: a });
  if (filled > 0) D.rect(g, x + 6, y + 6, w / 3 - 12, h - 12, { color: tint(C_.svc, 0.22), stroke: C_.svc, sw: 1.4, r: 6, alpha: a * filled, glow: 10 });
  if (filled > 0) D.text(g, "빈", x + w / 6, y + h / 2 + 5, { px: g.m ? 13 : 14, w: 800, color: C_.svc, align: "center", alpha: a * filled });
}

scene({
  id: "s04b",
  len: 400,
  ...T("s04b", [0, 0.26, 0.5, 0.74], [0.32, 0.34, 0.34, 0.3]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay04b(g);
    const rd = Engine.reduce;
    const lift = E.out(seg(p, 0.02, 0.1)); // @Service가 떠오른다
    const tagk = E.stamp(seg(p, 0.1, 0.16)); // 「어노테이션」 표
    const fly = E.inOut(seg(p, 0.28, 0.38)); // 알약이 뜻 카드로
    const meank = E.reveal(seg(p, 0.36, 0.44)); // 뜻 카드
    const shelfk = E.stamp(seg(p, 0.42, 0.49)); // 선반에 들어감
    const swk = E.stamp(seg(p, 0.52, 0.57)); // 스위치
    const scank = seg(p, 0.57, 0.68); // 탐조등
    const wirek = E.out(seg(p, 0.66, 0.73)); // 연결선
    const mapk = seg(p, 0.76, 0.98); // 지도
    const dimk = E.reveal(seg(p, 0.69, 0.74)); // 지도 박자 전에 앞 그림이 물러난다
    const b4 = p >= 0.74;
    const b3 = p >= 0.5 && !b4;

    D.grid(g, 0.4);

    // ── 코드 카드: 첫 줄 @Service는 떠오른 뒤 자리만 흐리게 남는다 ──
    const cardA = lerp(1, 0.12, dimk);
    const lines = CODE04B.map((l, i) => (i === 0 && lift > 0 ? "" : l));
    const card = W.code(g, L.card.x, L.card.y, lines, { title: "service/OrderService.java", color: C_.svc, px: L.card.px, hi: [0, 1], dim: b3 ? 0.9 : 0.5, alpha: cardA, glow: 0 });
    const l0 = card.lines[0];
    // 탐조등: 카드 위를 위→아래로 훑는 밝은 띠
    if (scank > 0 && scank < 1) {
      const yy = lerp(card.y + 8, card.y + card.h - 8, E.inOut(scank));
      D.rect(g, card.x + 4, yy - 12, card.w - 8, 24, { color: tint(C_.amber, 0.16), r: 6 });
      D.line(g, card.x + 4, yy, card.x + card.w - 4, yy, { color: C_.amber, w: 1.6, glow: 14 });
    }
    // 읽힌 표시 → 연결선(카드 @Service 자리에서 선반까지)
    const shelfBox = m ? { x: L.mean.x, y: L.mean.y + L.mean.h + 14, w: L.mean.w, h: 44 } : { x: L.mean.x, y: L.mean.y + L.mean.h + 18, w: L.mean.w, h: 52 };

    // ── @Service 알약: 떠오름 → 날아감 ──
    const home = { x: l0.x + 42, y: l0.cy };
    const up = { x: home.x + (m ? 0 : 60), y: home.y - (m ? 36 : 44) };
    let ax = lerp(home.x, up.x, lift);
    let ay = lerp(home.y, up.y, lift);
    if (fly > 0) {
      ax = lerp(up.x, L.pill.x, fly);
      ay = lerp(up.y, L.pill.y, fly) - Math.sin(fly * Math.PI) * (m ? 30 : 60);
    }
    const pillA = lerp(1, 0.15, dimk);
    if (lift > 0) W.anno(g, "@Service", ax, ay, C_.svc, { glow: 14 + 10 * lift, alpha: pillA });
    // 「어노테이션」 표: 알약 위에 걸린다
    if (tagk > 0 && fly < 1) {
      const ty = ay - (m ? 34 : 40);
      D.text(g, "어노테이션", ax, ty, { px: (m ? 15 : 18) * (0.75 + 0.25 * tagk), w: 900, color: C_.amber, align: "center", alpha: clamp(tagk * 1.5) * (1 - fly) });
      D.line(g, ax, ty + 6, ax, ay - 18, { color: C_.amber, w: 1.2, alpha: 0.7 * (1 - fly) });
      // @ 글자 아래 밑줄 → 「@로 시작」
      D.line(g, ax - 44, ay + 16, ax - 30, ay + 16, { color: C_.amber, w: 2, alpha: tagk * (1 - fly) });
    }

    // ── 뜻 카드 + 선반 ──
    const meanA = (b3 ? 0.14 : 1) * (b4 ? 0 : 1) * meank;
    if (meanA > 0.01) {
      D.rect(g, L.mean.x, L.mean.y, L.mean.w, L.mean.h, { color: tint(C_.svc, 0.07), stroke: C_.svc, sw: 1.4, r: 12, alpha: meanA });
      D.text(g, "뜻", L.mean.x + 16, L.mean.y + 26, { px: m ? 13 : 14, w: 800, color: C_.ink3, alpha: meanA });
      D.text(g, "이 클래스를", L.mean.x + 16, L.mean.y + (m ? 54 : 60), { px: m ? 17 : 21, w: 800, color: C_.ink, alpha: meanA });
      D.text(g, "서비스 빈으로 만들어요", L.mean.x + 16, L.mean.y + (m ? 80 : 92), { px: m ? 17 : 21, w: 800, color: C_.svc, alpha: meanA });
      shelf04b(g, shelfBox.x, shelfBox.y, shelfBox.w, shelfBox.h, meanA, shelfk);
      D.text(g, "빈 선반", shelfBox.x + shelfBox.w - 8, shelfBox.y - 8, { px: m ? 12 : 13, w: 700, color: C_.ink3, align: "right", alpha: meanA });
    }
    // 클래스가 선반으로 들어가는 조각(카드 두 번째 줄에서 선반 첫 칸으로)
    if (shelfk > 0 && shelfk < 1 && !b4) {
      const l1 = card.lines[1];
      const sx = lerp(l1.x + 90, shelfBox.x + shelfBox.w / 6, shelfk);
      const sy = lerp(l1.cy, shelfBox.y + shelfBox.h / 2, shelfk) - Math.sin(shelfk * Math.PI) * 40;
      D.text(g, "OrderService", sx, sy + 5, { px: m ? 13 : 14, w: 800, fam: "mono", color: C_.svc, align: "center", alpha: 1 - seg(shelfk, 0.85, 1), stroke: 4 });
    }

    // ── 스위치 · 연결선(박자 3) ──
    const swA = lerp(1, 0.15, dimk) * swk;
    if (swA > 0.01) {
      const r = m ? 16 : 22;
      D.dot(g, L.sw.x, L.sw.y, r + 6, { fill: false, ring: C_.amber, ringW: 1.6, alpha: swA });
      D.dot(g, L.sw.x, L.sw.y, r, { color: tint(C_.amber, 0.25 + 0.5 * clamp(scank * 3)), alpha: swA, glow: 18 * clamp(scank * 3) });
      D.line(g, L.sw.x, L.sw.y - r + 8, L.sw.x, L.sw.y + 2, { color: C_.amber, w: 2.4, alpha: swA });
      D.text(g, "서버 켜짐", L.sw.x, L.sw.y + r + (m ? 20 : 24), { px: m ? 13 : 15, w: 800, color: C_.amber, align: "center", alpha: swA });
    }
    if (wirek > 0 && dimk < 1) {
      // 읽힌 @Service 자리 → 선반 첫 칸으로 연결선이 자란다
      const from = [l0.x + 10, l0.cy];
      const to = [shelfBox.x + shelfBox.w / 6, shelfBox.y + shelfBox.h / 2];
      const mid = m ? [from[0], (from[1] + to[1]) / 2] : [(from[0] + to[0]) / 2, from[1]];
      D.poly(g, [from, mid, [mid[0], to[1]], to], wirek, { color: C_.amber, w: 1.8, glow: 10 * (1 - dimk), dash: [4, 5], alpha: 1 - dimk });
      D.text(g, "연결", m ? from[0] + 40 : mid[0], m ? mid[1] : from[1] - 12, { px: m ? 13 : 14, w: 800, color: C_.amber, align: "center", alpha: seg(wirek, 0.6, 1) * (1 - dimk), stroke: 4 });
    }

    // ── 지도(박자 4): 폴더 줄마다 어노테이션 알약 ──
    if (mapk > 0) {
      const rows = m ? MAP04B_M : MAP04B;
      rows.forEach(([name, key, annos], i) => {
        const a = clamp(mapk * (rows.length + 1) - i);
        if (a <= 0) return;
        const y = L.map.y + i * L.map.rowH;
        const col = C_.layer[key];
        D.text(g, name, L.map.x, y + 5, { px: m ? 13 : 15, w: 800, fam: "mono", color: col, alpha: a });
        let x = L.map.x + (m ? 96 : 132);
        annos.forEach((an, j) => {
          const aj = clamp(a * annos.length - j * 0.6);
          if (aj <= 0) return;
          const px = m ? 12 : 13;
          const c = g.ctx;
          c.save();
          D.font(g, px, 800, MONO);
          const w = c.measureText(an).width + 18;
          c.restore();
          if (x + w > G.x + G.w - 4) return;
          W.anno(g, an, x + w / 2, y, col, { px, padX: 9, glow: 6, alpha: aj });
          x += w + 8;
        });
      });
    }

    /* 시선 자리 */
    g.mark("at", up.x, up.y);
    g.mark("mean", L.pill.x, L.pill.y);
    g.mark("read", L.sw.x, L.sw.y);
    g.mark("map", L.map.x + 10, L.map.y);
  },
});
