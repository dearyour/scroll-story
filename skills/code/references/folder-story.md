# 레포 이야기 틀 — 주인공 하나, 폴더 한 층씩

## 왜 이렇게 만드나

처음 보는 레포는 폴더 이름만으로는 안 읽혀요. 설명 문서는 길고, 다이어그램은 코드와 떨어져 있어요.
그래서 **주인공 하나가 폴더를 순서대로 지나가게** 해요. 폴더가 곧 장면이고, 장면마다 그 폴더의 실제 코드가 뜨고,
글이 말하는 줄이 밝고, 그 줄의 표시가 알약으로 떠올라 뜻이 그림이 돼요. 읽고 나면 레포를 열었을 때 「아, 이 폴더는 이거, 여기부터 읽으면 되겠다」가 돼요.

사용자가 처음 요청한 말(2026-12-08): "폴더 구조상 어디가 어디이고 어디를 먼저 읽는지, 프론트는 _app → 페이지 → 컴포넌트처럼 파고들잖아, 백엔드도 그런 걸. 어노테이션이나 줄임말도 쉽게."
"어떤 폴더엔 어떤 코드로 이렇게 작성하는지 예시로, 그게 어노테이션이다, 어노테이션은 뭐다 식으로. 그것만 봐도 구조와 맥락을 이해하게."

## 6장 틀

| 장(ch) | 칩 이름 | 들어가는 것 | 스프링 예시 장면 |
|---|---|---|---|
| 1 | 뿌리 | 의존성 · 설정 파일 · 진입점 · **표시가 뭔지** · 부품 등록(빈 · 모듈 · 프로바이더) · 켜질 때 로그 | s02 build.gradle · s03 application.yml · s04 CafeApplication · s04b 어노테이션 · s05 빈과 주입 · s06 켜질 때 로그 |
| 2 | 입구 | 요청이 들어오는 길: 필터 · 라우팅 · 값 받기 · 주고받는 모양 · 검증 · 에러 응답 | s07 필터 · s08 컨트롤러 · s09 값 받기 · s10 DTO · s11 검증 · s12 에러 응답 |
| 3 | 일 | 규칙이 있는 곳 · 묶음(트랜잭션) · 모델(엔티티) · 관계 | s13 서비스 · s14 트랜잭션 · s15 엔티티 · s16 관계 N+1 |
| 4 | 저장 | 저장소 인터페이스 · 나가는 SQL · 연결 · 마이그레이션 · 캐시 | s17 리포지토리 · s18 SQL · s19 커넥션 풀 · s20 Flyway · s21 Redis |
| 5 | 바깥 | 응답 뒤의 일: 이벤트 · 워커 · 정해진 때 · 테스트 · 로컬 실행 | s22 이벤트 · s23 리스너 · s24 @Scheduled · s25 테스트와 compose |
| 6 | 정리 | 읽는 순서 · 줄임말 · **폴더 한눈에** | s26 · s27 · s28 |

첫 장면 s01은 장 1 앞에 있어요: 주인공이 떠 있고, 트리가 펼쳐지고, 층 서류철이 쌓이고, 주인공이 층을 뚫고 내려가요.
장은 5개여도 7개여도 돼요. 스택에 없는 층은 빼고, 있는 층은 더해요.

## 스택별 매핑 (주인공 · 층 · 표시)

| 스택 | 주인공 | 층(폴더) 순서 | 표시의 이름 | 트렌드로 섞을 것 |
|---|---|---|---|---|
| 스프링 부트 | 요청 한 통 `POST /orders` | config → controller → dto → service → domain → repository → event | 어노테이션 `@…` | record DTO · 생성자 주입 · Flyway · Testcontainers · Kafka DLT · Redis · 가상 스레드 |
| FastAPI / 장고 | 요청 한 통 | `main.py`(진입) → `routers/` 또는 `urls.py` → `schemas/`(pydantic) 또는 `serializers.py` → `services/` → `models/` → `repositories/` 또는 ORM → `tasks/`(Celery) | 데코레이터 `@app.get` · `@router.post` · `@dataclass` / 장고 `urlpatterns` · `class Meta` | pydantic v2 · 의존성 주입 `Depends` · Alembic · SQLAlchemy 2.0 · Celery · uv · ruff |
| NestJS | 요청 한 통 | `main.ts` → `app.module.ts` → `*.controller.ts` → `dto/` → `*.service.ts` → `entities/` → `*.repository` → 큐(BullMQ) | 데코레이터 `@Controller` · `@Injectable` · `@Get` | class-validator · TypeORM/Prisma · BullMQ · ConfigModule |
| 파이썬 데이터 파이프라인 | 데이터 한 줄(원본 한 행) | `pyproject.toml` → `config/` → `extract/` → `transform/` → `load/` → `dags/`(Airflow) 또는 `flows/` → `tests/` | 데코레이터 `@task` · `@dag` · `@asset` | Airflow TaskFlow · dbt · Polars · Great Expectations · uv |
| Terraform | 배포 한 번(`terraform apply`) | `main.tf` → `variables.tf` → `modules/` → `environments/dev·prod` → `outputs.tf` → 상태(backend) | 블록 `resource` · `module` · `variable` | 원격 상태 S3 + 락 · workspace · tflint · OpenTofu |
| Kubernetes / Helm | 트래픽 한 건(사용자 요청) | `Ingress` → `Service` → `Deployment` → `Pod` → `ConfigMap · Secret` → `HPA` / Helm `values.yaml` → `templates/` | `kind:` · `apiVersion:` · 라벨 셀렉터 | Helm · Kustomize · ArgoCD · HPA · PodDisruptionBudget |
| CI/CD (GitHub Actions) | 커밋 한 개 | `.github/workflows/` → `on:` → `jobs:` → `steps:` → 캐시 · 아티팩트 → 배포 환경 | 키 `on:` · `uses:` · `needs:` | 재사용 워크플로 · OIDC 배포 · 매트릭스 · 캐시 |

표시의 이름은 스택마다 달라요(어노테이션 · 데코레이터 · 블록 · 키). 글에서는 처음 한 번 "이걸 어노테이션이라고 해요"처럼 풀고 그다음엔 그 이름으로 불러요.

## 꼭 넣는 장면 다섯

1. **첫 장면(주인공이 층을 뚫고 내려감)** — 주인공 알약이 가운데에 떠 있다가, 트리가 왼쪽에 타자로 펼쳐지고, 오른쪽에 층 서류철이 쌓이고, 주인공이 서류철을 위에서 아래로 지나며 그 층 색으로 물들고, 바닥(DB · 저장소 · 클라우드)에 닿아요. `W.tree` · `W.folder` · `LAYERS` · `W.req`로 그려요(스타터 01-open.js).
2. **표시가 뭔지** — 코드 카드 첫 줄의 표시가 줄에서 떨어져 알약이 되고 「표시(어노테이션)」 꼬리표가 붙고, 뜻 카드에 꽂히고, 켜질 때 프레임워크가 표시를 읽어 연결선이 생기고, 폴더별 표시 지도가 펼쳐져요(04b-annotation.js).
3. **읽는 순서** — 트리 옆에 번호 1→N이 찍히며 읽는 길이 그려지고, 주인공이 실제로 지나는 층부터 그 길을 타요(26-order.js).
4. **줄임말** — DTO · JPA · DI · CRUD · REST처럼 그 스택의 줄임말 다섯 안팎. 알약이 하나씩 커지며 뜻 그림이 옆에 펼쳐져요(27-terms.js).
5. **폴더 한눈에** — 폴더 하나 = 박자 하나. 큰 코드 카드가 그 폴더 코드로 바뀌고(앞 코드는 접히고 새 코드가 타자로), 아래에 그 폴더의 표시 알약이 켜져요. 오른쪽 서류철 스택에서 지금 층이 밝아요(28-map.js).

## 장면 유형 (spring 29장면에서 나온 연출, 다른 스택에 그대로 옮겨요)

- 의존성 한 줄 → 묶음 상자가 딸려 나옴 → 그중 하나가 서버(문 번호)로 커짐 (s02)
- 설정 카드가 dev · prod 두 장으로 갈라지고 각자 다른 저장소로 선이 감 · 비밀 값이 자물쇠 달고 날아와 끼워짐 (s03)
- 진입점 스위치가 켜지고 탐조등이 트리를 훑어 표시 붙은 파일이 켜짐 (s04)
- 찾은 부품이 선반 칸에 들어가고, 생성자 줄에 선반의 부품이 날아와 꽂힘, `new …()` 금지 표시 (s05)
- 터미널 로그가 한 줄씩 올라오고 결정적 줄에서 문이 열림 · 실패 줄이 그 전에 찍히며 설정 파일로 화살표 (s06)
- 주인공이 필터 문 세 칸을 지남 · 코드 낱말이 문 안의 규칙이 됨 · 허용 목록에서 빠지면 튕김 (s07)
- 주소와 메서드가 짝 도장으로 찍힘 · 객체가 고리를 지나 JSON으로 바뀜 · 주인공이 그 줄에 꽂힘 (s08)
- 주소 속 숫자가 떠올라 변수에 들어감 · 본문 JSON이 모양 상자로 접힘 · 상태 번호 도장이 날아감 (s09)
- 받는 모양 · 주는 모양 두 카드, JSON 조각이 필드 옆에 꽂힘 · 한 줄에서 생성자 · getter가 저절로 펼쳐짐 (s10)
- 규칙 알약이 필드 앞에 꽂혀 코드 글자가 됨 · 검사에서 틀린 값이 튕김 · 에러 응답 카드가 돌아감 (s11)
- 여러 곳의 예외 선이 한 곳으로 모임 · 도장 · try-catch가 지워짐 (s12)
- 묶음 괄호가 두 작업을 감쌈 · 하나가 실패하면 둘 다 되감김 · 끝에 커밋 도장 (s14)
- 클래스 필드가 낱말로 떨어져 테이블 머리칸이 됨 · 번호는 저장소가 찍어 돌려줌 (s15)
- 점선 관계가 꺼내 쓸 때 실선이 됨 · 100줄에서 쿼리 선 101개 · join fetch로 하나로 합쳐짐 (s16)
- 메서드 이름이 낱말로 쪼개져 SQL로 조립됨 (s17) · 문장이 한 글자씩 타자되어 알약이 되어 저장소로 감 (s18)
- 연결 10칸, 11번째가 줄을 섬 (s19) · V1 → V2 파일이 붙고 테이블 칸이 하나 늘어남 (s20) · 짧은 길(캐시)과 긴 길(DB), 지우개 (s21)
- 응답 자 두 줄(짧음 · 김) · 이벤트 봉투가 토픽 칸에 떨어지고 201이 바로 나감 (s22) · 3번 실패 → DLT 칸 (s23)
- cron 문자열이 시계 눈금이 됨 · 서버 셋이 깨어나고 락이 하나만 통과시킴 (s24)
- 서버가 통째로 부풀어 뜨고 도커 상자 안 DB가 켜짐 · compose 줄마다 상자가 켜짐 (s25)

## 글 원장 쓰는 법 (notes/source.md)

```
## s07 · ch2 · 필터
- filter | 요청은 컨트롤러에 닿기 전에 필터 줄을 먼저 지나요.
- security | config 폴더의 SecurityConfig에서 어느 주소는 누구나, 어느 주소는 로그인해야 하는지 정해요.
- cors | CORS 허용 목록도 여기에 있어요. 프론트 주소가 빠지면 브라우저가 요청을 막아요.
```

- 장면 id는 `sNN`(`s04b`처럼 끼워 넣기 가능), `chN`은 장 번호(칩 이름 `CH_NAMES[N-1]`).
- 맨 아래 「화면 코드 · 숫자」: 폴더 트리(app.js `TREE`와 같게) · 주인공 글자 · 파일마다 코드(한 줄 40자 안쪽) · 숫자(개수 · 포트 · 상태 번호 · 시각) · 읽는 순서 · 줄임말 풀이. **캔버스 라벨은 여기 있는 것만** 써요.
- 글 한 줄 62자 안쪽(`node text.mjs`가 넘는 줄을 알려 줘요). 넘으면 박자를 나눠요.
- 글이 코드와 어긋나면(글은 `@PostMapping("/orders")`인데 코드는 `@RequestMapping("/orders")` + `@PostMapping`) 글을 코드에 맞춰요. 에이전트는 글을 고치지 않고 보고만 해요.

## 세계 바꾸기 (src/app.js)

- `C_.layer = { 폴더: 색 }` — 같은 폴더는 어느 장면에서도 같은 색.
- `TREE = [{ d, name, dir, layer }]` — 실제 트리. 모바일에서는 긴 경로를 `src/main/java/…/cafe/`처럼 줄여요.
- `LAYERS = [{ key, name, sub, c }]` — 주인공이 지나는 층 순서(첫 장면 · 폴더 한눈에 · 읽는 순서가 함께 써요).
- `CH_NAMES` — HUD 장 칩. `REQ` — 주인공 알약 글자(긴 것 · 짧은 것).
- `W.code` 토큰 정규식에 그 언어의 예약어 · 표시를 더해요(파이썬: `def · class · async · await · return · import · from`, 데코레이터는 `@`로 이미 잡혀요. Terraform: `resource · module · variable · output`. YAML: 키는 `[a-z_]+:`).
