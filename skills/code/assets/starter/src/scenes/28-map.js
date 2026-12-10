/* s28 폴더 한눈에 — 오른쪽에 폴더 일곱 장이 서류철로 쌓여 있고, 박자마다 한 장이 밝아져요.
   가운데 큰 코드 카드가 그 폴더의 대표 코드로 바뀌고(앞 코드는 밑으로 접히고 새 코드가 타자로 찍혀요),
   카드 아래에 그 폴더의 어노테이션 알약이 하나씩 켜져요. 요청 알약은 서류철 옆에서 지금 층 옆에 서 있어요. */

const ROWS28 = [
  { key: "config", name: "config/", c: C_.config, file: "config/SecurityConfig.java", code: ["@Configuration", "public class SecurityConfig {", "  @Bean", "  SecurityFilterChain filterChain(HttpSecurity http) {", "    return http.build();", "  }", "}"], annos: ["@Configuration", "@Bean"] },
  { key: "controller", name: "controller/", c: C_.ctrl, file: "controller/OrderController.java", code: ["@RestController", "@RequestMapping(\"/orders\")", "public class OrderController {", "  @PostMapping", "  public ResponseEntity<OrderResponse> create(", "      @Valid @RequestBody OrderCreateRequest req) {", "  }", "}"], annos: ["@RestController", "@PostMapping", "@RequestBody", "@Valid"] },
  { key: "dto", name: "dto/", c: C_.dto, file: "dto/OrderCreateRequest.java", code: ["public record OrderCreateRequest(", "    @NotBlank String menu,", "    @Min(1) int qty", ") {}", "", "public record OrderResponse(Long id, String status, int won) {}"], annos: ["record", "@NotBlank", "@Min(1)"] },
  { key: "service", name: "service/", c: C_.svc, file: "service/OrderService.java", code: ["@Service", "public class OrderService {", "  @Transactional", "  public OrderResponse create(OrderCreateRequest req) {", "    Order order = orders.save(Order.of(menu, req.qty()));", "    return OrderResponse.from(order);", "  }", "}"], annos: ["@Service", "@Transactional"] },
  { key: "domain", name: "domain/", c: C_.domain, file: "domain/Order.java", code: ["@Entity", "@Table(name = \"orders\")", "public class Order {", "  @Id", "  @GeneratedValue(strategy = GenerationType.IDENTITY)", "  private Long id;", "  private String menu;", "}"], annos: ["@Entity", "@Table", "@Id", "@GeneratedValue"] },
  { key: "repository", name: "repository/", c: C_.repo, file: "repository/OrderRepository.java", code: ["public interface OrderRepository", "    extends JpaRepository<Order, Long> {", "  List<Order> findByStatus(OrderStatus status);", "}"], annos: ["JpaRepository", "findByStatus"] },
  { key: "event", name: "event/", c: C_.kafka, file: "event/OrderCreatedListener.java", code: ["@Component", "public class OrderCreatedListener {", "  @KafkaListener(topics = \"order.created\", groupId = \"notify\")", "  public void on(OrderCreatedEvent event) {", "    notifier.send(event.orderId());", "  }", "}"], annos: ["@KafkaListener", "@Scheduled"] },
];
/* 모바일은 한 줄 32자 안쪽으로 줄인 코드 */
const CODE28_M = {
  config: ["@Configuration", "public class SecurityConfig {", "  @Bean", "  SecurityFilterChain filterChain(", "      HttpSecurity http) { … }", "}"],
  controller: ["@RestController", "@RequestMapping(\"/orders\")", "public class OrderController {", "  @PostMapping", "  public ResponseEntity<OrderResponse>", "  create(@Valid @RequestBody", "         OrderCreateRequest req)", "}"],
  dto: ["public record OrderCreateRequest(", "    @NotBlank String menu,", "    @Min(1) int qty", ") {}"],
  service: ["@Service", "public class OrderService {", "  @Transactional", "  public OrderResponse create(", "      OrderCreateRequest req) {", "    orders.save(Order.of(…));", "  }", "}"],
  domain: ["@Entity", "@Table(name = \"orders\")", "public class Order {", "  @Id", "  @GeneratedValue", "  private Long id;", "}"],
  repository: ["public interface OrderRepository", "    extends JpaRepository<Order, Long> {", "  List<Order> findByStatus(", "      OrderStatus status);", "}"],
  event: ["@Component", "public class OrderCreatedListener {", "  @KafkaListener(", "      topics = \"order.created\")", "  public void on(OrderCreatedEvent e)", "}"],
};
const ATS28 = [0, 0.145, 0.29, 0.435, 0.58, 0.725, 0.87];

function lay28(g) {
  const { G, m } = g;
  if (m) {
    return {
      m,
      card: { x: G.x, y: G.y + 240, w: G.w, px: 12 },
      annoY: G.y + 460,
      stack: { x: G.x, y: G.y + 560, w: 40, h: 34, gap: 1 },
      req: { x: G.x + G.w / 2, y: G.y + 650 },
    };
  }
  return {
    m,
    card: { x: G.x + 20, y: G.y + 230, w: 590, px: 14.5 },
    annoY: G.y + 495,
    stack: { x: G.x + G.w - 190, y: G.y + 100, w: 182, h: 44, gap: 10 },
    req: { x: G.x + G.w - 190 - 90, y: G.y + 100 },
  };
}

scene({
  id: "s28",
  len: 760,
  ...T("s28", ATS28, ATS28.map(() => 0.34)),
  draw(g, p, bi) {
    const { G, m } = g;
    const L = lay28(g);
    const i = Math.max(0, bi);
    const row = ROWS28[i];
    const at = ATS28[i];
    const next = ATS28[i + 1] ?? 1;
    const k = seg(p, at + 0.02, next - 0.03); // 박자 안 진행
    const typeK = E.out(seg(k, 0, 0.55)); // 새 코드 타자
    const annoK = seg(k, 0.4, 1); // 알약 켜짐

    D.grid(g, 0.4);
    W.title(g, "폴더 한눈에");

    // ── 서류철 일곱 장(세로 또는 가로) ──
    const stackBoxes = ROWS28.map((r, j) => {
      const on = j === i;
      const past = j < i;
      let x = L.stack.x;
      let y = L.stack.y + j * (L.stack.h + L.stack.gap);
      let w = L.stack.w;
      let h = L.stack.h;
      if (m) {
        x = L.stack.x + j * (L.stack.w + L.stack.gap);
        y = L.stack.y;
      }
      const a = on ? 1 : past ? 0.55 : 0.28;
      W.folder(g, x, y, w, h, m ? "" : r.name, r.c, { alpha: a, glow: on ? 18 : 0, fill: tint(r.c, on ? 0.22 : 0.05), px: 14 });
      if (m) D.text(g, r.name.slice(0, 3), x + w / 2, y + h / 2 + 8, { px: 11, w: 800, fam: "mono", color: r.c, align: "center", alpha: a });
      if (on && !m) D.text(g, "지금", x + w + 10, y + h / 2 + 10, { px: 13, w: 800, color: r.c });
      return { x, y, w, h };
    });
    // 요청 알약은 지금 층 옆에 선다
    const sb = stackBoxes[i];
    const prev = stackBoxes[Math.max(0, i - 1)];
    const mv = E.inOut(seg(k, 0, 0.3));
    if (m) W.req(g, lerp(prev.x, sb.x, mv) + sb.w / 2, L.req.y, { text: REQ.menu, s: 0.78, glow: 12 });
    else W.req(g, L.req.x, lerp(prev.y, sb.y, mv) + sb.h / 2 + 7, { text: REQ.menu, s: 0.86, glow: 12 });

    // ── 코드 카드: 앞 코드가 접히며 새 코드가 타자로 ──
    const code = m ? CODE28_M[row.key] : row.code;
    const card = W.code(g, L.card.x, L.card.y, code, { title: row.file, color: row.c, px: L.card.px, w: L.card.w, k: Engine.reduce ? 1 : typeK, hi: null });
    // 어노테이션 줄 표시: 코드 안 @ 줄마다 왼쪽에 점
    code.forEach((l, j) => {
      if (/^\s*@/.test(l) && j < card.lines.length) D.dot(g, card.x + 9, card.lines[j].cy, 2.5, { color: row.c, alpha: 0.9 * typeK });
    });

    // ── 어노테이션 알약 ──
    let ax = L.card.x + (m ? 4 : 10);
    row.annos.forEach((an, j) => {
      const aj = clamp(annoK * row.annos.length - j * 0.7);
      const px = m ? 12.5 : 14;
      const c = g.ctx;
      c.save();
      D.font(g, px, 800, MONO);
      const w = c.measureText(an).width + 22;
      c.restore();
      if (ax + w > G.x + G.w) return;
      if (aj > 0) W.anno(g, an, ax + w / 2, L.annoY + (1 - E.out(aj)) * 14, row.c, { px, padX: 11, glow: 8, alpha: aj });
      ax += w + 10;
    });
    D.text(g, "이 폴더의 표시", L.card.x + (m ? 4 : 10), L.annoY - (m ? 22 : 26), { px: m ? 12 : 13, w: 700, color: C_.ink3, alpha: 0.4 + 0.6 * annoK });

    /* 시선 자리: 카드 위 가운데(글은 그 위 빈자리에 앉는다) */
    const pin = [L.card.x + L.card.w / 2, L.card.y - 6];
    for (const r of ROWS28) g.mark(r.key, pin[0], pin[1]);
  },
});
