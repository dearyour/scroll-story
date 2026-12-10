# 장면 계약 — 스프링 백엔드, 폴더 순서대로

폴더: `<작업 폴더>` (이하 `.`) — 이 파일은 spring-layers(스프링 백엔드) 예시의 계약서예요. 새 레포에 맞게 고쳐 써요(references/contract-template.md).
스킬: scroll-story:code (`<skill-dir>/SKILL.md`, 특히 `references/folder-story.md` · `references/gaze.md` · `references/writing.md`). **먼저 넷 다 읽어요.**
예시: `src/scenes/01-open.js`(리드가 만든 첫 장면, 검사 통과). 같은 엔진의 완성본: 이 스타터의 `src/scenes/`(29장면 전부 검사 통과. 문법 · 연출 수준 참고).

## 읽는 사람

백엔드 코드를 처음 열어 보는 프론트엔드 개발자. 스프링 레포를 열었을 때 어느 폴더에 무엇이 있고 어디부터 읽는지,
어노테이션(@ 붙은 말)과 줄임말이 무슨 뜻인지 **그림만 봐도** 알게 해요. 장면 하나가 문장 하나를 눈으로 증명해요.
**실제 코드문이 주인공 중 하나예요.** 글이 `@Transactional`을 말하면 그 박자에 코드 카드의 그 줄이 밝고, 그 줄에서 움직임이 시작돼요.

## 글

- 글(박자 문장)은 `notes/source.md`에만 있어요. 장면 파일에서 문장을 쓰거나 고치지 않아요. `...T("sNN", [at, at, …])`로 꺼내요(박자 수가 같아야 해요).
  문장이 그림과 안 맞으면 고치지 말고 보고에 적어요(리드가 고쳐요).
- 캔버스에 쓰는 글자는 코드 줄 · 파일 이름 · 짧은 라벨뿐이에요. 설명 문장을 캔버스에 쓰지 않아요.
- **코드는 `notes/source.md` 맨 아래 「화면 코드 · 숫자」의 것만** 써요. 줄을 줄여 써도 되지만 낱말 · 기호 · 따옴표는 그대로예요. 거기 없는 코드를 지어내지 않아요.
- 라벨은 글과 같은 낱말을 써요(글이 "커넥션 풀"이면 라벨도 "커넥션 풀"). 영어는 코드 · 파일 이름 · 글에 나온 줄임말만.
- 숫자(10개 · 101번 · 201 · 8080 · 03:00)는 노트에 있는 값만, 끝값만 찍어요. 자라는 카운터의 중간값을 찍지 않아요.
- 프론트엔드 비유(“~는 fetch 같은 것”)를 캔버스에 쓰지 않아요. 글에 이미 「프론트에서」가 나오는 박자만 그 접점을 그려요(s07 CORS · s09 201 · s11 400 응답 · s22 응답은 바로, 알림은 나중).

## 크기

- 장면은 **기준 무대**에 그려요: 데스크톱 1120×720, 모바일 350×760. 엔진이 화면에 맞춰 통째로 키워요(`g.k`). `g.W · g.H · g.G · g.mark` 좌표는 모두 기준 무대 좌표예요. `innerWidth`를 쓰지 않아요.
  1440×900에서 `G ≈ { x: 58, y: 74, w: 998, h: 611 }`, 390×844에서 `G ≈ { x: 14, y: 63, w: 287, h: 662 }`.
- 그림을 크게 그려요. 코드 카드 글씨 13px(모바일) · 15px(데스크톱) 이상, 라벨 13px 이상. 한쪽 구석에 작게 몰지 않아요.
- 글 상자가 커요(1440 화면에서 약 650×150 화면 px, 기준 무대로 약 520×120. 모바일은 화면 너비×약 110). **pin 옆에 이만한 빈자리를 남겨요.** 코드 카드가 화면 절반을 넘지 않게 하고, 카드 옆이나 위에 글이 앉을 자리를 비워요.
- 모바일에서는 pin 위나 아래에 빈 띠(110px)를 남겨요. 코드 카드는 한 줄 32자 안쪽으로 줄여 써요(긴 줄은 `…`로 끊지 말고 노트의 짧은 표기를 써요).

## 장면 파일

- 파일 하나 = 장면 하나: `src/scenes/NN-영어이름.js`(NN = 장면 번호 두 자리). 빌드가 파일마다 `{ }`로 감싸요(최상위 이름 충돌 없음). 그래도 도우미 이름에는 번호를 붙여요(`lay07`, `card07`).
- 모양:
  ```js
  scene({ id: "s07", len: 320, ...T("s07", [0, 0.33, 0.66]), draw(g, p, bi) { … } });
  ```
  `len`은 vh 단위(박자당 90–115). 박자 수는 source.md와 같아야 해요.
- **박자의 pin 이름마다 `g.mark("이름", x, y)`를 조건 없이 매번 불러요.** `if` 안에 두면 읽기 구간에서 빠져 경고가 나요.
- 움직임은 그 박자의 pin에서 시작해서 다음 박자의 pin 근처에서 끝나게 짜요. 한 박자 안에서는 한 곳만 움직여요.
- 읽기 구간에서는 `p`가 박자 시작값에 멈춰요. 박자 시작값에서 이미 보여야 하는 것(pin 자리의 코드 줄 · 라벨)은 `seg(p, at, …)`가 0이어도 그려지게 해요.
- 박자 `at`에서 시작하는 움직임은 `seg(p, at + 0.02, 다음 at - 0.03)`처럼 그 박자 안에서 끝내요.
- 화면을 채우는 배경 격자는 `D.grid(g, 0.45)` 정도로 옅게(밝기 70 아래). 어둠 판을 넓게 칠하지 않아요.
- `g.m`(모바일)은 따로 배치해요: 세로로 쌓고, 라벨은 안쪽 정렬, 가로 넘침 없이.
- `Engine.reduce`면 박자마다 완성 상태를 그리고 떨림 · 맥박을 멈춰요(`g.t`는 0).
- `draw`는 같은 박자에서 여러 번 불려요(글 자리 계산). 바깥 상태를 바꾸지 않아요.
- 공용 파일(`src/app.js` · `boot.js` · `base.css` · `app.css` · `data.js` · `build.mjs` · `notes/`)은 고치지 않아요. 도우미가 필요하면 자기 파일 안에 만들어요. 공용 도구나 값이 더 필요하면 보고에 적어요(리드가 더해요).

## 도구 (src/app.js)

- 색 `C_`: 층마다 정해져 있어요. `C_.row` 요청(주황) · `C_.root` 뿌리(ink) · `C_.config` 보라 · `C_.ctrl` 하늘 · `C_.dto` 노랑 · `C_.svc` 민트 · `C_.domain` 분홍 · `C_.repo` 연파랑 · `C_.db` 진파랑 · `C_.kafka` 장미 · `C_.redis` 아쿠아 · `C_.test` 회백 · `C_.bad` 빨강 · `C_.amber` · `C_.ink/ink2/ink3`. `C_.layer[폴더이름]`로도 꺼내요. 장면이 바뀌어도 같은 폴더는 같은 색이에요.
- `tint(hex, a)` 반투명 색, `typedS(s, k)` 타자.
- 세계 도구 `W`:
  - `W.req(g, x, y, {s, alpha, text, color, glow})` 주인공 요청 알약(가운데 기준, `text: REQ.menu`로 짧게). `W.reqHalf(g, s, text)` 반너비.
  - `W.code(g, x, y, lines, {title, color, hi: [줄번호], k, px, w, alpha, dim})` 코드 카드. 돌려주는 값 `{x, y, w, h, lines: [{x, y, w, h, cy}]}` → **코드 줄에 pin을 둘 때 `lines[i].cy`를 써요.** 어노테이션은 테두리 색, 문자열은 amber로 저절로 칠해요.
  - `W.anno(g, "@Service", x, y, color, {px, alpha, glow})` 어노테이션 알약 하나(가운데 기준). 돌려주는 값: 너비.
  - `W.tree(g, x, y, {items, k, hi, rowH, px, indent, dim})` 폴더 트리. `items`는 `TREE`(전체) 조각. 돌려주는 값 `{rows: {이름: {x, y, w, h, c}}}`. 장면 처음에 작은 트리로 「지금 어느 폴더인지」를 보여 주고 싶으면 `hi: ["service/"]`.
  - `W.folder(g, x, y, w, h, "service/", C_.svc, {sub, alpha, glow, fill})` 서류철 한 장(왼쪽 위 기준).
  - `W.term(g, x, y, w, lines, {title, k, px})` 터미널(줄 배열, `{t, c}`로 색). 돌려주는 값 `{lines: [{x, y}]}`.
  - `W.db(g, x, y, "DB", {w, h, color, glow, alpha})` DB 통(가운데 기준). `W.box(g, x, y, w, h, 이름, 색)` 부품 상자. `W.title(g, "제목")` 왼쪽 위 작은 제목.
  - `TREE` · `LAYERS`(요청이 내려가는 층 순서 · 색) · `REQ`(알약 글자).
- 그리기 `D`: `text · line · poly(점 배열, k) · dot · rect · arrow · grid · shake`. 곡선 `E.reveal · E.stamp · E.inOut · E.out`, `seg(p,a,b) · lerp · clamp`.
- 주인공 요청 알약이 장면마다 어딘가에 나와요(JSON · 객체 · 테이블 한 줄 · 이벤트로 모양이 바뀌어도 좋아요).

## 연출

- **주장 하나 = 그 주장이 말하는 움직임 자체.** 표 · 카드 나열로 때우지 않아요. 장면마다 하나는 "이건 처음 보는데?" 싶은 움직임을 넣어요.
  예: 스타터 하나를 적으면 묶음 상자가 통째로 딸려 올라온다 · @Transactional 괄호가 두 작업을 감싸고 하나가 실패하면 둘 다 되감긴다 · 메서드 이름 findByStatus가 낱말로 쪼개져 SQL로 다시 조립된다 · 연결 10칸이 차고 11번째 요청이 줄을 선다 · 리스너가 토픽에서 이벤트를 꺼내 가고 3번 실패한 이벤트가 DLT 칸으로 떨어진다.
- 코드 카드는 **그 박자의 줄만 밝히고**(`hi`), 나머지는 흐리게(`dim`). 글이 말하는 어노테이션은 그 줄에서 `W.anno` 알약으로 떠올라 그림 쪽으로 날아가도 좋아요(낱말이 그림이 되기).
- 화면 전체를 써요. 틀(창 크롬 · 기기 프레임 · 밝은 제품 창)을 쓰지 않아요.
- 한 박자 안에서는 한 곳만 움직여요.

## 빌드 · 검사

```bash
cd <작업 폴더>
node build.mjs --scenes=07,08 --out=dist/<이름>.html     # 자기 장면만(검사용, 마지막에 리드가 지워요)
# 정적 서버는 리드가 띄워 둠: http://localhost:8791/<이름>.html (꺼져 있으면: cd dist && python3 -m http.server 8791 &)
OUT=<검사 결과 폴더>/<이름>   # 작업 폴더 밖 임시 폴더(예: scratchpad)
GAZE=1 node check.mjs http://localhost:8791/<이름>.html $OUT-1440 1440 900 "s07:0.02,0.31,0.35,0.64,0.68,0.98;…"
GAZE=1 node check.mjs http://localhost:8791/<이름>.html $OUT-390 390 844 "…"
GAZE=1 node check.mjs http://localhost:8791/<이름>.html $OUT-2000 2000 1000 "…"
REDUCE=1 node check.mjs http://localhost:8791/<이름>.html $OUT-reduce 1280 720 "…"
```

- 박자마다 두 곳을 찍어요: 읽기 구간(at + 0.02)과 보기 구간 끝(다음 at − 0.02). 1440 · 2000 · 390 · 동작 줄이기 1280×720 네 가지.
- 통과 기준: 오류 0(파비콘 404 하나는 무시), `gazeWarn` 0, 가로 넘침 0.
- **`_sheet.png`를 Read로 직접 열어 봐요.** 숫자만 보고 끝내지 않아요. 라벨 겹침 · 화면 밖으로 나간 라벨 · 반쯤 잘린 그림 · 글이 코드 위에 앉은 곳을 고쳐요.
- 말투 grep(글은 노트에 있으니 캔버스 라벨만): `grep -nE "것입니다|습니다|입니다|합니다" src/scenes/NN-*.js` → 0.
- `dist/<이름>.html`은 자기 장면만 잠깐 보는 검사용 페이지예요. 마지막에 리드가 지우고, 최종 페이지는 리드가 만드는 `dist/index.html` 하나예요.
- `dist/index.html`이나 다른 에이전트 파일을 건드리지 않아요.

## 보고 (짧게)

코드는 보고에 붙이지 않아요. 아래 셋만 적어요.

1. 만든 파일과 장면마다 시그니처 움직임 한 줄씩.
2. 네 가지 검사 결과(오류 · gazeWarn 수).
3. 리드가 고칠 것: 글과 그림이 안 맞는 문장과 그 이유, 공용 파일에 더해야 할 도구 · 값.

리드가 고칠 곳을 다시 보내면 자기 장면 파일에서 바뀐 곳만 고쳐요(파일을 통째로 다시 쓰지 않아요). 같은 검사를 다시 돌리고 같은 모양으로 짧게 보고해요.

## 나눔

| 에이전트 | 장면 |
|---|---|
| A | s02 build.gradle · s03 application.yml · s04 CafeApplication · s05 빈과 주입 |
| B | s06 켜질 때 로그 · s07 필터 · s08 컨트롤러 · s09 값 받기와 돌려주기 |
| C | s10 DTO · s11 검증 · s12 에러 응답 · s13 서비스 |
| D | s14 트랜잭션 · s15 엔티티 · s16 관계(4박자) · s17 리포지토리 |
| E | s18 SQL이 나가요 · s19 커넥션 풀 · s20 마이그레이션 · s21 캐시 |
| F | s22 이벤트 · s23 리스너 · s24 정해진 때 · s25 테스트와 실행 |
| G | s26 읽는 순서 · s27 줄임말(5박자) |

장면별 그림 요점(리드의 밑그림, 더 좋은 연출이면 바꿔도 돼요):
- s02: 트리에서 build.gradle이 밝고 코드 카드(dependencies). 박자 2: `spring-boot-starter-web` 줄에서 상자 하나를 집어 올리면 안에서 `spring-webmvc · tomcat · jackson`이 줄줄이 딸려 나온다. 박자 3: 그중 tomcat 상자가 커지며 작은 서버(포트 8080 문)가 된다.
- s03: application.yml 카드. 박자 2: 같은 코드 카드 하나에 yml 두 장(dev · prod)이 갈라져 붙고 DB 통 두 개로 선이 간다. 박자 3: `${DB_PASSWORD}` 줄이 밝고, 밖에서 자물쇠 달린 값이 날아와 그 자리에 끼워진다(값 글자는 ●●●●).
- s04: CafeApplication 카드, main 줄에서 전원 스위치가 켜진다. 박자 2: @SpringBootApplication 알약이 셋(`@Configuration` · `@EnableAutoConfiguration` · `@ComponentScan`)으로 펼쳐진다. 박자 3: 패키지 트리 위를 탐조등이 훑으며 @ 붙은 클래스가 하나씩 켜진다.
- s05: 켜진 클래스들이 빈 선반(상자 칸)에 하나씩 들어간다. 박자 2: OrderService 생성자 코드 카드, 생성자 자리에 선반에서 OrderRepository · KafkaTemplate이 날아와 꽂힌다. 박자 3: `new OrderService()` 줄에 금지 표시.
- s06: 터미널 카드에 로그가 한 줄씩 올라온다(W.term k). 박자 2: `Tomcat started on port 8080` 줄이 밝고 문이 열린다. 박자 3: 실패 로그(`Connection ... refused`)가 그 줄 전에 찍히며 멈추고, application.yml로 화살표.
- s07: 요청 알약이 컨트롤러 문 앞 필터 줄(CORS · 인증 · 인가) 세 칸을 차례로 지난다. 박자 2: SecurityConfig 카드의 `permitAll` · `authenticated` 줄. 박자 3: CORS 칸에서 `https://cafe.example`이 없으면 요청이 튕긴다(빨강).
- s08: 트리에서 controller/ 밝고 OrderController 카드. 박자 2: @RestController 알약에서 반환값이 JSON 모양으로 바뀌어 나온다. 박자 3: 요청 알약이 `@PostMapping` 줄로 꽂힌다(주소 짝 표 `POST /orders → create`).
- s09: `@PathVariable Long id` · `@RequestParam int page` 줄, 주소 `GET /orders/1031?page=2`에서 숫자가 떨어져 나와 변수에 들어간다. 박자 2: 본문 JSON이 `@RequestBody`를 지나 record 모양(필드 둘)으로 접힌다. 박자 3: `ResponseEntity.status(201)` 줄에서 201 도장이 찍혀 프론트 쪽으로 나간다.
- s10: dto/ 두 파일. 박자 2: 받는 모양 · 주는 모양 두 카드가 양쪽에, 요청 JSON이 왼쪽 모양에, 응답 JSON이 오른쪽 모양에 맞춰진다. 박자 3: `record` 한 줄에서 생성자 · getter 코드가 저절로 펼쳐져 나온다(흐리게).
- s11: `@NotBlank` · `@Min(1)` 알약이 필드 옆에 붙는다. 박자 2: `@Valid` 관문, qty 0인 요청이 관문에서 막힌다(서비스까지 못 감). 박자 3: 400 응답 카드 `{ "field": "qty", "message": "1 이상이어야 해요" }`.
- s12: 여러 컨트롤러에서 예외 선이 한 곳(GlobalExceptionHandler)으로 모인다. 박자 2: `@ExceptionHandler` 줄마다 400 · 404 도장. 박자 3: 컨트롤러 카드 안 try-catch 블록이 지워진다.
- s13: service/ 카드 `create` 메서드, 안의 세 줄(재고 확인 · 값 계산 · 저장)이 순서대로 밝는다. 박자 2: 컨트롤러는 얇은 통로, 서비스는 두꺼운 방으로 그린다. 박자 3: @Service 알약 → 선반 → 컨트롤러 생성자로 꽂힌다.
- s14: `@Transactional` 괄호가 메서드를 감싼다. 박자 2: 주문 저장 · 재고 차감 두 상자, 둘째가 빨강으로 실패하면 둘 다 되감긴다(롤백). 박자 3: 메서드 끝에서 커밋 도장, DB 통에 두 줄이 확정된다.
- s15: Order 카드와 `orders` 테이블 한 줄이 나란히, 필드와 칸이 선으로 짝지어진다. 박자 2: `@Entity` · `@Table` · `@Id` 알약이 자리를 찾아간다. 박자 3: `@GeneratedValue` 줄, DB가 번호 `1031`을 찍어 돌려준다.
- s16: 주문 줄에서 손님 상자로 선 하나(`@ManyToOne`). 박자 2: 손님 상자가 점선(LAZY)으로 흐리다가 꺼내 쓸 때 실선이 된다. 박자 3: 목록 100줄에서 쿼리 선이 101개 뻗어 나간다. 박자 4: `join fetch` 카드, 선이 하나로 합쳐진다.
- s17: OrderRepository 카드(interface). 박자 2: `JpaRepository` 상자에서 `save · findById · findAll · delete`가 꺼내져 온다. 박자 3: `findByStatus`가 `findBy` + `Status`로 쪼개져 SQL 한 줄로 다시 조립된다.
- s18: `save(order)` → Hibernate → `insert into orders ...` 문장이 타자로 찍혀 DB로 간다. 박자 2: `@Query` 카드. 박자 3: 터미널에 SQL 로그가 찍히고, 느린 줄 하나가 길게 늘어난다.
- s19: DB 앞에 연결 10칸, 요청이 올 때마다 빈 칸 하나를 빌렸다 돌려준다. 박자 2: `maximum-pool-size: 10` 줄. 박자 3: 11번째 요청이 줄을 선다.
- s20: `V1__orders.sql` 카드에서 테이블 모양이 그려진다. 박자 2: 켜질 때 Flyway가 파일 목록을 보고 체크. 박자 3: `V2__orders_memo.sql`이 새 카드로 붙고 테이블에 `memo` 칸이 하나 늘어난다. V1은 그대로.
- s21: 메뉴판 요청이 DB까지 가는 긴 길과 Redis까지 짧은 길. 박자 2: `@Cacheable("menus")` 첫 호출만 DB, 그다음은 Redis에서 바로. 박자 3: 메뉴가 바뀌면 `@CacheEvict`로 Redis 칸이 비워진다.
- s22: 응답 시계 두 개(저장만: 짧음 / 알림까지: 김). 박자 2: 저장 뒤 이벤트 한 통이 카프카 토픽 `order.created` 칸에 들어가고 201이 바로 나간다. 박자 3: `kafka.send(...)` 한 줄.
- s23: 토픽 칸을 지켜보는 리스너(`@KafkaListener`)가 이벤트를 꺼내 간다. 박자 2: 알림 보내기 · 포인트 적립이 응답과 다른 줄에서 돈다. 박자 3: 3번 실패 → `order.created-dlt` 칸으로 떨어진다.
- s24: 시계 03:00에 `@Scheduled` 메서드가 깨어난다. 박자 2: 요청 없이 서버 안 시계가 깨움. 박자 3: 서버 3대가 같은 시각에 깨어나려 하고 락이 하나만 통과시킨다.
- s25: `@SpringBootTest` 카드, 서버가 통째로 뜨고 `post("/orders")` → `isCreated`. 박자 2: Testcontainers가 도커 상자 안에 postgres:16을 띄운다. 박자 3: compose.yaml 카드에서 db · kafka · redis 상자 셋이 켜진다.
- s26: 트리 위를 번호 1→7이 순서대로 찍히며 읽는 길이 그려진다(build.gradle → application.yml → CafeApplication → controller → service → repository → domain). 박자 3: s01의 요청 알약이 그 길을 그대로 다시 내려간다.
- s27: 줄임말 다섯(DTO · JPA · DI · CRUD · REST)이 알약으로 떠 있고, 박자마다 하나가 커지며 그 뜻 그림(모양 · 클래스↔테이블 · 선반→생성자 · 네 동작 · 주소+메서드)이 옆에 펼쳐진다. 풀어 쓴 영어는 작은 라벨.
