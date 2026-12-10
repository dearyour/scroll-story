# 그리기 도구 — 전장 · 병력 · 흐름 · HUD

스타터의 `src/`에 있어요. 빌드가 `engine → kit → data → app → iso → units → field → scenes/* → boot` 순서로 합쳐요.
모든 좌표는 기준 무대 좌표예요(데스크톱 1120×720 · 모바일 350×760, 엔진이 화면에 맞춰 키워요).

## 목차

1. 전장 좌표와 자리
2. 장면 바탕 `F.stage`
3. 병력 `F.army` · `U.*`
4. 요청과 흐름
5. HUD `H.*`
6. 화면에 붙은 그림과 모바일
7. 새 병력 모델 만들기
8. 색과 잉크

## 1. 전장 좌표와 자리

전장 좌표는 `(u, v, h)`예요. `u`는 깊이(앞줄 0 → 본진 12), `v`는 옆, `h`는 높이.
데스크톱은 2:1 아이소메트릭이고, 모바일은 `u`가 거의 아래로 내려가는 세로형 투영이에요. 두 투영 모두 도형은 `V.P(u, v, h)`로만 화면 좌표를 얻으니, 모델을 한 번 만들면 둘 다에서 그려져요.

`src/field.js`에서 세계를 바꿔요.

| 이름 | 뜻 |
| --- | --- |
| `SLOT.desk` · `SLOT.mob` | 자리 이름 → `[u, v]`. `U` · `V`는 판 크기. 판 밖 섬(`ext` · `backup`)은 판 범위를 벗어난 좌표로 둬요 |
| `ZONES` | 줄 네 개의 `u` 범위와 색. 판 위 띠와 가장자리 이름표가 돼요 |
| `SLOT_KIND` | 자리 → 모델 이름(`U`의 함수 이름) |
| `SLOT_OPT` | 자리별 기본 옵션(색 · 크기) |
| `SLOT_NAME` | 자리별 기본 이름표 |
| `SLOT_ZONE` | 빈자리 점선을 그릴 자리와 그 줄 |

자리를 정할 때는 화면에서 겹치지 않는지 봐요. 데스크톱 화면 x는 `u − v`, y는 `u + v`에 비례해요. `u − v`가 같은 두 자리는 위아래로 한 줄에 서니, 가까우면 한 칸 비켜요.

## 2. 장면 바탕

```js
const V = F.stage(g, p, ATS, CAM, { lit: ["중열"], alarm: 0.5 });
```

- `CAM = { desk: [[u, v, 확대, fx, fy]], mob: [[…]] }`. `(u, v)`가 화면의 `(G.x + G.w·fx, G.y + G.h·fy)`에 와요. 데스크톱은 장면에 하나만 둬요. 모바일은 박자마다 줘도 돼요(다음 박자 구도로는 박자 끝 24%에서 옮겨 가요).
- `lit`: 밝힐 줄. `alarm` 0..1: 가장자리 붉은 빛과 빗금 띠.
- `F.lane(V, path, { lit, col })`: 병력 사이 바닥 길(옅은 점선). `F.path(g, ["gate", "lb", [5, 3]], h)`는 자리 이름 · 좌표를 섞어 3D 길로 바꿔요.
- `F.pt(g, V, "s2", 1.2)`: 자리 위 높이 1.2(모델 기준)의 화면 좌표. pin과 칩 위치에 써요.
- `F.rise(p, at, d)`: 배치 진행값(박자 시작에 0.35, 그 뒤 `d` 동안 1까지).

## 3. 병력

```js
const A = F.army(g, V, {
  lb: { k: F.rise(p, 0, 0.09), lit: bi === 0 },
  s2: { load: 0.9 },
  db: { crown: 1, hot: 0.6, name: "주 데이터베이스" },
  breaker: { at: [5.2, -0.2], open: 1 },           // 자리가 없는 병력은 at으로
}, FOCUS[bi] ?? undefined);
```

깊이 순서로 그리고, 이름표는 모든 병력 뒤에 얹어요. `A.lb`는 `{ top, mid, base, a }`(화면 좌표)이거나 아직 없으면 `null`이에요.

공통 옵션: `k`(배치 0..1) · `alpha` · `name`(`null`이면 이름표 없음) · `lit`(받침 밝게) · `dead` · `at` · `kind`.

| 모델 | 모양 | 고유 옵션 |
| --- | --- | --- |
| `server` | 랙 타워 | `load` 0..1(불빛 초록 → 노랑 → 빨강) · `tall` · `w` · `dead` |
| `db` | 원판 세 장 | `crown` · `crownTilt` · `shield` · `hot`(과부하 고리) · `stack` · `r` · `dead` |
| `lb` | 육각 기둥 + 도는 고리 | — |
| `cdn` | 받침 위 지구본 | — |
| `cache` | 떠 있는 메모리 판 | `fill` 0..1 · `n`(칸 수) · `w` · `off` |
| `queue` | 긴 유리 관 | `fill`(메시지 수) · `cap` · `len` · `msgCol` |
| `worker` | 작은 일꾼 | `busy` |
| `limiter` | 기둥 둘 + 빛 차단기 | `shut` 0..1 · `half` |
| `breaker` | 스위치 상자 | `open` 0..1 |
| `ext` | 판 밖 섬 위의 탑 | `slow` 0..1 |
| `backup` | 금고 | — |
| `portal` | 요청이 들어오는 문 | `r` |

다른 주제에서는 모양으로 골라 이름만 바꿔 써도 돼요(탑 · 원판 · 기둥과 고리 · 구 · 판 · 관 · 작은 상자 · 문 · 스위치 · 금고).
`U.boss(g, x, y, R, { glyph, col, k, dead })`: 보스 표식(화면 좌표). `glyph`는 `down`(✕) · `slow`(모래시계) · `rush`(겹화살) · `ext`(끊긴 선) · `king`(금 간 왕관) 또는 짧은 글자(`"×2"` · `"!"`).
`U.crown(V, u, v, h, col, k, tilt)`: 왕관만 따로(옮겨 가는 연출).

## 4. 요청과 흐름

| 도구 | 쓰임 |
| --- | --- |
| `F.stream(V, path, { ph, gap, shape, col, r, keep, from, to, alpha })` | 길 위를 흐르는 떼. `ph`는 흐른 거리(`p * 20`처럼 p에 비례), `gap`은 간격, `keep(i)`로 일부만(세 개 중 하나), `to`로 중간에서 끊기 |
| `F.one(V, path, d, { shape, r, col })` | 길 위 거리 `d`에 하나(꼬리 포함). 화면 좌표를 돌려줘요 |
| `F.pile(path, { n, ph, gap, stop, pack })` | 병력 앞에 서는 줄. `[{ i, d, q, stuck }]`만 돌려주니 `U.orb`로 직접 그려요(뒤쪽만 붉게 등) |
| `F.beam(V, a3, b3, k, { col, dash, hold })` | 빛줄기. `k`가 1을 넘으면 사라지고 `hold`면 남아요 |
| `F.hop(V, a3, b3, k, { shape, arc })` | 포물선으로 한 덩이가 건너뛰어요 |
| `U.orb(V, [u, v, h], { shape, col, r })` | 요청 하나. `shape`: `dot` 읽기 · `dia` 쓰기 · `sq` 파일 · `spike` 봇 |

모양의 뜻은 세계마다 다시 정해요. 색만 다르게 하지 말고 모양을 다르게 해요.
글 자리를 잴 때는 `F.stream` · `F.one`이 지나가는 길 전체를 밝게 칠해서(데스크톱), 글이 길 위에 앉지 않아요.

## 5. HUD

| 도구 | 쓰임 |
| --- | --- |
| `H.roster(g, have, { now, base })` | 대열 패널(데스크톱 왼쪽 아래, 모바일 맨 아래 한 줄). `have`는 병력 이름 배열(`LINES`의 `units`에 있는 이름) |
| `H.bossBar(g, { kind, name, glyph, hp, weak, weakK })` | 위 가운데 체력 바. `kind`: `elite` · `mid` · `boss`. `weakK`가 0.5를 넘으면 약점이 밝혀져요 |
| `H.card(g, x, y, { line, name, col, rows, k, badge })` | 해금 카드. 데스크톱은 오른쪽 아래 붙박이(좌표 무시), 모바일은 한 줄. `rows`는 `[[항목, 값, 나쁨?], …]`. `dock: false`면 좌표에 둬요 |
| `H.stamp(g, x, y, "클리어", k, col)` | 도장. 모바일은 글 띠 아래로 자동으로 내려요 |
| `H.chip(g, x, y, s, col, { align, px, fam, alpha })` | 병력 옆에 붙어 있는 알약 이름표 |
| `H.pop(g, x, y, s, k, col)` | 떠오르다 사라지는 글자. `k`는 p의 구간(한 번) 또는 `(p * 9) % 1`(반복, 동작 줄이기에서는 그리지 않게) |
| `H.panel(g, x, y, w, h, col, { alpha, fill })` | 모서리를 깎은 패널. 글 자리를 잴 때는 통째로 밝게 칠해져 글이 그 위에 앉지 않아요 |
| `H.note` · `H.eg` | 설명 한 줄 · 「예시」 꼬리표 |
| `H.alarm(g, a)` | 경보(보통 `F.stage`의 `alarm`으로 켜요) |

`up(p, a, d)` · `seg(p, a, b)` · `wob(g, f, ph)`(시간 파형, 동작 줄이기에서는 0)가 박자 연출의 재료예요.

## 6. 화면에 붙은 그림과 모바일

모바일은 위쪽에 글 띠(`g.B = { top, h: 150, bottom }`)가 있고, 엔진이 박자마다 그림을 세로로 옮겨(`g.oy`) pin을 띠 아래 `20 + up`에 둬요.

- `g.mark(name, x, y, { up })`: pin 위로 보여야 할 높이. 기본 76, 최대 140. 보스 표식이나 줄 묶음이 pin 위에 있으면 키워요.
- `g.mark(name, x, y, { fixed: true })`: 화면에 붙은 것(패널)을 가리키는 pin. 그림을 옮기지 않아요.
- 화면에 붙은 패널은 `fixOn(g)` … `fixOff(g)` 사이에 그려요. `H.bossBar` · `H.card` · `H.roster` · `H.stamp` · `H.alarm`은 스스로 처리해요.
- 모바일에서 화면에 붙은 패널은 `g.m ? g.B.bottom + 8 : …`에 두고, pin은 패널 왼쪽 위(`px, py`)에 둬요. 다른 박자의 pin이 전장에 있으면 그 박자 동안 패널을 접어요(알파 0).
- `FOCUS[bi]`에 없는 병력은 모바일에서 윤곽만 남아요. 그 박자의 글이 말하는 병력만 넣어요.

## 7. 새 병력 모델 만들기

`src/units.js`의 `U`에 함수를 더해요. 틀은 이래요.

```js
gauge(V, u, v, o = {}) {
  V = scaleView(V, u, v, o.s ?? US);              // 병력은 타일보다 US배 크게
  const col = o.col ?? C_.gauge;
  const s = U._in(V, u, v, 0.56, col, o);          // 받침 + 배치 연출. 아직 없으면 null
  if (!s) return null;
  I.box(V, u, v, s.h, 0.6, 0.6, 0.9, col, { alpha: s.a });        // 몸: 어두운 면 + 빛나는 모서리
  I.cyl(V, u, v, s.h + 0.9, 0.2, 0.3, col, { alpha: s.a, n: 8 });  // 기둥(n이 작으면 각기둥)
  if (o.name) U.name(V, u, v, 0.56, o.name, { alpha: s.a });
  return U._ret(V, u, v, s.h + 1.2, s.a);          // { top, mid, base, H, a }
},
```

- 도형: `I.box` · `I.cyl` · `I.disc`(바닥 원판 · 고리) · `I.face`(면 하나) · `I.seg`(3D 선) · `I.glow`(둥근 빛).
- 몸은 어둡게, 모서리와 윗면만 밝게. 불빛은 `D.dot(…, { glow })`. 깜빡임 · 회전은 `g.t`로 하고 `Engine.reduce`면 멈춰요.
- 받침이 둥근 모델은 `field.js`의 `LABEL_R`에 받침 반지름을 넣어요. 이름표가 모든 병력 위에 얹혀 잘리지 않아요.
- `SLOT_KIND` · `SLOT_NAME` · `app.js`의 `C_` · `LINES` · `UNIT_NAME`에 같은 이름으로 넣어요. 대열 패널의 칸 색이 `C_[이름]`에서 와요.

## 8. 색과 잉크

글 자리는 엔진이 "밝은 그림이 없는 곳"을 찾아 정해요. 그래서 밝은 것과 어두운 것을 나눠 그려요.

- **밝게(잉크):** 병력 · 요청 · 이름표 · HUD · 칩.
- **어둡게(잉크 아님):** 판 · 격자 · 길 · 빈자리 점선 · 배경 기둥 · 줄 띠.
- 판은 불투명이에요. 그 위에 얹는 선은 알파가 낮아도 섞인 색의 평균 밝기가 70을 넘으면 잉크로 잡혀요. 환경 선은 알파 0.15 ~ 0.22, 줄 띠는 `shade(색, 0.085 ~ 0.2)`로 둬요.
- `shade(hex, k)`(어둡게) · `hexA(hex, a)`(알파) · `mixc(h1, h2, t)`(섞기).
- 병력 색은 줄마다 한 계열로 묶으면 대열 패널이 읽기 쉬워요(전열 하늘 · 중열 남보라 · 후열 연두와 주황 · 본진 금).
