# 스프링 백엔드, 폴더 순서대로 — 본문 노트

장면 하나 = `## sNN · chN · 이름`. 박자 한 줄 = `- pin | 글`. 글은 이 노트 문장을 그대로 쓴다(장면 파일에서 고치지 않는다).
태그는 장 이름(HUD 칩과 같은 말). 캔버스에 찍는 코드 · 숫자 · 파일 이름은 맨 아래 「화면 코드 · 숫자」에 있는 것만 쓴다.

읽는 사람: 백엔드 코드를 처음 열어 보는 프론트엔드 개발자. 스프링 레포를 열었을 때 어느 폴더에 무엇이 있고, 어디부터 읽는지,
어노테이션(@ 붙은 말)과 줄임말이 무슨 뜻인지 그림으로 알게 한다.

주인공: 프론트가 보낸 주문 요청 한 통 `POST /orders  아메리카노 1잔` (주황 알약). 서버 폴더를 위에서 아래로 한 층씩 내려간다.
가상 레포 이름 `cafe-api`(스프링 부트 3 · 자바 21 · Gradle · PostgreSQL · Kafka · Redis). 회사 · 실제 서비스 이름은 쓰지 않는다.

---

## s01 · ch1 · 요청 한 통을 따라가요
- req | 프론트에서 보낸 주문 요청 한 통을 서버 안까지 따라가 볼게요.
- tree | 스프링 서버는 폴더마다 맡은 일이 정해져 있어요.
- down | 요청은 위에서 아래로 폴더를 한 층씩 내려가요.

## s02 · ch1 · build.gradle
- file | build.gradle에 쓰는 재료를 적어요. web, jpa, kafka 같은 스타터예요.
- bundle | 스타터 하나를 적으면 그 기능에 필요한 묶음이 통째로 따라와요.
- tomcat | web 스타터 안에는 톰캣이라는 웹 서버까지 들어 있어요.

## s03 · ch1 · application.yml
- yml | application.yml에는 코드 밖에 두는 값을 적어요. DB 주소, 카프카 주소, 포트 번호예요.
- split | 코드는 같아도 이 파일만 바꾸면 개발용 DB와 운영용 DB로 갈라져요.
- env | 비밀번호 같은 값은 ${DB_PASSWORD}처럼 환경 변수에서 받아요.

## s04 · ch1 · CafeApplication
- main | 서버는 CafeApplication.java의 main에서 켜져요.
- anno | @SpringBootApplication 하나가 설정 읽기, 부품 찾기, 서버 켜기를 다 시작해요.
- scan | 이 클래스가 있는 패키지 아래를 전부 훑어서 @가 붙은 클래스를 찾아요.

## s04b · ch1 · 어노테이션
- at | @로 시작하는 말이 어노테이션이에요. 클래스나 메서드 위에 붙이는 표시예요.
- mean | 표시마다 뜻이 정해져 있어요. @Service는 이 클래스를 서비스 빈으로 만들라는 표시예요.
- read | 서버가 켜질 때 스프링이 이 표시를 읽고 그에 맞게 연결해요. 표시 자체가 일을 하지는 않아요.
- map | 폴더마다 쓰는 어노테이션이 달라요. 지금부터 폴더를 내려가며 하나씩 봐요.

## s05 · ch1 · 빈과 주입
- bean | 찾은 클래스는 스프링이 하나씩 만들어 보관해요. 이걸 빈이라고 해요.
- inject | 필요한 빈은 생성자에 적어 두면 스프링이 넣어 줘요. 이게 의존성 주입이에요.
- nonew | 그래서 new OrderService() 같은 코드를 쓸 일이 없어요.

## s06 · ch1 · 켜질 때 로그
- log | 켜지면 터미널에 로그가 쭉 올라와요. 맨 끝 줄만 보면 돼요.
- port | Tomcat started on port 8080, 이 줄이 뜨면 요청을 받을 준비가 된 거예요.
- fail | DB나 카프카에 못 붙으면 이 줄 전에 멈춰요. 그때는 application.yml부터 봐요.

## s07 · ch2 · 필터
- filter | 요청은 컨트롤러에 닿기 전에 필터 줄을 먼저 지나요.
- security | config 폴더의 SecurityConfig에서 어느 주소는 누구나, 어느 주소는 로그인해야 하는지 정해요.
- cors | CORS 허용 목록도 여기에 있어요. 프론트 주소가 빠지면 브라우저가 요청을 막아요.

## s08 · ch2 · 컨트롤러
- ctrl | controller 폴더가 입구예요. 주소 하나에 메서드 하나가 짝이에요.
- rest | @RestController를 붙이면 메서드가 돌려주는 값이 그대로 JSON 응답이 돼요.
- post | POST /orders가 오면 @PostMapping이 붙은 메서드가 받아요. 앞의 /orders는 클래스 위 @RequestMapping에 있어요.

## s09 · ch2 · 값 받기와 돌려주기
- path | 주소 속 값은 @PathVariable로, 뒤에 붙는 ?page=2는 @RequestParam으로 받아요.
- body | 본문 JSON은 @RequestBody가 자바 객체로 바꿔서 넘겨줘요.
- status | 응답은 ResponseEntity로 상태 번호까지 정해요. 새로 만들었으면 201이에요.

## s10 · ch2 · DTO
- dto | dto 폴더에는 주고받는 JSON의 모양만 적어요.
- two | 받는 모양 OrderCreateRequest와 주는 모양 OrderResponse를 따로 둬요.
- record | 요즘은 record로 써요. 필드만 적으면 생성자와 getter가 저절로 생겨요.

## s11 · ch2 · 검증
- rule | @NotBlank, @Min(1) 같은 검증 규칙을 DTO 필드에 붙여요.
- valid | 컨트롤러에서 @Valid를 붙이면 규칙에 어긋난 요청은 서비스까지 가지 않아요.
- four | 어긋나면 400과 함께 어느 필드가 왜 틀렸는지 돌아가요.

## s12 · ch2 · 에러 응답
- advice | 에러 응답은 한 곳에서 만들어요. @RestControllerAdvice가 붙은 클래스예요.
- handler | @ExceptionHandler가 예외 종류마다 어떤 상태 번호와 메시지로 답할지 정해요.
- notry | 그래서 컨트롤러마다 try-catch를 쓰지 않아요.

## s13 · ch3 · 서비스
- svc | service 폴더에 진짜 규칙이 있어요. 재고 확인, 값 계산, 저장 순서 같은 거예요.
- pass | 컨트롤러는 받아서 넘기기만 하고, 일은 서비스가 해요.
- anno | @Service를 붙이면 스프링이 빈으로 만들어 컨트롤러에 넣어 줘요.

## s14 · ch3 · 트랜잭션
- tx | @Transactional을 붙이면 메서드 안의 DB 작업이 한 묶음이 돼요.
- rollback | 주문 저장과 재고 차감 중 하나라도 실패하면 둘 다 없던 일이 돼요. 이게 롤백이에요.
- commit | 메서드가 끝나야 DB에 확정돼요. 이게 커밋이에요.

## s15 · ch3 · 엔티티
- entity | domain 폴더의 Order 클래스는 DB 테이블 한 줄의 모양이에요.
- table | @Entity와 @Table(name = "orders")로 어느 테이블인지, @Id로 어느 칸이 번호인지 적어요.
- gen | @GeneratedValue를 붙이면 번호는 DB가 매겨요. 코드에서 정하지 않아요.

## s16 · ch3 · 관계
- many | 주문 한 줄은 손님 한 명에 붙어요. @ManyToOne으로 적어요.
- lazy | fetch = LAZY면 손님 정보는 실제로 꺼내 쓸 때까지 DB에서 읽지 않아요.
- nplus | 목록 100줄을 돌며 손님을 하나씩 꺼내면 쿼리가 101번 나가요. 이걸 N+1이라고 해요.
- fetch | join fetch로 손님까지 한 번에 읽으면 쿼리는 1번이에요.

## s17 · ch4 · 리포지토리
- repo | repository 폴더에는 인터페이스만 있어요. 구현 코드가 없어요.
- jpa | JpaRepository를 상속하면 save, findById, delete가 이미 들어 있어요.
- name | findByStatus처럼 메서드 이름만 적으면 스프링이 이름을 읽어서 SQL을 만들어요.

## s18 · ch4 · SQL이 나가요
- save | save(order)를 부르면 Hibernate가 insert into orders 문장을 만들어 DB에 보내요.
- query | 복잡한 조회는 @Query에 SQL을 직접 써요.
- showsql | show-sql을 켜면 나간 SQL이 로그에 그대로 찍혀요. 느린 화면은 여기부터 봐요.

## s19 · ch4 · 커넥션 풀
- pool | DB 연결은 요청마다 새로 맺지 않아요. 미리 열어 둔 연결 10개를 돌려 써요.
- hikari | 이 묶음이 HikariCP 커넥션 풀이에요. application.yml의 maximum-pool-size가 그 개수예요.
- wait | 요청이 10개보다 많이 몰리면 빈 연결이 날 때까지 줄을 서요.

## s20 · ch4 · 마이그레이션
- migrate | 테이블 모양은 db/migration 폴더의 SQL 파일이 정해요. V1__orders.sql처럼 번호를 붙여요.
- flyway | 서버가 켜질 때 Flyway가 아직 안 돌린 파일만 순서대로 실행해요.
- v2 | 칸을 하나 더 붙이려면 V2 파일을 새로 만들어요. V1은 고치지 않아요.

## s21 · ch4 · 캐시
- menu | 자주 읽는 메뉴판은 매번 DB에 묻지 않고 Redis에 둬요.
- cacheable | @Cacheable을 붙이면 첫 호출만 DB에 가고, 다음부터는 캐시에서 바로 줘요.
- evict | 메뉴가 바뀌면 @CacheEvict로 지워요. 안 지우면 옛날 값이 계속 나가요.

## s22 · ch5 · 이벤트
- slow | 주문을 저장한 뒤 알림까지 다 보내고 답하면 응답이 느려져요.
- send | 그래서 저장만 하고, 주문 생겼다는 이벤트 한 통을 카프카에 넣은 뒤 바로 201을 돌려줘요.
- line | 코드로는 kafka.send("order.created", …) 한 줄이에요.

## s23 · ch5 · 리스너
- listen | event 폴더의 @KafkaListener가 그 토픽을 지켜보다가 이벤트를 꺼내 가요.
- work | 알림 보내기, 포인트 적립 같은 일은 이 리스너가 응답과 상관없이 따로 해요.
- dlt | 실패하면 몇 번 다시 하고, 그래도 안 되면 DLT라는 별도 토픽에 넣어 두고 나중에 봐요.

## s24 · ch5 · 정해진 때
- cron | 매일 새벽 3시 정산처럼 정해진 때에 도는 일은 @Scheduled(cron = "0 0 3 * * *")로 걸어요.
- clock | 요청이 없어도 서버 안의 시계가 이 메서드를 깨워요.
- lock | 서버를 여러 대 띄우면 같은 일이 여러 번 돌 수 있어서 락을 걸어요.

## s25 · ch5 · 테스트와 실행
- test | src/test 폴더에서 @SpringBootTest로 서버를 통째로 띄워 요청을 보내 봐요.
- container | DB는 Testcontainers가 도커로 진짜 PostgreSQL을 띄워 줘요.
- compose | 로컬에서는 compose.yaml 한 파일로 DB, 카프카, Redis를 같이 켜요.

## s26 · ch6 · 읽는 순서
- first | 백엔드 레포를 처음 열면 build.gradle, application.yml, CafeApplication.java 순서로 읽어요.
- then | 그다음 controller에서 주소를 찾고, service, repository, domain 순서로 내려가요.
- trail | 4번부터는 요청 한 통이 지나간 길 그대로예요. 컨트롤러에서 받아 서비스, 리포지토리, 테이블로 내려가요.

## s27 · ch6 · 줄임말
- dto | DTO는 주고받는 JSON의 모양이에요.
- jpa | JPA는 자바 클래스로 DB 테이블을 다루는 약속이에요. 그 약속을 실제로 해 주는 게 Hibernate예요.
- di | DI는 필요한 빈을 스프링이 대신 넣어 주는 거예요.
- crud | CRUD는 만들기, 읽기, 고치기, 지우기예요. 리포지토리 메서드가 이 넷이에요.
- rest | REST API는 주소와 메서드로 자원을 다루는 방식이에요. GET /orders/1처럼요.

## s28 · ch6 · 폴더 한눈에
- config | config/ 에는 @Configuration 클래스가 있어요. 필터, CORS, 카프카 연결을 @Bean으로 만들어요.
- controller | controller/ 에는 @RestController가 있어요. 주소마다 메서드 하나씩 짝이에요.
- dto | dto/ 에는 record가 있어요. 받는 모양과 주는 모양, 검증 규칙이 여기 붙어요.
- service | service/ 에는 @Service가 있어요. 규칙과 순서, @Transactional 묶음이 여기예요.
- domain | domain/ 에는 @Entity가 있어요. 클래스 하나가 테이블 하나, 필드 하나가 칸 하나예요.
- repository | repository/ 에는 JpaRepository 인터페이스가 있어요. 메서드 이름이 SQL이 돼요.
- event | event/ 에는 @KafkaListener와 @Scheduled가 있어요. 응답과 상관없이 따로 도는 일이에요.

---

## 화면 코드 · 숫자 (캔버스 라벨은 이 값만, 글과 같은 표기로)

### 폴더 트리 (app.js `TREE`와 같음)

```
cafe-api/
  build.gradle
  compose.yaml
  src/main/resources/
    application.yml
    db/migration/V1__orders.sql
  src/main/java/com/example/cafe/
    CafeApplication.java
    config/      SecurityConfig.java · KafkaConfig.java
    controller/  OrderController.java
    dto/         OrderCreateRequest.java · OrderResponse.java
    service/     OrderService.java
    domain/      Order.java · OrderStatus.java
    repository/  OrderRepository.java
    event/       OrderCreatedEvent.java · OrderCreatedListener.java
    global/      GlobalExceptionHandler.java
  src/test/java/com/example/cafe/
    OrderControllerTest.java
```

### 주인공
- 요청 알약: `POST /orders  아메리카노 1잔` (짧게는 `아메리카노 1잔`).
- 본문 JSON: `{ "menu": "아메리카노", "qty": 1 }`. 응답 JSON: `{ "id": 1031, "status": "PAID", "won": 4500 }`. 상태 번호 `201` · `400` · `404` · `500`.

### 코드 (한 줄 40자 안쪽, 그대로 쓴다)

build.gradle
```
dependencies {
  implementation 'org.springframework.boot:spring-boot-starter-web'
  implementation 'org.springframework.boot:spring-boot-starter-data-jpa'
  implementation 'org.springframework.boot:spring-boot-starter-validation'
  implementation 'org.springframework.kafka:spring-kafka'
  runtimeOnly 'org.postgresql:postgresql'
}
```
(캔버스에는 `spring-boot-starter-web` · `spring-boot-starter-data-jpa` · `spring-boot-starter-validation` · `spring-kafka` · `postgresql`처럼 뒷부분만 써도 된다.)
web 스타터 묶음: `spring-webmvc` · `tomcat` · `jackson`.

application.yml
```
server:
  port: 8080
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/cafe
    username: cafe
    password: ${DB_PASSWORD}
    hikari:
      maximum-pool-size: 10
  jpa:
    show-sql: true
  kafka:
    bootstrap-servers: localhost:9092
  threads:
    virtual:
      enabled: true
```
개발용 · 운영용: `application-dev.yml` · `application-prod.yml`, 운영 DB 주소 `jdbc:postgresql://db.internal:5432/cafe`.

CafeApplication.java
```
@SpringBootApplication
public class CafeApplication {
  public static void main(String[] args) {
    SpringApplication.run(CafeApplication.class, args);
  }
}
```
@SpringBootApplication = `@Configuration` + `@EnableAutoConfiguration` + `@ComponentScan`. 패키지 `com.example.cafe`.

OrderService(주입)
```
@Service
public class OrderService {
  private final OrderRepository orders;
  private final KafkaTemplate<String, OrderCreatedEvent> kafka;

  public OrderService(OrderRepository orders, KafkaTemplate<String, OrderCreatedEvent> kafka) {
    this.orders = orders;
    this.kafka = kafka;
  }
}
```

켜질 때 로그
```
Starting CafeApplication using Java 21
HikariPool-1 - Start completed.
Flyway: Successfully applied 1 migration
Tomcat started on port 8080 (http)
Started CafeApplication in 2.4 seconds
```
실패 예: `Connection to localhost:5432 refused` · `Kafka: Connection to node -1 could not be established`.

SecurityConfig.java
```
@Configuration
public class SecurityConfig {
  @Bean
  SecurityFilterChain filterChain(HttpSecurity http) {
    http.authorizeHttpRequests(auth -> auth
        .requestMatchers("/menus/**").permitAll()
        .anyRequest().authenticated());
    return http.build();
  }
  @Bean
  CorsConfigurationSource cors() {
    config.setAllowedOrigins(List.of("https://cafe.example"));
  }
}
```
필터 줄 이름: `CORS` · `인증` · `인가`. 프론트 주소 `https://cafe.example`.

OrderController.java
```
@RestController
@RequestMapping("/orders")
public class OrderController {
  private final OrderService service;

  @PostMapping
  public ResponseEntity<OrderResponse> create(@Valid @RequestBody OrderCreateRequest req) {
    OrderResponse res = service.create(req);
    return ResponseEntity.status(201).body(res);
  }

  @GetMapping("/{id}")
  public OrderResponse get(@PathVariable Long id) {
    return service.get(id);
  }

  @GetMapping
  public List<OrderResponse> list(@RequestParam int page) {
    return service.list(page);
  }
}
```
주소 짝: `POST /orders → create` · `GET /orders/{id} → get` · `GET /orders?page=2 → list`.

OrderCreateRequest.java · OrderResponse.java
```
public record OrderCreateRequest(
    @NotBlank String menu,
    @Min(1) int qty
) {}

public record OrderResponse(Long id, String status, int won) {}
```
400 응답 예: `{ "field": "qty", "message": "1 이상이어야 해요" }`. 어긋난 요청 예: `"qty": 0`.

GlobalExceptionHandler.java
```
@RestControllerAdvice
public class GlobalExceptionHandler {
  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ErrorResponse> invalid(...) {
    return ResponseEntity.status(400).body(...);
  }
  @ExceptionHandler(OrderNotFoundException.class)
  public ResponseEntity<ErrorResponse> notFound(...) {
    return ResponseEntity.status(404).body(...);
  }
}
```

OrderService.create
```
@Transactional
public OrderResponse create(OrderCreateRequest req) {
  Menu menu = menus.findByName(req.menu());
  stock.decrease(menu, req.qty());
  Order order = orders.save(Order.of(menu, req.qty()));
  kafka.send("order.created", new OrderCreatedEvent(order.getId()));
  return OrderResponse.from(order);
}
```
서비스 안 순서: `재고 확인` → `값 계산` → `저장`. 트랜잭션 묶음: `주문 저장` · `재고 차감`. 롤백 · 커밋.

Order.java
```
@Entity
@Table(name = "orders")
public class Order {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String menu;
  private int qty;
  private int won;

  @Enumerated(EnumType.STRING)
  private OrderStatus status;

  @ManyToOne(fetch = FetchType.LAZY)
  private Customer customer;
}
```
테이블 `orders` 칸: `id` · `menu` · `qty` · `won` · `status` · `customer_id`. 상태 값 `PAID` · `READY` · `DONE`.

N+1 · join fetch
```
@Query("select o from Order o join fetch o.customer")
List<Order> findAllWithCustomer();
```
쿼리 수: 목록 1번 + 손님 100번 = 101번 → join fetch 1번.

OrderRepository.java
```
public interface OrderRepository extends JpaRepository<Order, Long> {
  List<Order> findByStatus(OrderStatus status);

  @Query("select o from Order o where o.won >= :won")
  List<Order> findExpensive(@Param("won") int won);
}
```
이미 들어 있는 메서드: `save` · `findById` · `findAll` · `delete`.
이름 읽기: `findBy` + `Status` → `select * from orders where status = ?`.

SQL 로그
```
insert into orders (menu, qty, won, status, customer_id) values (?, ?, ?, ?, ?)
select * from orders where status = ?
```

커넥션 풀: 연결 10개(`maximum-pool-size: 10`), 11번째 요청은 줄 서기.

V1__orders.sql · V2
```
create table orders (
  id bigserial primary key,
  menu varchar(50) not null,
  qty int not null,
  won int not null,
  status varchar(20) not null
);
```
`V2__orders_memo.sql`: `alter table orders add column memo varchar(200);`

캐시
```
@Cacheable("menus")
public List<MenuResponse> menus() { ... }

@CacheEvict("menus")
public void updateMenu(...) { ... }
```

카프카
```
kafka.send("order.created", new OrderCreatedEvent(order.getId()));
```
토픽 이름 `order.created`.

OrderCreatedListener.java
```
@Component
public class OrderCreatedListener {
  @RetryableTopic(attempts = "3")
  @KafkaListener(topics = "order.created", groupId = "notify")
  public void on(OrderCreatedEvent event) {
    notifier.send(event.orderId());
    points.add(event.orderId());
  }
}
```
다시 하기 3번, DLT 토픽 `order.created-dlt`.

스케줄
```
@Scheduled(cron = "0 0 3 * * *")
@SchedulerLock(name = "settle")
public void settle() { ... }
```
시각 `03:00`.

OrderControllerTest.java
```
@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class OrderControllerTest {
  @Container
  static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:16");

  @Test
  void create() throws Exception {
    mvc.perform(post("/orders").content(json))
       .andExpect(status().isCreated());
  }
}
```

compose.yaml
```
services:
  db:
    image: postgres:16
    ports: ["5432:5432"]
  kafka:
    image: apache/kafka:3.9.0
    ports: ["9092:9092"]
  redis:
    image: redis:7
```

### 어노테이션 지도 (s04b · s28)
- config/: `@Configuration` · `@Bean`
- controller/: `@RestController` · `@RequestMapping` · `@PostMapping` · `@GetMapping` · `@PathVariable` · `@RequestParam` · `@RequestBody` · `@Valid`
- dto/: `record` · `@NotBlank` · `@Min(1)`
- service/: `@Service` · `@Transactional` · `@Cacheable`
- domain/: `@Entity` · `@Table` · `@Id` · `@GeneratedValue` · `@ManyToOne`
- repository/: `JpaRepository` · `@Query`
- event/: `@KafkaListener` · `@Scheduled`
- global/: `@RestControllerAdvice` · `@ExceptionHandler`
- test: `@SpringBootTest`
s28 폴더별 코드 한 줄: `@Bean SecurityFilterChain filterChain(...)` · `@PostMapping create(@Valid @RequestBody OrderCreateRequest req)` · `record OrderCreateRequest(@NotBlank String menu, @Min(1) int qty)` · `@Transactional public OrderResponse create(...)` · `@Entity @Table(name = "orders") class Order` · `interface OrderRepository extends JpaRepository<Order, Long>` · `@KafkaListener(topics = "order.created")`.

### 읽는 순서 (s26)
1 `build.gradle` → 2 `application.yml` → 3 `CafeApplication.java` → 4 `controller/` → 5 `service/` → 6 `repository/` → 7 `domain/`

### 줄임말 (s27)
`DTO` = Data Transfer Object · `JPA` = Java Persistence API · `DI` = Dependency Injection · `CRUD` = Create Read Update Delete · `REST` = Representational State Transfer (풀어 쓴 영어는 작은 라벨로만).
