/* 자동 생성(node text.mjs) — 고치지 말고 notes/source.md를 고친다. */
const TXT = {
 "s01": {
  "name": "요청 한 통을 따라가요",
  "ch": 1,
  "beats": [
   {
    "pin": "req",
    "plain": "프론트에서 보낸 주문 요청 한 통을 서버 안까지 따라가 볼게요."
   },
   {
    "pin": "tree",
    "plain": "스프링 서버는 폴더마다 맡은 일이 정해져 있어요."
   },
   {
    "pin": "down",
    "plain": "요청은 위에서 아래로 폴더를 한 층씩 내려가요."
   }
  ]
 },
 "s02": {
  "name": "build.gradle",
  "ch": 1,
  "beats": [
   {
    "pin": "file",
    "plain": "build.gradle에 쓰는 재료를 적어요. web, jpa, kafka 같은 스타터예요."
   },
   {
    "pin": "bundle",
    "plain": "스타터 하나를 적으면 그 기능에 필요한 묶음이 통째로 따라와요."
   },
   {
    "pin": "tomcat",
    "plain": "web 스타터 안에는 톰캣이라는 웹 서버까지 들어 있어요."
   }
  ]
 },
 "s03": {
  "name": "application.yml",
  "ch": 1,
  "beats": [
   {
    "pin": "yml",
    "plain": "application.yml에는 코드 밖에 두는 값을 적어요. DB 주소, 카프카 주소, 포트 번호예요."
   },
   {
    "pin": "split",
    "plain": "코드는 같아도 이 파일만 바꾸면 개발용 DB와 운영용 DB로 갈라져요."
   },
   {
    "pin": "env",
    "plain": "비밀번호 같은 값은 ${DB_PASSWORD}처럼 환경 변수에서 받아요."
   }
  ]
 },
 "s04": {
  "name": "CafeApplication",
  "ch": 1,
  "beats": [
   {
    "pin": "main",
    "plain": "서버는 CafeApplication.java의 main에서 켜져요."
   },
   {
    "pin": "anno",
    "plain": "@SpringBootApplication 하나가 설정 읽기, 부품 찾기, 서버 켜기를 다 시작해요."
   },
   {
    "pin": "scan",
    "plain": "이 클래스가 있는 패키지 아래를 전부 훑어서 @가 붙은 클래스를 찾아요."
   }
  ]
 },
 "s04b": {
  "name": "어노테이션",
  "ch": 1,
  "beats": [
   {
    "pin": "at",
    "plain": "@로 시작하는 말이 어노테이션이에요. 클래스나 메서드 위에 붙이는 표시예요."
   },
   {
    "pin": "mean",
    "plain": "표시마다 뜻이 정해져 있어요. @Service는 이 클래스를 서비스 빈으로 만들라는 표시예요."
   },
   {
    "pin": "read",
    "plain": "서버가 켜질 때 스프링이 이 표시를 읽고 그에 맞게 연결해요. 표시 자체가 일을 하지는 않아요."
   },
   {
    "pin": "map",
    "plain": "폴더마다 쓰는 어노테이션이 달라요. 지금부터 폴더를 내려가며 하나씩 봐요."
   }
  ]
 },
 "s05": {
  "name": "빈과 주입",
  "ch": 1,
  "beats": [
   {
    "pin": "bean",
    "plain": "찾은 클래스는 스프링이 하나씩 만들어 보관해요. 이걸 빈이라고 해요."
   },
   {
    "pin": "inject",
    "plain": "필요한 빈은 생성자에 적어 두면 스프링이 넣어 줘요. 이게 의존성 주입이에요."
   },
   {
    "pin": "nonew",
    "plain": "그래서 new OrderService() 같은 코드를 쓸 일이 없어요."
   }
  ]
 },
 "s06": {
  "name": "켜질 때 로그",
  "ch": 1,
  "beats": [
   {
    "pin": "log",
    "plain": "켜지면 터미널에 로그가 쭉 올라와요. 맨 끝 줄만 보면 돼요."
   },
   {
    "pin": "port",
    "plain": "Tomcat started on port 8080, 이 줄이 뜨면 요청을 받을 준비가 된 거예요."
   },
   {
    "pin": "fail",
    "plain": "DB나 카프카에 못 붙으면 이 줄 전에 멈춰요. 그때는 application.yml부터 봐요."
   }
  ]
 },
 "s07": {
  "name": "필터",
  "ch": 2,
  "beats": [
   {
    "pin": "filter",
    "plain": "요청은 컨트롤러에 닿기 전에 필터 줄을 먼저 지나요."
   },
   {
    "pin": "security",
    "plain": "config 폴더의 SecurityConfig에서 어느 주소는 누구나, 어느 주소는 로그인해야 하는지 정해요."
   },
   {
    "pin": "cors",
    "plain": "CORS 허용 목록도 여기에 있어요. 프론트 주소가 빠지면 브라우저가 요청을 막아요."
   }
  ]
 },
 "s08": {
  "name": "컨트롤러",
  "ch": 2,
  "beats": [
   {
    "pin": "ctrl",
    "plain": "controller 폴더가 입구예요. 주소 하나에 메서드 하나가 짝이에요."
   },
   {
    "pin": "rest",
    "plain": "@RestController를 붙이면 메서드가 돌려주는 값이 그대로 JSON 응답이 돼요."
   },
   {
    "pin": "post",
    "plain": "POST /orders가 오면 @PostMapping이 붙은 메서드가 받아요. 앞의 /orders는 클래스 위 @RequestMapping에 있어요."
   }
  ]
 },
 "s09": {
  "name": "값 받기와 돌려주기",
  "ch": 2,
  "beats": [
   {
    "pin": "path",
    "plain": "주소 속 값은 @PathVariable로, 뒤에 붙는 ?page=2는 @RequestParam으로 받아요."
   },
   {
    "pin": "body",
    "plain": "본문 JSON은 @RequestBody가 자바 객체로 바꿔서 넘겨줘요."
   },
   {
    "pin": "status",
    "plain": "응답은 ResponseEntity로 상태 번호까지 정해요. 새로 만들었으면 201이에요."
   }
  ]
 },
 "s10": {
  "name": "DTO",
  "ch": 2,
  "beats": [
   {
    "pin": "dto",
    "plain": "dto 폴더에는 주고받는 JSON의 모양만 적어요."
   },
   {
    "pin": "two",
    "plain": "받는 모양 OrderCreateRequest와 주는 모양 OrderResponse를 따로 둬요."
   },
   {
    "pin": "record",
    "plain": "요즘은 record로 써요. 필드만 적으면 생성자와 getter가 저절로 생겨요."
   }
  ]
 },
 "s11": {
  "name": "검증",
  "ch": 2,
  "beats": [
   {
    "pin": "rule",
    "plain": "@NotBlank, @Min(1) 같은 검증 규칙을 DTO 필드에 붙여요."
   },
   {
    "pin": "valid",
    "plain": "컨트롤러에서 @Valid를 붙이면 규칙에 어긋난 요청은 서비스까지 가지 않아요."
   },
   {
    "pin": "four",
    "plain": "어긋나면 400과 함께 어느 필드가 왜 틀렸는지 돌아가요."
   }
  ]
 },
 "s12": {
  "name": "에러 응답",
  "ch": 2,
  "beats": [
   {
    "pin": "advice",
    "plain": "에러 응답은 한 곳에서 만들어요. @RestControllerAdvice가 붙은 클래스예요."
   },
   {
    "pin": "handler",
    "plain": "@ExceptionHandler가 예외 종류마다 어떤 상태 번호와 메시지로 답할지 정해요."
   },
   {
    "pin": "notry",
    "plain": "그래서 컨트롤러마다 try-catch를 쓰지 않아요."
   }
  ]
 },
 "s13": {
  "name": "서비스",
  "ch": 3,
  "beats": [
   {
    "pin": "svc",
    "plain": "service 폴더에 진짜 규칙이 있어요. 재고 확인, 값 계산, 저장 순서 같은 거예요."
   },
   {
    "pin": "pass",
    "plain": "컨트롤러는 받아서 넘기기만 하고, 일은 서비스가 해요."
   },
   {
    "pin": "anno",
    "plain": "@Service를 붙이면 스프링이 빈으로 만들어 컨트롤러에 넣어 줘요."
   }
  ]
 },
 "s14": {
  "name": "트랜잭션",
  "ch": 3,
  "beats": [
   {
    "pin": "tx",
    "plain": "@Transactional을 붙이면 메서드 안의 DB 작업이 한 묶음이 돼요."
   },
   {
    "pin": "rollback",
    "plain": "주문 저장과 재고 차감 중 하나라도 실패하면 둘 다 없던 일이 돼요. 이게 롤백이에요."
   },
   {
    "pin": "commit",
    "plain": "메서드가 끝나야 DB에 확정돼요. 이게 커밋이에요."
   }
  ]
 },
 "s15": {
  "name": "엔티티",
  "ch": 3,
  "beats": [
   {
    "pin": "entity",
    "plain": "domain 폴더의 Order 클래스는 DB 테이블 한 줄의 모양이에요."
   },
   {
    "pin": "table",
    "plain": "@Entity와 @Table(name = \"orders\")로 어느 테이블인지, @Id로 어느 칸이 번호인지 적어요."
   },
   {
    "pin": "gen",
    "plain": "@GeneratedValue를 붙이면 번호는 DB가 매겨요. 코드에서 정하지 않아요."
   }
  ]
 },
 "s16": {
  "name": "관계",
  "ch": 3,
  "beats": [
   {
    "pin": "many",
    "plain": "주문 한 줄은 손님 한 명에 붙어요. @ManyToOne으로 적어요."
   },
   {
    "pin": "lazy",
    "plain": "fetch = LAZY면 손님 정보는 실제로 꺼내 쓸 때까지 DB에서 읽지 않아요."
   },
   {
    "pin": "nplus",
    "plain": "목록 100줄을 돌며 손님을 하나씩 꺼내면 쿼리가 101번 나가요. 이걸 N+1이라고 해요."
   },
   {
    "pin": "fetch",
    "plain": "join fetch로 손님까지 한 번에 읽으면 쿼리는 1번이에요."
   }
  ]
 },
 "s17": {
  "name": "리포지토리",
  "ch": 4,
  "beats": [
   {
    "pin": "repo",
    "plain": "repository 폴더에는 인터페이스만 있어요. 구현 코드가 없어요."
   },
   {
    "pin": "jpa",
    "plain": "JpaRepository를 상속하면 save, findById, delete가 이미 들어 있어요."
   },
   {
    "pin": "name",
    "plain": "findByStatus처럼 메서드 이름만 적으면 스프링이 이름을 읽어서 SQL을 만들어요."
   }
  ]
 },
 "s18": {
  "name": "SQL이 나가요",
  "ch": 4,
  "beats": [
   {
    "pin": "save",
    "plain": "save(order)를 부르면 Hibernate가 insert into orders 문장을 만들어 DB에 보내요."
   },
   {
    "pin": "query",
    "plain": "복잡한 조회는 @Query에 SQL을 직접 써요."
   },
   {
    "pin": "showsql",
    "plain": "show-sql을 켜면 나간 SQL이 로그에 그대로 찍혀요. 느린 화면은 여기부터 봐요."
   }
  ]
 },
 "s19": {
  "name": "커넥션 풀",
  "ch": 4,
  "beats": [
   {
    "pin": "pool",
    "plain": "DB 연결은 요청마다 새로 맺지 않아요. 미리 열어 둔 연결 10개를 돌려 써요."
   },
   {
    "pin": "hikari",
    "plain": "이 묶음이 HikariCP 커넥션 풀이에요. application.yml의 maximum-pool-size가 그 개수예요."
   },
   {
    "pin": "wait",
    "plain": "요청이 10개보다 많이 몰리면 빈 연결이 날 때까지 줄을 서요."
   }
  ]
 },
 "s20": {
  "name": "마이그레이션",
  "ch": 4,
  "beats": [
   {
    "pin": "migrate",
    "plain": "테이블 모양은 db/migration 폴더의 SQL 파일이 정해요. V1__orders.sql처럼 번호를 붙여요."
   },
   {
    "pin": "flyway",
    "plain": "서버가 켜질 때 Flyway가 아직 안 돌린 파일만 순서대로 실행해요."
   },
   {
    "pin": "v2",
    "plain": "칸을 하나 더 붙이려면 V2 파일을 새로 만들어요. V1은 고치지 않아요."
   }
  ]
 },
 "s21": {
  "name": "캐시",
  "ch": 4,
  "beats": [
   {
    "pin": "menu",
    "plain": "자주 읽는 메뉴판은 매번 DB에 묻지 않고 Redis에 둬요."
   },
   {
    "pin": "cacheable",
    "plain": "@Cacheable을 붙이면 첫 호출만 DB에 가고, 다음부터는 캐시에서 바로 줘요."
   },
   {
    "pin": "evict",
    "plain": "메뉴가 바뀌면 @CacheEvict로 지워요. 안 지우면 옛날 값이 계속 나가요."
   }
  ]
 },
 "s22": {
  "name": "이벤트",
  "ch": 5,
  "beats": [
   {
    "pin": "slow",
    "plain": "주문을 저장한 뒤 알림까지 다 보내고 답하면 응답이 느려져요."
   },
   {
    "pin": "send",
    "plain": "그래서 저장만 하고, 주문 생겼다는 이벤트 한 통을 카프카에 넣은 뒤 바로 201을 돌려줘요."
   },
   {
    "pin": "line",
    "plain": "코드로는 kafka.send(\"order.created\", …) 한 줄이에요."
   }
  ]
 },
 "s23": {
  "name": "리스너",
  "ch": 5,
  "beats": [
   {
    "pin": "listen",
    "plain": "event 폴더의 @KafkaListener가 그 토픽을 지켜보다가 이벤트를 꺼내 가요."
   },
   {
    "pin": "work",
    "plain": "알림 보내기, 포인트 적립 같은 일은 이 리스너가 응답과 상관없이 따로 해요."
   },
   {
    "pin": "dlt",
    "plain": "실패하면 몇 번 다시 하고, 그래도 안 되면 DLT라는 별도 토픽에 넣어 두고 나중에 봐요."
   }
  ]
 },
 "s24": {
  "name": "정해진 때",
  "ch": 5,
  "beats": [
   {
    "pin": "cron",
    "plain": "매일 새벽 3시 정산처럼 정해진 때에 도는 일은 @Scheduled(cron = \"0 0 3 * * *\")로 걸어요."
   },
   {
    "pin": "clock",
    "plain": "요청이 없어도 서버 안의 시계가 이 메서드를 깨워요."
   },
   {
    "pin": "lock",
    "plain": "서버를 여러 대 띄우면 같은 일이 여러 번 돌 수 있어서 락을 걸어요."
   }
  ]
 },
 "s25": {
  "name": "테스트와 실행",
  "ch": 5,
  "beats": [
   {
    "pin": "test",
    "plain": "src/test 폴더에서 @SpringBootTest로 서버를 통째로 띄워 요청을 보내 봐요."
   },
   {
    "pin": "container",
    "plain": "DB는 Testcontainers가 도커로 진짜 PostgreSQL을 띄워 줘요."
   },
   {
    "pin": "compose",
    "plain": "로컬에서는 compose.yaml 한 파일로 DB, 카프카, Redis를 같이 켜요."
   }
  ]
 },
 "s26": {
  "name": "읽는 순서",
  "ch": 6,
  "beats": [
   {
    "pin": "first",
    "plain": "백엔드 레포를 처음 열면 build.gradle, application.yml, CafeApplication.java 순서로 읽어요."
   },
   {
    "pin": "then",
    "plain": "그다음 controller에서 주소를 찾고, service, repository, domain 순서로 내려가요."
   },
   {
    "pin": "trail",
    "plain": "4번부터는 요청 한 통이 지나간 길 그대로예요. 컨트롤러에서 받아 서비스, 리포지토리, 테이블로 내려가요."
   }
  ]
 },
 "s27": {
  "name": "줄임말",
  "ch": 6,
  "beats": [
   {
    "pin": "dto",
    "plain": "DTO는 주고받는 JSON의 모양이에요."
   },
   {
    "pin": "jpa",
    "plain": "JPA는 자바 클래스로 DB 테이블을 다루는 약속이에요. 그 약속을 실제로 해 주는 게 Hibernate예요."
   },
   {
    "pin": "di",
    "plain": "DI는 필요한 빈을 스프링이 대신 넣어 주는 거예요."
   },
   {
    "pin": "crud",
    "plain": "CRUD는 만들기, 읽기, 고치기, 지우기예요. 리포지토리 메서드가 이 넷이에요."
   },
   {
    "pin": "rest",
    "plain": "REST API는 주소와 메서드로 자원을 다루는 방식이에요. GET /orders/1처럼요."
   }
  ]
 },
 "s28": {
  "name": "폴더 한눈에",
  "ch": 6,
  "beats": [
   {
    "pin": "config",
    "plain": "config/ 에는 @Configuration 클래스가 있어요. 필터, CORS, 카프카 연결을 @Bean으로 만들어요."
   },
   {
    "pin": "controller",
    "plain": "controller/ 에는 @RestController가 있어요. 주소마다 메서드 하나씩 짝이에요."
   },
   {
    "pin": "dto",
    "plain": "dto/ 에는 record가 있어요. 받는 모양과 주는 모양, 검증 규칙이 여기 붙어요."
   },
   {
    "pin": "service",
    "plain": "service/ 에는 @Service가 있어요. 규칙과 순서, @Transactional 묶음이 여기예요."
   },
   {
    "pin": "domain",
    "plain": "domain/ 에는 @Entity가 있어요. 클래스 하나가 테이블 하나, 필드 하나가 칸 하나예요."
   },
   {
    "pin": "repository",
    "plain": "repository/ 에는 JpaRepository 인터페이스가 있어요. 메서드 이름이 SQL이 돼요."
   },
   {
    "pin": "event",
    "plain": "event/ 에는 @KafkaListener와 @Scheduled가 있어요. 응답과 상관없이 따로 도는 일이에요."
   }
  ]
 }
};
function T(id, ats, holds = []) {
  const t = TXT[id];
  if (!t) throw new Error("source.md에 없는 장면: " + id);
  if (ats.length !== t.beats.length) throw new Error(id + ": 박자 " + t.beats.length + "개인데 at " + ats.length + "개");
  return {
    name: t.name,
    ch: t.ch,
    beats: t.beats.map((b, i) => ({ at: ats[i], pin: b.pin, tag: CH_NAMES[t.ch - 1], plain: b.plain, ...(holds[i] != null ? { hold: holds[i] } : {}) })),
  };
}
